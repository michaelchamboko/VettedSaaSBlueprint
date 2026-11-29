import { writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const approvedUrl = process.argv[2];
const output = path.resolve(process.argv[3]);
if (!approvedUrl || !output) throw new Error("Usage: node check-affiliate-destination.mjs <approved URL> <output JSON>");

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
const documentResponses = [];
const requestFailures = [];
const consoleErrors = [];
page.on("response", (response) => {
  if (response.request().resourceType() === "document") {
    documentResponses.push({ url: response.url(), status: response.status(), statusText: response.statusText() });
  }
});
page.on("requestfailed", (request) => requestFailures.push({ url: request.url(), resourceType: request.resourceType(), failure: request.failure()?.errorText ?? "unknown" }));
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });

const startedAt = new Date().toISOString();
try {
  const response = await page.goto(approvedUrl, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(1_500);
  const title = await page.title();
  const finalUrl = page.url();
  const result = {
    schemaVersion: "AffiliateDestinationCheckV1",
    capturedAt: startedAt,
    tool: `Playwright ${(await import("playwright/package.json", { with: { type: "json" } })).default.version} with installed Google Chrome, fresh isolated headless context`,
    approvedUrl,
    initialResponseStatus: response?.status() ?? null,
    initialResponseStatusText: response?.statusText() ?? null,
    documentResponses,
    finalUrl,
    finalTitle: title,
    finalOrigin: new URL(finalUrl).origin,
    requestFailures,
    consoleErrors,
    interactionBoundary: "Navigation only. No page clicks, form actions, sign-up, purchase, download, or conversion action was performed.",
  };
  await writeFile(output, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} finally {
  await context.close();
  await browser.close();
}
