import { writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const target = process.argv[2];
const overlayUrl = process.argv[3];
const output = path.resolve(process.argv[4]);
if (!target || !overlayUrl || !output) throw new Error("Usage: node run-impeccable-overlay.mjs <target> <detect.js URL> <output JSON>");

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
const page = await context.newPage();
const consoleMessages = [];
const pageErrors = [];
page.on("console", (message) => consoleMessages.push({ type: message.type(), text: message.text() }));
page.on("pageerror", (error) => pageErrors.push(error.message));

try {
  const response = await page.goto(target, { waitUntil: "networkidle", timeout: 60_000 });
  const preflight = await page.evaluate(() => {
    const originalTitle = document.title;
    document.title = `[Assessment B] ${originalTitle}`;
    const script = document.createElement("script");
    script.dataset.impeccablePreflight = "true";
    script.textContent = "window.__impeccableMutablePreflight = 'passed'";
    document.head.append(script);
    return {
      originalTitle,
      mutatedTitle: document.title,
      scriptAppended: document.querySelector("script[data-impeccable-preflight='true']") === script,
      scriptExecuted: window.__impeccableMutablePreflight === "passed",
    };
  });
  const injection = await page.evaluate(async (src) => await new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.dataset.impeccableDetector = "true";
    script.onload = () => resolve({ loaded: true, src: script.src });
    script.onerror = () => resolve({ loaded: false, src: script.src });
    document.head.append(script);
  }), overlayUrl);
  await page.waitForTimeout(3_000);
  const state = await page.evaluate(() => ({
    title: document.title,
    detectorScriptPresent: Boolean(document.querySelector("script[data-impeccable-detector='true']")),
    overlayCandidates: [...document.querySelectorAll("*")].filter((element) => {
      const id = element.id.toLowerCase();
      const className = typeof element.className === "string" ? element.className.toLowerCase() : "";
      return id.includes("impeccable") || className.includes("impeccable");
    }).map((element) => ({
      tag: element.tagName.toLowerCase(),
      id: element.id,
      className: typeof element.className === "string" ? element.className : "",
      text: element.textContent?.replace(/\s+/g, " ").trim() ?? "",
      dataset: { ...element.dataset },
      style: element.getAttribute("style"),
    })),
  }));
  const screenshotPath = path.join(path.dirname(output), "impeccable-overlay-headless.png");
  await page.screenshot({ path: screenshotPath, fullPage: false, animations: "allow" });
  const result = {
    target,
    capturedAt: new Date().toISOString(),
    freshContext: true,
    headless: true,
    httpStatus: response?.status() ?? null,
    finalUrl: page.url(),
    preflight,
    injection,
    state,
    consoleMessages,
    impeccableConsoleMessages: consoleMessages.filter((message) => /impeccable/i.test(message.text)),
    pageErrors,
    screenshotPath: path.basename(screenshotPath),
    visibleHumanOverlayClaimed: false,
  };
  await writeFile(output, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} finally {
  await context.close();
  await browser.close();
}
