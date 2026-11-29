# WebCatalog release-candidate browser assertions

Captured from the final local preview artifact beginning `2026-11-29T11:18:47.072Z`. HTTP 200 is retained as transport evidence, not used alone as a quality pass.

## Binding

- Served artifact fingerprint equals `ea42a10f797fcd04cdd51829f59f8d33fb1f322218756ece46450403f6f08656`.
- Generated article JSON SHA-256 equals `3e7d3508fabb9211a24c8c5830ce6b6859b7d9a43ba0b9e7bbb0a271ba378916` (21,041 bytes).
- Response body SHA-256 is `e1f413fa22717efe39d4a5bb8bf3f58750c7eff0bd8ae40275017c3c2c5302b6` (82,615 bytes).
- H1 in every profile is `Organize client apps and account sessions with WebCatalog`.

## Passed in all six profiles

- 1440x900, 390x844, and 320x800, each in normal and reduced-motion modes.
- Scope note, paid-link disclosure, and complete primary CTA fit in the initial viewport.
- The generated hero is complete, natural size 1600x900, rendered at exactly 16:9 with `object-fit: contain`.
- FAQ summary targets have minimum heights of 44px at 1440 and 390, and 66px at 320.
- FAQ keyboard behavior is closed -> Enter/open -> Space/closed, with focus evidence and indicator rotation.
- Expanded substantive article text is 2,017 words, within the requested 1,800–2,300 browser range.
- Axe records 0 violations, 0 incomplete, and 35 passed rules per profile, including automated color-contrast coverage.
- No horizontal overflow, console errors, or request failures.
- Normal motion remains opacity 1/visible while the heading settles and the hero moves from scale 1.025 / 16% clip to scale 1 / 0% clip. Reduced motion is static.
- Desktop and both mobile first-view and full-page screenshots were visually inspected; no material local-preview defect remains.

## Boundary

The unchanged Impeccable design judgment and prior detector adjudication were reused as directed; no new detector/polish cycle was run. This evidence does not validate the public canonical, Open Graph values/image, deployed fingerprint, or production rendering.
