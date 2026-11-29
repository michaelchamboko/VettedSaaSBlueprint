# WebCatalog final release-candidate browser report

## Outcome

The final frozen editorial artifact passes the requested local browser confirmation across all six viewport/motion profiles. The prior 44px FAQ target gap is repaired: measured minimum summary heights are 44px on desktop and 390px, and 66px at 320px. Visual inspection confirms the revised headline and copy retain the established page identity and responsive hierarchy without introducing a material local-preview defect.

This is local release-artifact evidence only. Public-route Open Graph, canonical, deployed-artifact binding, and production screenshots remain pending and receive no pass from this report.

## Exact binding

- Target: `http://localhost:3001/landing-page-previews/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces`
- Capture began: `2026-11-29T11:18:47.072Z`
- HTTP: 200 `OK`; final URL unchanged
- Response body: 82,615 bytes; SHA-256 `e1f413fa22717efe39d4a5bb8bf3f58750c7eff0bd8ae40275017c3c2c5302b6`
- Git HEAD at capture: `0d68c0ad269d8b7928786833c374b353af076d30`
- Served artifact fingerprint: `ea42a10f797fcd04cdd51829f59f8d33fb1f322218756ece46450403f6f08656`
- Generated article JSON: SHA-256 `3e7d3508fabb9211a24c8c5830ce6b6859b7d9a43ba0b9e7bbb0a271ba378916`, 21,041 bytes
- Hero sidecar: SHA-256 `b3f52c3ae98b3013da9016e40b4b3f9d6ce1b1558086df62c166047e6f99d72f`, 877 bytes
- Hero WebP: SHA-256 `66685a4c69ad61bcbd38153bc652bb5b0148698366bc4f64c687fb167ed88ff6`, 120,996 bytes
- Renderer: SHA-256 `9127c12939fee09214dace07e35e6f3ede2a124a8621063e452b98186210ceca`
- CSS: SHA-256 `31f5247d915d060ddf3e9fee727ad8a095466a161991fb18e8276964b6962574`
- Runtime: Node 24.22.3, Playwright 1.61.1, headless installed Google Chrome, axe-core 4.12.0

The exact H1 observed in every profile is `Organize client apps and account sessions with WebCatalog`.

## Visual review

The desktop and both mobile initial-view screenshots show the revised headline, direct answer, documentation scope, paid-link disclosure, complete `Explore WebCatalog` CTA, and generated illustration in a coherent reading order. At 1440px, the complete image sits beside the copy. At 390px and 320px, the full CTA remains above the fold and the complete 16:9 image follows immediately without crop. Full-page mobile inspection confirms the decision context, work changes, evidence, workflow, limitation cards, FAQ groups, verdict, closing CTA, and footer remain legible and aligned.

No material defect was found in the local preview. The familiar dark circular development indicator appears in screenshots as local development chrome, not page content and not production evidence.

## Measured results

| Check | 1440x900 | 390x844 | 320x800 |
|---|---:|---:|---:|
| Scope + disclosure + full CTA in first viewport | yes | yes | yes |
| CTA height | 76px | 76px | 64px |
| Hero rendered ratio | 1.7778 | 1.7778 | 1.7778 |
| Hero natural size | 1600x900 | 1600x900 | 1600x900 |
| FAQ minimum target height | 44px | 44px | 66px |
| Horizontal overflow | none | none | none |
| Expanded substantive words | 2,017 | 2,017 | 2,017 |
| Axe violations / incomplete / passes per motion mode | 0 / 0 / 35 | 0 / 0 / 35 | 0 / 0 / 35 |
| Console errors / request failures | 0 / 0 | 0 / 0 | 0 / 0 |

The browser-expanded count intentionally differs from a repository prose-only count because it measures the rendered substantive article after expanding all FAQ answers; 2,017 is within the specified 1,800–2,300 range.

## Keyboard and motion

All six profiles produced the same FAQ sequence: initially closed, Enter opens, Space closes. Focus is present and the plus indicator rotates approximately 45 degrees while expanded, returning on collapse.

Normal mode preserves opacity 1 and `visibility: visible` throughout. Its heading transform settles from 22px to rest, while the hero moves from scale 1.025 and a 16% clip to scale 1 and no clip. Reduced mode records one static heading state and one static hero state with no animation. The normal and reduced behaviors are therefore meaningfully different without hiding default content.

## Reused design judgment

Per the final-check scope, the unchanged design assessment and prior Impeccable detector adjudication were reused. The only relevant CSS change was the FAQ minimum target height, measured directly here. No additional detector or polish loop was run.

## Evidence inventory

- `manifest.json`: exact source binding, six-profile DOM facts, accessibility, motion samples, keyboard behavior, links, console, and request evidence.
- `response-body.html`: retained exact response bytes.
- `targeted-metrics.json`: first-screen geometry, hero rendering, and interactive target dimensions.
- `<profile>/first-early.png`, `first-settled.png`, `full-settled.png`: visual evidence for every viewport/motion profile.
- `<profile>/accordion-focused.png`, `accordion-expanded.png`: retained keyboard and indicator-state evidence.
- `../capture-webcatalog.mjs` and `../measure-confirmation.mjs`: reusable evidence scripts.

## Release boundary

This report does not claim publication, production parity, public Open Graph correctness, canonical correctness, or deployment success. Those require a separate capture of the actual public route after deployment.
