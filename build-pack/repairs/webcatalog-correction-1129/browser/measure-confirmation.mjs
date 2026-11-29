import { writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const target = process.argv[2];
const output = path.resolve(process.argv[3]);
if (!target || !output) throw new Error("Usage: node measure-confirmation.mjs <target> <output JSON>");

const browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const profiles = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "390x844", width: 390, height: 844 },
  { name: "320x800", width: 320, height: 800 },
];
const results = [];

for (const profile of profiles) {
  const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, reducedMotion: "no-preference", isMobile: profile.width <= 480, hasTouch: profile.width <= 480 });
  const page = await context.newPage();
  try {
    const response = await page.goto(target, { waitUntil: "networkidle", timeout: 60_000 });
    results.push(await page.evaluate(({ profile, status }) => {
      const value = (element) => {
        if (!element) return null;
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          text: (element.textContent ?? "").replace(/\s+/g, " ").trim(),
          rect: { x: box.x, y: box.y, width: box.width, height: box.height, top: box.top, right: box.right, bottom: box.bottom, left: box.left },
          visibleInInitialViewport: box.width > 0 && box.height > 0 && box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth,
          display: style.display,
          visibility: style.visibility,
        };
      };
      const cta = document.querySelector("a[data-link-id]");
      const scope = document.querySelector(".landing-reference-composed__review-scope");
      const disclosure = document.querySelector(".landing-reference-composed__compact-disclosure");
      const image = document.querySelector(".landing-reference-composed__hero-media img");
      const imageStyle = image ? getComputedStyle(image) : null;
      const closingSection = document.querySelector("[data-section-key='closing']");
      const closingHeading = closingSection?.querySelector("h2") ?? null;
      const targets = [...document.querySelectorAll("a[href], button, summary, input, select, textarea")].map((element) => ({ tag: element.tagName.toLowerCase(), ...value(element) }));
      return {
        profile,
        status,
        firstScreen: { scope: value(scope), disclosure: value(disclosure), cta: value(cta), allThreeFullyVisible: [scope, disclosure, cta].every((element) => value(element)?.visibleInInitialViewport) },
        image: image ? { ...value(image), naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight, objectFit: imageStyle.objectFit, objectPosition: imageStyle.objectPosition, aspectRatio: imageStyle.aspectRatio } : null,
        closing: { timelineCount: document.querySelectorAll("[data-section-family='process_timeline']").length, heading: value(closingHeading), headingWords: (closingHeading?.textContent ?? "").trim().split(/\s+/).filter(Boolean).length },
        targets,
        targetsBelow44: targets.filter((target) => target.rect.width < 44 || target.rect.height < 44),
      };
    }, { profile, status: response?.status() ?? null }));
  } finally {
    await context.close();
  }
}
await browser.close();
const evidence = { schemaVersion: "WebCatalogConfirmationMetricsV1", capturedAt: new Date().toISOString(), target, results };
await writeFile(output, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
process.stdout.write(`${JSON.stringify(evidence, null, 2)}\n`);
