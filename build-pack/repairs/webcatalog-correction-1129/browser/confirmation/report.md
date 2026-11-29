# WebCatalog final local browser confirmation

## Outcome

The frozen artifact is correctly served and the major visual repairs are present across all six requested profiles. The first screen now contains the scope boundary, paid-link disclosure, full CTA, and a complete 16:9 hero; the closing is concise and the prior visible timeline treatment is gone. Accessibility automation, overflow, console, network, keyboard accordion, motion, and substantive-length checks otherwise pass.

This is not an unconditional UI pass: FAQ controls remain 33px high in desktop/one-line layouts rather than the requested 44px. The detector's visible line-length estimates were resolved to exact computed geometry and are 72.10–75.15ch, within the craft floor; they are not retained as blockers. Production metadata/OG proof is outside this preview confirmation and remains pending.

## Binding and transport evidence

- Target: `http://localhost:3001/landing-page-previews/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces`
- Capture began: `2026-11-29T10:54:41.771Z`
- HTTP: 200 `OK`; final URL unchanged
- Response body: 83,717 bytes; SHA-256 `20d8bed310b5ac8f6f35551477f628183f74a666168d78d2908b63c382efbb00`
- Git HEAD at capture: `0d68c0ad269d8b7928786833c374b353af076d30`
- Served artifact fingerprint: `c6d50899479a294ebc17843fb208cfa65114759ca992d8565451f3ee63bfe3ee`
- Generated article JSON: SHA-256 `ba812527a856c5677d1e4db0dbf7ed438faf9c6486417ba9dee3d649cd7ef2ea`, 21,637 bytes
- Hero sidecar: SHA-256 `930d5fdd57cdc8b6d68e0cb1ca35d76e55babd9a764cdd8812e4a8d12f88af6e`
- Hero WebP: SHA-256 `66685a4c69ad61bcbd38153bc652bb5b0148698366bc4f64c687fb167ed88ff6`
- Renderer: SHA-256 `9127c12939fee09214dace07e35e6f3ede2a124a8621063e452b98186210ceca`
- CSS: SHA-256 `6aeac3dfb35fde46c66dca47d4ec9611402b32228dc34e8eabe52dffb5166058`
- Runtime: Node 24.22.3, Playwright 1.61.1, headless installed Google Chrome, axe-core 4.12.0

HTTP 200 is transport evidence, not the basis for the assessment.

## Visual inspection

The desktop and both mobile full-page captures were inspected, together with early and settled first-view frames. The page retains the established editorial identity and has clear responsive hierarchy. At 390px and 320px, the headline, direct answer, scope note, paid-link note, and full CTA are readable without horizontal clipping. The image follows immediately and shows both workspace groups without crop. Desktop shows the same content beside the complete illustration. The body sections, evidence grid, workflow, limitation cards, FAQs, verdict, CTA, and footer remain coherent at each width.

No content visibly disappears during entrance motion. The normal-mode title moves from 22px translated to rest while remaining opacity 1/visible, and the hero reveal moves from scale 1.025 plus a 16% clip to its final state. Reduced mode has no entrance animation. The dev-only `Compiling...` badge appears in one settled mobile screenshot; it is Next development chrome, not page content, and is not treated as production evidence.

## Measured results

| Check | 1440x900 | 390x844 | 320x800 |
|---|---:|---:|---:|
| Scope + disclosure + full CTA in first viewport | yes | yes | yes |
| CTA height | 76px | 76px | 64px |
| Hero rendered ratio | 1.7778 | 1.7778 | 1.7778 |
| Hero natural size | 1600x900 | 1600x900 | 1600x900 |
| Horizontal overflow | none | none | none |
| Expanded substantive words | 2,125 | 2,125 | 2,125 |
| Axe violations / passes per motion mode | 0 / 35 | 0 / 35 | 0 / 35 |
| Console errors / request failures | 0 / 0 | 0 / 0 | 0 / 0 |

The visible closing heading is `The verdict`. The full screenshots show that the former long vertical numbered timeline is absent. The JSON still maps the objection-handling presentation family to `process_timeline`; that is an internal presentation label, not a visible timeline in this render.

## Keyboard and target sizing

Every profile produced the same keyboard state sequence: initially closed, Enter opens, Space closes. The plus indicator rotates on expansion and returns when collapsed.

The primary CTA is 64–76px high. Header and footer navigation links have 44px hit heights. Mobile FAQ rows that wrap are 66px. However, all five desktop FAQ summaries are 33px high, and the one-line plan question at 390px is also 33px. That is a real miss against the requested 44px discrete-control target and should be fixed with vertical padding/min-height if the 44px release criterion is mandatory. Plain breadcrumb/source links are reported by the raw measurement but qualify as inline/text-link exceptions; 44px-wide footer links have 44px height despite narrow text width.

## Impeccable runtime detector

A fresh headless context first proved DOM mutability, then loaded `detect.js` from the temporary local detector server. Injection succeeded; the server was stopped cleanly afterward. No visible human-browser overlay is claimed.

The detector reported 16 raw findings:

| Rule | Count | Assessment |
|---|---:|---|
| `line-length` | 12 | Five target hidden collapsed FAQ answers. The seven visible targets are detector-estimate false positives after exact resolution: six are 16px Instrument Sans at 767.219px / 72.103ch; the footer is 12px Instrument Sans at a declared 600px max / 75.147ch (rounding at the 75ch floor). |
| `side-tab` | 4 | False positives for the intentional 4px red top border on the four limitation cards. |

Compared with the round-one runtime result, oversized-H1, all-caps-body, and undersized-UI-text findings are gone. Mechanical detector cleanliness alone is not claimed as a design pass.

The resolved visible selectors are:

- `section:nth-of-type(2) .landing-reference-composed__prose > p:nth-of-type(1)` — 16px/25.6px, 767.219px, 72.103ch; prose container computed max-width 767.232px.
- `section:nth-of-type(2) .landing-reference-composed__prose > p:nth-of-type(2)` — same computed type and width.
- `section:nth-of-type(2) .landing-reference-composed__prose > p:nth-of-type(3)` — same computed type and width.
- `section:nth-of-type(4) .landing-reference-composed__section-content > p` — 16px/24px, computed max-width 767.232px, 72.103ch.
- `section:nth-of-type(9) .landing-reference-composed__closing-copy > p:nth-of-type(1)` — 16px/25.6px, closing-copy computed max-width 767.232px, 72.103ch.
- `section:nth-of-type(9) .landing-reference-composed__closing-copy > p:nth-of-type(2)` — same computed type and width.
- `.landing-reference-composed__footer > p` — 12px/19.2px, declared max-width 600px, measured 75.147ch.

Full selector strings, detector geometry, matching scores, ancestor max-widths, and computed font properties are retained in `line-length-resolution.json`.

## Evidence inventory

- `manifest.json`: complete six-profile facts, source binding, axe, motion samples, keyboard behavior, links, console, and request evidence.
- `response-body.html`: exact retained response body.
- `targeted-metrics.json`: first-screen geometry, 16:9 image facts, and target-size inventory.
- `impeccable-overlay.json`: fresh-context preflight, detector injection, 16 raw findings, and console record.
- `line-length-resolution.json`: exact element, selector, font, pixel-width, ch-width, and max-width evidence for all seven visible line-length hits.
- `<profile>/first-early.png`, `first-settled.png`, `full-settled.png`: visual evidence for each viewport/motion combination.
- `<profile>/accordion-focused.png`, `accordion-expanded.png`: keyboard interaction evidence.
- `measure-confirmation.mjs`, `../capture-webcatalog.mjs`, and `../run-impeccable-overlay.mjs`: reusable evidence scripts.

## Release boundary

This report covers the local preview route only. It does not validate the public canonical, Open Graph tags/image, deployed artifact fingerprint, or production rendering. Those require a separate production-route capture after deployment.
