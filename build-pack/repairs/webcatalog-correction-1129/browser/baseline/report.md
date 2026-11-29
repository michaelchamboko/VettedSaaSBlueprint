# WebCatalog production baseline

## Result

The production baseline is captured and reproducible. It is not a pass. HTTP 200, stable URLs, and clean desktop axe output coexist with mobile accessibility failure, a below-fold first CTA, 9px CTA copy at 320px, generic social metadata, unchanged accordion indicators, zero images, and a 508-word visible page.

The strongest runtime findings match the prior 38-item inventory: findings 14, 18, 19, 22, 25, 28, 36, and 38 remain directly observable. Motion is present, so finding 37 is more specific than “no motion”: normal mode flashes the H1 visible, hides it at hydration, then reveals it; reduced mode stays static and readable.

## Exact binding

- Requested and final URL: `https://vettedsaasblueprint.online/landing-page-builders/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces`
- Capture start: `2026-11-29T10:23:24.939Z`
- Production commit supplied before capture: `0d68c0ad269d8b7928786833c374b353af076d30`
- Vercel deployment supplied before capture: `dpl_C9hx6HM2iibgn5YzXvZfFzDKUDDX`
- HTTP result: `200`, `content-type: text/html; charset=utf-8`, `etag: W/"bb179e3584d192df1c12e2f0a497b95b"`, `x-vercel-cache: HIT`
- Retained response: `response-body.html`, 42,718 bytes, SHA-256 `ec35f968afaa6c047b0bc5e0501fe757c325299318a371fd16881b3926f8e0e5`
- Runtime: Node 24.22.3, Playwright 1.61.1, installed Google Chrome in headless mode, axe-core 4.12.0

## Concrete findings

1. **Mobile action and accessibility fail.** The primary CTA starts at y=992.17 on 390x844 and y=1014 on 320x800. At 320px, its text is 9px. The “Where it may not fit” strip has 656px of content inside 358px, cannot receive keyboard focus, and triggers axe’s serious `scrollable-region-focusable` rule in every mobile profile.
2. **The accordion works but lies visually about state.** Enter opens and Space closes the native `details` control. The visible `+` never changes, and `summary` exposes no `aria-expanded` attribute. The retained focus and expanded screenshots show the tested state.
3. **Sharing metadata identifies the site, not the page.** The canonical link is correct, but `og:url` is `https://vettedsaasblueprint.online`. Open Graph and Twitter titles, descriptions, images, and alt text are generic site values.
4. **The page remains thin and visually under-evidenced.** The visible body has 508 words and zero images. Desktop measures 5,823px high, 390px mobile 5,886px, and 320px mobile 6,315px. The one-item desktop evidence block leaves half of its bordered panel blank.
5. **Normal motion causes a flash-hide-reveal.** The H1 is initially visible, becomes opacity 0 with `translateY(22px)` at 747ms on desktop, passes through intermediate opacity and transform values, and settles visible by about 1.4s. Reduced mode remains visible and static. This proves real motion and a valid reduced-motion branch, while exposing the normal-mode flash.

Additional visual observations remain judgment-bound rather than mechanical: the desktop hero splits attention between two large questions, 68px section headings overpower 16px/400 card headings, the H1 and section tracking compute past the local -0.04em floor, and the numbered closing block presents a single action as if it were a sequence.

## Evidence map

- `manifest.json`: complete machine-readable run, HTTP headers, body/text hashes, screenshots and hashes, layout and typography, links, metadata, motion samples, accordion states, intercepted affiliate event, browser errors, and axe summaries.
- `response-body.html`: exact served response bytes.
- `<profile>/axe.json`: complete axe result for each of six profiles.
- `<profile>/first-early.png` and `first-settled.png`: initial viewport before and after hydration/motion.
- `<profile>/full-pre-scroll.png` and `full-settled.png`: full page before and after exercising offscreen reveal sections.
- `<profile>/accordion-focused.png` and `accordion-expanded.png`: keyboard state evidence.
- `assertions.md`: test assertions and outcomes.
- `../capture-webcatalog.mjs`: reusable capture script. It uses installed dependencies, intercepts affiliate clicks before navigation, and makes no external mutation.

## Limitations

- This is headless Chromium evidence, not a comprehensive screen-reader or multi-browser audit.
- The production commit and Vercel deployment identifiers came from the parent’s verified deployment lookup. The capture independently retains the URL, time, response bytes, headers, and hash.
- The visible word count includes all body text such as navigation and footer text, so it is an upper bound for article copy.
- Impeccable `detect` was intentionally not run. Assessment B remains isolated until Assessment A is complete.
