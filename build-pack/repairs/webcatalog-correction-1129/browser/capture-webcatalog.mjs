import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);

const DEFAULT_URL = "https://vettedsaasblueprint.online/landing-page-builders/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces";
const DEFAULT_CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SLUG = "how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces";
const PROFILES = [
  { name: "1440x900-normal", width: 1440, height: 900, reducedMotion: "no-preference" },
  { name: "1440x900-reduced", width: 1440, height: 900, reducedMotion: "reduce" },
  { name: "390x844-normal", width: 390, height: 844, reducedMotion: "no-preference" },
  { name: "390x844-reduced", width: 390, height: 844, reducedMotion: "reduce" },
  { name: "320x800-normal", width: 320, height: 800, reducedMotion: "no-preference" },
  { name: "320x800-reduced", width: 320, height: 800, reducedMotion: "reduce" },
];

function valueAfter(flag, fallback) {
  const index = process.argv.indexOf(flag);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function relative(root, file) {
  return path.relative(root, file).replaceAll("\\", "/");
}

function rect(value) {
  return value ? {
    x: Math.round(value.x * 100) / 100,
    y: Math.round(value.y * 100) / 100,
    width: Math.round(value.width * 100) / 100,
    height: Math.round(value.height * 100) / 100,
    top: Math.round(value.top * 100) / 100,
    right: Math.round(value.right * 100) / 100,
    bottom: Math.round(value.bottom * 100) / 100,
    left: Math.round(value.left * 100) / 100,
  } : null;
}

const motionProbe = `(() => {
  const startedAt = performance.now();
  const frames = [];
  let last = -Infinity;
  const selectors = [
    "h1",
    "[data-motion='hero-copy']",
    "[data-motion='primary-cta']",
    "[data-reviewed-article-hero]",
    "[data-motion='reveal']",
    "main section"
  ];
  const identify = (element) => {
    if (element.id) return "#" + CSS.escape(element.id);
    const motion = element.getAttribute("data-motion");
    if (motion) return "[data-motion='" + motion + "']";
    if (element.tagName === "H1") return "h1";
    const section = element.closest("section");
    if (section) return "section:" + [...document.querySelectorAll("main section")].indexOf(section);
    return element.tagName.toLowerCase();
  };
  const record = () => {
    const now = performance.now();
    if (now - last >= 40 && frames.length < 60) {
      const seen = new Set();
      const samples = [];
      for (const selector of selectors) {
        for (const element of document.querySelectorAll(selector)) {
          const key = identify(element);
          if (seen.has(key)) continue;
          seen.add(key);
          const style = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          const animations = element.getAnimations({ subtree: false }).map((animation) => {
            const timing = animation.effect?.getComputedTiming();
            return {
              playState: animation.playState,
              progress: typeof timing?.progress === "number" ? Math.round(timing.progress * 10000) / 10000 : null,
              currentTime: typeof animation.currentTime === "number" ? Math.round(animation.currentTime * 100) / 100 : null,
            };
          });
          samples.push({
            key,
            opacity: style.opacity,
            transform: style.transform,
            filter: style.filter,
            clipPath: style.clipPath,
            visibility: style.visibility,
            transitionDuration: style.transitionDuration,
            animationName: style.animationName,
            rect: { x: box.x, y: box.y, width: box.width, height: box.height },
            animations,
          });
        }
      }
      frames.push({ elapsedMs: Math.round(now - startedAt), samples });
      last = now;
    }
    if (now - startedAt < 2400) requestAnimationFrame(record);
  };
  Object.defineProperty(window, "__webcatalogMotionFrames", { value: frames, configurable: false });
  requestAnimationFrame(record);
})()`;

async function screenshot(page, root, fileName, fullPage = false) {
  const file = path.join(root, fileName);
  const bytes = await page.screenshot({ path: file, fullPage, animations: "allow", type: "png" });
  return { path: relative(root, file), sha256: sha256(bytes), bytes: bytes.length, fullPage };
}

async function scrollThroughReveals(page) {
  const targets = page.locator("[data-motion='reveal'], main section");
  const count = await targets.count();
  const frames = [];
  const sample = async (phase, index) => frames.push(await page.evaluate(({ phase, index }) => ({
    phase,
    index,
    elapsedAt: performance.now(),
    scrollY,
    samples: [...document.querySelectorAll("[data-motion='reveal']")].map((element, revealIndex) => {
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      return {
        key: `reveal:${revealIndex}`,
        opacity: style.opacity,
        transform: style.transform,
        filter: style.filter,
        clipPath: style.clipPath,
        visibility: style.visibility,
        rect: { x: box.x, y: box.y, width: box.width, height: box.height },
        animations: element.getAnimations({ subtree: true }).map((animation) => {
          const timing = animation.effect?.getComputedTiming();
          return {
            playState: animation.playState,
            progress: typeof timing?.progress === "number" ? Math.round(timing.progress * 10000) / 10000 : null,
            currentTime: typeof animation.currentTime === "number" ? Math.round(animation.currentTime * 100) / 100 : null,
          };
        }),
      };
    }),
  }), { phase, index }));
  await sample("before-scroll", -1);
  for (let index = 0; index < count; index += 1) {
    await targets.nth(index).scrollIntoViewIfNeeded();
    await sample("after-scroll", index);
    await page.waitForTimeout(90);
    await sample("after-90ms", index);
  }
  await page.waitForTimeout(650);
  await sample("settled", count - 1);
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
  await page.waitForTimeout(250);
  return frames;
}

async function inspectPage(page, http) {
  return page.evaluate(({ http, sampledAt }) => {
    const clean = (value) => (value ?? "").replace(/\s+/g, " ").trim();
    const box = (element) => {
      if (!element) return null;
      const value = element.getBoundingClientRect();
      return { x: value.x, y: value.y, width: value.width, height: value.height, top: value.top, right: value.right, bottom: value.bottom, left: value.left };
    };
    const typography = (element) => {
      if (!element) return null;
      const style = getComputedStyle(element);
      return {
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        color: style.color,
      };
    };
    const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((element) => ({
      level: Number(element.tagName.slice(1)), text: clean(element.textContent), rect: box(element), typography: typography(element),
    }));
    const links = [...document.querySelectorAll("a[href]")].map((anchor) => ({
      text: clean(anchor.textContent), href: anchor.href, target: anchor.target, rel: anchor.rel,
      linkId: anchor.getAttribute("data-link-id"), track: anchor.getAttribute("data-track"),
      ctaVariant: anchor.getAttribute("data-cta-variant"), rect: box(anchor), typography: typography(anchor),
    }));
    const images = [...document.images].map((image) => ({
      src: image.currentSrc || image.src, alt: image.alt, width: image.naturalWidth, height: image.naturalHeight,
      complete: image.complete, loading: image.loading, rect: box(image),
    }));
    const scrollableRegions = [...document.querySelectorAll("body *")].filter((element) => {
      const style = getComputedStyle(element);
      return (element.scrollWidth > element.clientWidth + 1 && /(auto|scroll)/.test(style.overflowX))
        || (element.scrollHeight > element.clientHeight + 1 && /(auto|scroll)/.test(style.overflowY));
    }).map((element) => ({
      tag: element.tagName.toLowerCase(), text: clean(element.textContent).slice(0, 180),
      tabindex: element.getAttribute("tabindex"), role: element.getAttribute("role"),
      ariaLabel: element.getAttribute("aria-label"), clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth, clientHeight: element.clientHeight, scrollHeight: element.scrollHeight,
      rect: box(element),
    }));
    const details = [...document.querySelectorAll("details")].map((element) => {
      const summary = element.querySelector("summary");
      return { open: element.open, summary: clean(summary?.textContent), summaryRect: box(summary), summaryTypography: typography(summary) };
    });
    const metas = Object.fromEntries([...document.querySelectorAll("meta[name],meta[property]")].map((meta) => [
      meta.getAttribute("name") || meta.getAttribute("property"), meta.getAttribute("content") || "",
    ]));
    const bodyText = clean(document.body.innerText);
    const article = document.querySelector(".landing-reference-composed") ?? document.querySelector("main");
    const articleClone = article?.cloneNode(true) ?? null;
    for (const excluded of articleClone?.querySelectorAll([
      "script", "style", "noscript", "svg", "[aria-hidden='true']",
      ".landing-reference-composed__nav",
      ".landing-reference-composed__compact-disclosure",
      ".landing-reference-composed__footer",
      ".landing-reference-composed__cta",
    ].join(",")) ?? []) excluded.remove();
    const expandedArticleText = clean(articleClone?.textContent);
    const primaryCtas = links.filter((link) => link.linkId || link.track === "primary-cta");
    const h1 = document.querySelector("h1");
    return {
      sampledAt,
      http,
      document: {
        requestedUrl: http.requestedUrl,
        finalUrl: location.href,
        title: document.title,
        lang: document.documentElement.lang,
        canonical: document.querySelector("link[rel='canonical']")?.href ?? null,
        bodyText,
        bodyTextSha256PendingInNode: true,
        visibleWordCount: bodyText.split(/\s+/).filter(Boolean).length,
        bodyCharacters: bodyText.length,
        expandedArticleText,
        expandedArticleTextSha256PendingInNode: true,
        expandedArticleWordCount: expandedArticleText.split(/\s+/).filter(Boolean).length,
        expandedArticleCharacters: expandedArticleText.length,
        expandedArticleCountScope: "landing-reference-composed excluding nav, compact/full disclosures, CTA controls, scripts, styles, SVG, and aria-hidden text; closed details answers included as expanded content",
      },
      metadata: {
        description: metas.description ?? null,
        robots: metas.robots ?? null,
        openGraph: Object.fromEntries(Object.entries(metas).filter(([key]) => key.startsWith("og:"))),
        twitter: Object.fromEntries(Object.entries(metas).filter(([key]) => key.startsWith("twitter:"))),
        artifactFingerprint: metas["artifact-fingerprint"] ?? null,
      },
      layout: {
        viewport: { width: innerWidth, height: innerHeight },
        documentWidth: document.documentElement.scrollWidth,
        documentHeight: document.documentElement.scrollHeight,
        bodyWidth: document.body.scrollWidth,
        bodyHeight: document.body.scrollHeight,
        horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
        reducedMotionMatches: matchMedia("(prefers-reduced-motion: reduce)").matches,
      },
      h1: { count: document.querySelectorAll("h1").length, text: clean(h1?.textContent), rect: box(h1), typography: typography(h1) },
      headings,
      primaryCtas,
      links,
      images,
      details,
      scrollableRegions,
      landmarks: [...document.querySelectorAll("main,nav,header,footer,aside")].map((element) => ({ tag: element.tagName.toLowerCase(), ariaLabel: element.getAttribute("aria-label") })),
    };
  }, { http, sampledAt: new Date().toISOString() });
}

async function testKeyboardAccordion(page, profileRoot) {
  const summaries = page.locator("details > summary");
  const count = await summaries.count();
  if (!count) return { tested: false, reason: "No details/summary accordion found" };
  const summary = summaries.first();
  const details = summary.locator("xpath=..");
  await details.evaluate((element) => { element.open = false; });
  await summary.focus();
  const before = await summary.evaluate((element) => {
    const style = getComputedStyle(element);
    const detailsElement = element.closest("details");
    const indicator = element.querySelector("[aria-hidden='true']");
    return {
      text: element.textContent?.replace(/\s+/g, " ").trim(), open: detailsElement?.open ?? null,
      active: document.activeElement === element, outline: style.outline, outlineWidth: style.outlineWidth,
      boxShadow: style.boxShadow, ariaExpanded: element.getAttribute("aria-expanded"),
      indicatorText: element.textContent?.replace(/\s+/g, " ").trim().slice(-1),
      indicatorTransform: indicator ? getComputedStyle(indicator).transform : null,
    };
  });
  const focused = await screenshot(page, profileRoot, "accordion-focused.png", false);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(180);
  const afterEnter = await summary.evaluate((element) => ({
    open: element.closest("details")?.open ?? null,
    active: document.activeElement === element,
    ariaExpanded: element.getAttribute("aria-expanded"),
    indicatorText: element.textContent?.replace(/\s+/g, " ").trim().slice(-1),
    indicatorTransform: element.querySelector("[aria-hidden='true']") ? getComputedStyle(element.querySelector("[aria-hidden='true']")).transform : null,
  }));
  const expanded = await screenshot(page, profileRoot, "accordion-expanded.png", false);
  await page.keyboard.press("Space");
  await page.waitForTimeout(180);
  const afterSpace = await summary.evaluate((element) => ({
    open: element.closest("details")?.open ?? null,
    active: document.activeElement === element,
    ariaExpanded: element.getAttribute("aria-expanded"),
    indicatorText: element.textContent?.replace(/\s+/g, " ").trim().slice(-1),
    indicatorTransform: element.querySelector("[aria-hidden='true']") ? getComputedStyle(element.querySelector("[aria-hidden='true']")).transform : null,
  }));
  return { tested: true, count, before, afterEnter, afterSpace, screenshots: [focused, expanded] };
}

async function testAffiliateInterception(page) {
  const links = page.locator("a[data-link-id]");
  if (!await links.count()) return { tested: false, reason: "No affiliate anchor with data-link-id found" };
  await page.evaluate(() => {
    window.__affiliateClicks = [];
    document.addEventListener("click", (event) => {
      const anchor = event.target instanceof Element ? event.target.closest("a[data-link-id]") : null;
      if (!anchor) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.__affiliateClicks.push({ href: anchor.href, text: anchor.textContent?.replace(/\s+/g, " ").trim(), at: new Date().toISOString() });
    }, { capture: true });
  });
  const link = links.first();
  const beforeUrl = page.url();
  const expected = await link.getAttribute("href");
  const resolved = await link.evaluate((anchor) => anchor.href);
  await link.click();
  await page.waitForTimeout(100);
  const intercepted = await page.evaluate(() => window.__affiliateClicks ?? []);
  return {
    tested: true,
    expectedAttribute: expected,
    resolvedHref: resolved,
    intercepted,
    beforeUrl,
    afterUrl: page.url(),
    navigationPrevented: page.url() === beforeUrl,
  };
}

async function runAxe(page) {
  const sourcePath = require.resolve("axe-core/axe.min.js");
  await page.addScriptTag({ content: await readFile(sourcePath, "utf8") });
  return page.evaluate(async () => {
    const result = await window.axe.run(document, { resultTypes: ["violations", "incomplete", "passes", "inapplicable"] });
    const simplify = (entry) => ({
      id: entry.id, impact: entry.impact, help: entry.help, helpUrl: entry.helpUrl,
      tags: entry.tags, nodes: entry.nodes.map((node) => ({ target: node.target, html: node.html, failureSummary: node.failureSummary })),
    });
    return {
      testEngine: result.testEngine,
      testRunner: result.testRunner,
      testEnvironment: result.testEnvironment,
      testSubject: result.testSubject,
      timestamp: result.timestamp,
      url: result.url,
      violations: result.violations.map(simplify),
      incomplete: result.incomplete.map(simplify),
      passes: result.passes.map(simplify),
      inapplicable: result.inapplicable.map(simplify),
    };
  });
}

async function captureProfile(browser, root, targetUrl, profile, sharedResponse, shareUrl) {
  const profileRoot = path.join(root, profile.name);
  await mkdir(profileRoot, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: profile.width, height: profile.height },
    isMobile: profile.width <= 480,
    hasTouch: profile.width <= 480,
    reducedMotion: profile.reducedMotion,
    colorScheme: "light",
  });
  await context.addInitScript({ content: motionProbe });
  const page = await context.newPage();
  if (shareUrl) {
    await page.goto(shareUrl, { waitUntil: "domcontentloaded", timeout: 45_000 });
  }
  const consoleErrors = [];
  const requestFailures = [];
  const navigationRequests = [];
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("requestfailed", (request) => requestFailures.push({ url: request.url(), failure: request.failure()?.errorText ?? "unknown" }));
  page.on("request", (request) => { if (request.isNavigationRequest()) navigationRequests.push(request.url()); });

  try {
    const startedAt = new Date().toISOString();
    const response = await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 45_000 });
    if (!response) throw new Error(`No navigation response for ${targetUrl}`);
    const rawBody = await response.body();
    if (!sharedResponse.body) {
      sharedResponse.body = rawBody;
      sharedResponse.capturedAt = startedAt;
      sharedResponse.headers = await response.allHeaders();
      sharedResponse.status = response.status();
      sharedResponse.statusText = response.statusText();
      sharedResponse.finalUrl = response.url();
    }
    const early = await screenshot(page, profileRoot, "first-early.png", false);
    await page.waitForTimeout(2600);
    await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
    const settled = await screenshot(page, profileRoot, "first-settled.png", false);
    const fullPreScroll = await screenshot(page, profileRoot, "full-pre-scroll.png", true);
    const scrollMotionFrames = await scrollThroughReveals(page);
    const full = await screenshot(page, profileRoot, "full-settled.png", true);
    const http = {
      requestedUrl: targetUrl,
      responseUrl: response.url(),
      status: response.status(),
      statusText: response.statusText(),
      ok: response.ok(),
      headers: await response.allHeaders(),
    };
    const pageFacts = await inspectPage(page, http);
    pageFacts.document.bodyTextSha256 = sha256(Buffer.from(pageFacts.document.bodyText, "utf8"));
    pageFacts.document.expandedArticleTextSha256 = sha256(Buffer.from(pageFacts.document.expandedArticleText, "utf8"));
    delete pageFacts.document.bodyTextSha256PendingInNode;
    delete pageFacts.document.expandedArticleTextSha256PendingInNode;
    const motionFrames = await page.evaluate(() => window.__webcatalogMotionFrames ?? []);
    const keyboardAccordion = await testKeyboardAccordion(page, profileRoot);
    const affiliateInterception = await testAffiliateInterception(page);
    const axe = await runAxe(page);
    await writeFile(path.join(profileRoot, "axe.json"), `${JSON.stringify(axe, null, 2)}\n`, "utf8");
    return {
      profile,
      capturedAt: startedAt,
      finalUrl: page.url(),
      http,
      screenshots: [early, settled, fullPreScroll, full, ...(keyboardAccordion.screenshots ?? [])],
      pageFacts,
      motionFrames,
      scrollMotionFrames,
      keyboardAccordion,
      affiliateInterception,
      axeSummary: {
        violations: axe.violations.length,
        violationNodes: axe.violations.reduce((total, violation) => total + violation.nodes.length, 0),
        incomplete: axe.incomplete.length,
        passes: axe.passes.length,
        violationIds: axe.violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length })),
      },
      consoleErrors,
      requestFailures,
      navigationRequests,
    };
  } finally {
    await context.close();
  }
}

async function main() {
  const targetUrl = valueAfter("--url", DEFAULT_URL);
  const root = path.resolve(valueAfter("--output", path.join(import.meta.dirname, "baseline")));
  const chrome = valueAfter("--chrome", DEFAULT_CHROME);
  const sourceCommit = valueAfter("--source-commit", "0d68c0ad269d8b7928786833c374b353af076d30");
  const shareUrlFile = valueAfter("--share-url-file", "");
  const shareUrl = shareUrlFile ? (await readFile(path.resolve(shareUrlFile), "utf8")).toString().trim() : "";
  const repoRoot = path.resolve(import.meta.dirname, "../../../..");
  const sourcePaths = [
    `src/generated/landing-pages/${SLUG}.json`,
    `src/generated/article-heroes/direct-review/${SLUG}.json`,
    `public/images/direct-review-${SLUG}-hero.webp`,
    "src/components/landing/ReferenceComposedReviewPage.tsx",
    "src/app/globals.css",
    "src/lib/article-heroes.ts",
    "src/lib/landing/landing-page-metadata.ts",
    "src/app/landing-page-previews/[slug]/page.tsx",
    "src/app/landing-page-builders/[slug]/page.tsx",
  ];
  await mkdir(root, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: chrome });
  const sharedResponse = {};
  const profiles = [];
  try {
    for (const profile of PROFILES) profiles.push(await captureProfile(browser, root, targetUrl, profile, sharedResponse, shareUrl));
  } finally {
    await browser.close();
  }
  const bodyFile = path.join(root, "response-body.html");
  await writeFile(bodyFile, sharedResponse.body);
  const sourceFiles = [];
  for (const sourcePath of sourcePaths) {
    try {
      const bytes = await readFile(path.join(repoRoot, sourcePath));
      sourceFiles.push({ path: sourcePath, sha256: sha256(bytes), bytes: bytes.length });
    } catch (error) {
      sourceFiles.push({ path: sourcePath, error: error instanceof Error ? error.message : String(error) });
    }
  }
  const manifest = {
    schemaVersion: "WebCatalogBrowserEvidenceV1",
    targetUrl,
    capturedAt: new Date().toISOString(),
    runtime: { node: process.version, playwright: JSON.parse(await readFile(path.join(import.meta.dirname, "../../../../node_modules/playwright/package.json"), "utf8")).version, chrome },
    sourceBinding: {
      gitHead: sourceCommit,
      servedArtifactFingerprint: profiles[0]?.pageFacts.metadata.artifactFingerprint ?? null,
      workingTreeFiles: sourceFiles,
      bindingSource: targetUrl.startsWith("http://localhost") || targetUrl.startsWith("http://127.0.0.1")
        ? "Local preview bound to served HTML, artifact metadata, Git HEAD, and exact task-relevant working-tree file hashes."
        : "Parent deployment verification supplied before capture; page bytes and URL are independently retained here.",
    },
    response: {
      capturedAt: sharedResponse.capturedAt,
      requestedUrl: targetUrl,
      finalUrl: sharedResponse.finalUrl,
      status: sharedResponse.status,
      statusText: sharedResponse.statusText,
      headers: sharedResponse.headers,
      bodyPath: relative(root, bodyFile),
      bodySha256: sha256(sharedResponse.body),
      bodyBytes: sharedResponse.body.length,
    },
    profiles,
  };
  await writeFile(path.join(root, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(`${JSON.stringify({ output: root, response: manifest.response, profiles: profiles.map((item) => ({ profile: item.profile.name, status: item.http.status, axe: item.axeSummary, documentHeight: item.pageFacts.layout.documentHeight })) }, null, 2)}\n`);
}

await main();
