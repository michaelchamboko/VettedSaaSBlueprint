import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const [target, overlayPathArg, outputArg] = process.argv.slice(2);
if (!target || !overlayPathArg || !outputArg) {
  throw new Error("Usage: node resolve-line-length.mjs <target> <overlay JSON> <output JSON>");
}

const overlayEvidence = JSON.parse(await readFile(path.resolve(overlayPathArg), "utf8"));
const parsePx = (style, property) => Number(style.match(new RegExp(`${property}: ([0-9.]+)px`))?.[1]);
const rawHits = overlayEvidence.state.overlayCandidates
  .filter((item) => item.className === "impeccable-overlay impeccable-visible" && item.text === "line length too long")
  .map((item, index) => ({
    index,
    top: parsePx(item.style, "top"),
    left: parsePx(item.style, "left"),
    width: parsePx(item.style, "width"),
    height: parsePx(item.style, "height"),
  }));

const browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
const page = await context.newPage();
await page.goto(target, { waitUntil: "networkidle", timeout: 60_000 });
const resolved = await page.evaluate((hits) => {
  const selectorFor = (element) => {
    const parts = [];
    let current = element;
    while (current && current !== document.body && parts.length < 5) {
      let part = current.tagName.toLowerCase();
      if (current.id) { part += `#${CSS.escape(current.id)}`; parts.unshift(part); break; }
      const classes = [...current.classList].slice(0, 2).map((name) => `.${CSS.escape(name)}`).join("");
      part += classes;
      const siblings = current.parentElement ? [...current.parentElement.children].filter((node) => node.tagName === current.tagName) : [];
      if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(current) + 1})`;
      parts.unshift(part);
      current = current.parentElement;
    }
    return parts.join(" > ");
  };
  const candidates = [...document.querySelectorAll("a, button, code, dd, dt, figcaption, h1, h2, h3, h4, h5, h6, li, p, pre, span, td, th")]
    .filter((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden" && (element.textContent ?? "").trim();
    });
  return hits.map((hit) => {
    const ranked = candidates.map((element) => {
      const rect = element.getBoundingClientRect();
      const docTop = rect.top + scrollY;
      const docLeft = rect.left + scrollX;
      const score = Math.abs((docTop - 2) - hit.top) + Math.abs((docLeft - 2) - hit.left)
        + Math.abs((rect.width + 4) - hit.width) + Math.abs((rect.height + 4) - hit.height);
      return { element, rect, score };
    }).sort((a, b) => a.score - b.score);
    const best = ranked[0];
    const element = best.element;
    const style = getComputedStyle(element);
    const probe = document.createElement("span");
    probe.textContent = "0";
    probe.style.cssText = `position:absolute;visibility:hidden;width:1ch;padding:0;border:0;font:${style.font};letter-spacing:${style.letterSpacing}`;
    document.body.append(probe);
    const oneChPx = probe.getBoundingClientRect().width;
    probe.remove();
    const ancestors = [];
    let ancestor = element;
    for (let depth = 0; ancestor && depth < 5; depth += 1, ancestor = ancestor.parentElement) {
      const ancestorStyle = getComputedStyle(ancestor);
      const ancestorRect = ancestor.getBoundingClientRect();
      ancestors.push({ selector: selectorFor(ancestor), widthPx: ancestorRect.width, maxWidth: ancestorStyle.maxWidth, fontSize: ancestorStyle.fontSize });
    }
    return {
      detectorGeometry: hit,
      matchScore: best.score,
      selector: selectorFor(element),
      tag: element.tagName.toLowerCase(),
      text: (element.textContent ?? "").replace(/\s+/g, " ").trim(),
      textCharacters: (element.textContent ?? "").replace(/\s+/g, " ").trim().length,
      widthPx: best.rect.width,
      heightPx: best.rect.height,
      oneChPx,
      renderedWidthCh: best.rect.width / oneChPx,
      computed: {
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        maxWidth: style.maxWidth,
      },
      ancestors,
    };
  });
}, rawHits);
const evidence = { schemaVersion: "ImpeccableVisibleLineLengthResolutionV1", capturedAt: new Date().toISOString(), target, detectorSource: path.resolve(overlayPathArg), hitCount: resolved.length, hits: resolved };
await writeFile(path.resolve(outputArg), `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
console.log(JSON.stringify(evidence, null, 2));
await context.close();
await browser.close();
