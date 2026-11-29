# WebCatalog preview round 1: Assessment B

## Disposition

Fix before final review. The repair materially improves article depth, image presence, narrow CTA typography, horizontal layout, keyboard interaction, and mobile scroll accessibility. Five concrete UI defects remain: first-screen CTA placement, the 85-word closing H2, CTA sublabel contrast, destructive image cropping, and post-hydration flash-hide-reveal motion.

This is Assessment B only. It was completed without seeing Assessment A and should be consolidated with that independent design review into one bounded repair pass.

## Binding and environment

- Target: `http://localhost:3001/landing-page-previews/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces`
- Capture start: `2026-11-29T10:35:39.156Z`
- Git HEAD: `0d68c0ad269d8b7928786833c374b353af076d30`
- Served artifact fingerprint: `26e8dadaf7898873b91a695b1a4ac03be85e9cabec437851774204072f0925e7`
- Served HTML: 83,532 bytes, SHA-256 `48c81b37f6f862efdbf6e542c7631f4e227f427d97e3da416a6a59b9ef4c289e`
- Article JSON: SHA-256 `5c8e5e211e576d3815b8774fd666ecce7d01342de49966193c166c595ae33e36`
- Hero sidecar: SHA-256 `ad338bf548ca282a0514dbf2f60b239f06bdef3a67af7c9b720a3003e5245128`
- Hero WebP: 120,996 bytes, SHA-256 `66685a4c69ad61bcbd38153bc652bb5b0148698366bc4f64c687fb167ed88ff6`
- Renderer: SHA-256 `700a64ba91f8b8a7bbbc5188c4e091e393f7a3869111426580eaad8a7005aa43`
- CSS: SHA-256 `99f1dbb9638a85e9c169b5ec65710f2d8f290bce6ab3a092b0a6eff084d3a44d`
- Runtime: Node 24.22.3, Playwright 1.61.1, headless installed Google Chrome, axe-core 4.12.0

The manifest retains the metadata-helper and preview/public-route hashes as well.

## Priority findings

### P1: First-screen decision and action remain below the fold

The CTA begins at y=977.73 on 1440x900, y=1341.95 on 390x844, and y=1346.02 on 320x800. The mobile first screen shows a five-line H1 and portrait crop of the hero image. The answer, scope note, disclosure, and action all start later. Reorder or compress the hero so the primary action appears inside both required mobile viewports.

### P1: The closing verdict is an 85-word heading

The final H2 contains 509 characters and renders 1,399px tall on desktop, 659px at 390px, and 784px at 320px. The document outline otherwise follows H1 to H2 to H3 without skips. Keep a short closing H2 and render the verdict, commercial disclosure, evidence boundary, and decline conditions as body copy.

### P1: CTA destination sublabels fail contrast

Axe reports both `Vendor site` sublabels at 3.88:1, 10px, foreground `#ecdacf` on `#a85436`. This fails WCAG 1.4.3 and matches Impeccable's two `undersized-ui-text` hits. Increase the size and adjust the foreground/background pair to at least 4.5:1.

### P1: The page crop removes the image's explanation

The 1600x900 source shows loose apps moving into two complete workspaces. The renderer forces it into 4:5 frames: 484x605 desktop, 356x445 mobile, and 294x368 narrow. The crop removes the loose-app context and most or all of the second workspace while the alternative text describes two workspaces. Preserve the 16:9 composition or use a responsive contain/crop treatment that keeps both groups visible.

### P1: Normal mobile motion hides content after hydration

The H1 starts visible, changes to opacity 0 with a 22px downward translation, then reappears through 16-17 sampled states. Reduced mode remains visible and static. Animate from an already-visible default so hydration never removes readable content.

## Detector and audit evidence

The CLI detector ran once over:

- `src/components/landing/ReferenceComposedReviewPage.tsx`
- `src/app/landing-page-previews/[slug]/page.tsx`
- `src/app/landing-page-builders/[slug]/page.tsx`

It returned `[]`, exit 0. The fresh browser runtime found 30 issues after successful mutable-injection preflight and `detect.js` load:

| Rule | Count | Assessment |
| --- | ---: | --- |
| `line-length` | 11 | Five hidden FAQ-answer overlays are false positives. Six visible long measures remain. |
| `all-caps-body` | 11 | Long feature/source labels are intentionally metadata, but 37-67-character uppercase strings wrap poorly. Shorten or use sentence case. |
| `side-tab` | 5 | The 3px review-scope left border violates the craft floor. Four 4px limitation-card top borders require design judgment rather than mechanical failure. |
| `undersized-ui-text` | 2 | Real defects; both are the failing 10px CTA destination labels. |
| `oversized-h1` | 1 | Real: 82px, 72 characters, 34vh desktop; five lines at 46px mobile. It contributes directly to the first-screen failure. |

The installed launcher does not expose executable `critique` or `audit` commands. Both attempts returned `Unknown command`. The local critique and audit reference procedures were used for the browser assessment instead. The detector server stopped cleanly. Because the run was headless, no visible human-browser overlay is claimed.

## Confirmed improvements

- Expanded substantive article projection is 2,132 words, inside the current 1,800-2,300 criterion. The count excludes nav, compact/full disclosure boilerplate, CTA controls, scripts, styles, SVG, and aria-hidden text, and includes all expanded FAQ answers. Its SHA-256 is `0fa6e912ad5d932770c58b36ba25c246340ee8c575cb58cc0a4143cd324b7dc0`.
- The page renders one decoded 1600x900 generated WebP with a candid generated-illustration caption and meaningful alt text.
- CTA text remains 14px at 320px; the prior 9px regression is fixed.
- Page-level horizontal overflow and the inaccessible nested mobile scroller are gone in all six profiles.
- Enter opens and Space closes the details control. The new CSS rotates its plus indicator in the expanded screenshot.
- Heading levels are semantically ordered apart from the overlong final H2 content.
- No browser console errors or request failures occurred.
- The affiliate destination was intercepted as `https://try.webcatalog.io/vettedsaasblueprint`; no outbound page navigation was allowed.
- A separate fresh read-only destination check recorded 302 → 307 → 200 and ended at the localized WebCatalog vendor site under `https://webcatalog.io/en`, titled `WebCatalog – A home for your apps and accounts`. This confirms that `Open WebCatalog's vendor site` describes the destination accurately.

## Checks not established by this round

- Preview Open Graph and Twitter values remain generic and the route is `noindex, nofollow`. That preview state does not prove final public metadata either passes or fails.
- Source/proof corrections were still in draft. This report makes no final factual, editorial, link, metadata, publication, or deployment claim.
- Headless Chromium plus axe is not a comprehensive screen-reader or multi-browser audit.

## Evidence files

- `manifest.json`: response binding, source hashes, all six profiles, text projection, layout, typography, images, links, motion, interactions, screenshot hashes, and axe summaries.
- `response-body.html`: exact served HTML bytes.
- `<profile>/axe.json`: complete axe result per profile.
- `<profile>/first-early.png`, `first-settled.png`, `full-pre-scroll.png`, `full-settled.png`: viewport and full-page evidence.
- `<profile>/accordion-focused.png`, `accordion-expanded.png`: keyboard state evidence.
- `impeccable-overlay.json`: mutable-injection proof, 30 runtime findings, overlay target geometry, and console output.
- `impeccable-overlay-headless.png`: retained headless detector frame, not a claim of a user-visible overlay.
- `destination-check.json`: timestamped approved-URL redirect chain, final status, origin, title, and no-interaction boundary.
- `../capture-webcatalog.mjs` and `../run-impeccable-overlay.mjs`: reusable capture scripts.
- `../check-affiliate-destination.mjs`: reusable read-only destination verifier.
