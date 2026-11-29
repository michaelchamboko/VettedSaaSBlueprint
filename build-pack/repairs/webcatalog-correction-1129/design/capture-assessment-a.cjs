// Standalone CommonJS evidence capture must run directly with Node outside the app bundle.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { writeFileSync } = require("node:fs");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  });
  const cases = [
    ["desktop-normal", 1440, 900, "no-preference"],
    ["desktop-reduced", 1440, 900, "reduce"],
    ["mobile390-normal", 390, 844, "no-preference"],
    ["mobile390-reduced", 390, 844, "reduce"],
    ["mobile320-normal", 320, 800, "no-preference"],
    ["mobile320-reduced", 320, 800, "reduce"],
  ];
  const output = await Promise.all(cases.map(async ([name, width, height, reducedMotion]) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
    const page = await context.newPage();
    await page.goto(
      "http://localhost:3001/landing-page-previews/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces",
      { waitUntil: "networkidle" },
    );
    await page.waitForTimeout(400);
    const firstViewport = await page.evaluate(() => [...document.querySelectorAll("a")]
      .filter((element) => /Open WebCatalog/.test(element.textContent || ""))
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return { top: Math.round(rect.top), bottom: Math.round(rect.bottom), withinFirstViewport: rect.top >= 0 && rect.bottom <= innerHeight };
      }));
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(400, Math.floor(innerHeight * 0.7))) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 70));
      }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `build-pack/repairs/webcatalog-correction-1129/design/${name}.png`, fullPage: true });
    const metrics = await page.evaluate(() => {
      const visible = (element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
      };
      const ctas = [...document.querySelectorAll("a")]
        .filter((element) => /Open WebCatalog/.test(element.textContent || ""))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return { text: element.textContent.trim(), top: Math.round(rect.top), bottom: Math.round(rect.bottom), visible: visible(element) };
        });
      const image = document.querySelector("figure img");
      const caption = document.querySelector("figure figcaption");
      const details = [...document.querySelectorAll("details")];
      const focusables = [...document.querySelectorAll("a[href],button,summary,[tabindex]")]
        .filter(visible)
        .map((element) => (element.textContent || element.getAttribute("aria-label") || element.tagName).trim().replace(/\s+/g, " ").slice(0, 100));
      return {
        title: document.title,
        bodyWidth: document.body.scrollWidth,
        viewportWidth: innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
        ctas,
        image: image ? {
          src: image.getAttribute("src"),
          natural: [image.naturalWidth, image.naturalHeight],
          rect: [Math.round(image.getBoundingClientRect().width), Math.round(image.getBoundingClientRect().height)],
        } : null,
        caption: caption?.textContent?.trim(),
        headings: [...document.querySelectorAll("h1,h2,h3")].map((element) => ({
          level: element.tagName,
          text: (element.textContent || "").trim().replace(/\s+/g, " ").slice(0, 180),
        })),
        details: { count: details.length, open: details.filter((element) => element.open).length },
        focusables,
        main: document.querySelectorAll("main").length,
        nav: document.querySelectorAll("nav").length,
        animations: document.getAnimations().map((animation) => ({
          state: animation.playState,
          duration: animation.effect?.getTiming().duration,
        })),
      };
    });
    const result = { name, firstViewport, ...metrics };
    await context.close();
    return result;
  }));

  writeFileSync("build-pack/repairs/webcatalog-correction-1129/design/assessment-a-metrics.json", JSON.stringify(output, null, 2));
  console.log(JSON.stringify(output, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
