# WebCatalog preview round 1 assertions

Target: `http://localhost:3001/landing-page-previews/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces`

Capture started: `2026-11-29T10:35:39.156Z`

1. `test_start`: Bind the preview to exact served and source bytes.
   - `passed`: HTTP 200 from the exact preview URL; response body 83,532 bytes, SHA-256 `48c81b37f6f862efdbf6e542c7631f4e227f427d97e3da416a6a59b9ef4c289e`.
   - `passed`: Served artifact fingerprint `26e8dadaf7898873b91a695b1a4ac03be85e9cabec437851774204072f0925e7` matches the sidecar binding.
   - `passed`: Manifest retains Git HEAD and exact hashes for the artifact, hero sidecar, hero WebP, renderer, CSS, metadata helper, and preview/public routes.
2. `test_start`: Capture all required viewports and motion modes.
   - `passed`: 1440x900, 390x844, and 320x800 each captured in normal and reduced motion with first-view, pre-scroll full-page, exercised full-page, accordion-focus, accordion-expanded, metrics, motion samples, and axe output.
   - `passed`: No page-level horizontal overflow, nested scroll region, console error, or failed request in any profile.
3. `test_start`: Verify substantive reader-visible article length.
   - `passed`: Expanded article projection is 2,132 words in every profile, SHA-256 `0fa6e912ad5d932770c58b36ba25c246340ee8c575cb58cc0a4143cd324b7dc0`.
   - Scope: `.landing-reference-composed`, excluding navigation, compact/full disclosure boilerplate, CTA controls, scripts, styles, SVG, and aria-hidden text; all closed details answers counted as expanded content.
   - Observation: ordinary body `innerText` with collapsed details is 1,973 words.
4. `test_start`: Verify first-screen decision and action.
   - `failed`: Primary CTA begins at y=977.73 on 1440x900, y=1341.95 on 390x844, and y=1346.02 on 320x800.
   - `failed`: Both mobile first views contain breadcrumb, five-line H1, and cropped hero media but no direct answer, scope note, disclosure, or CTA.
   - `passed`: CTA text remains 14px at 320px; the old 9px regression is fixed.
5. `test_start`: Verify generated hero media.
   - `passed`: One decoded 1600x900 WebP is rendered with a generated-illustration caption and descriptive alt text.
   - `failed`: The 16:9 source is forced into 4:5 frames of 484x605, 356x445, and 294x368. The crop removes the loose-app context and most or all of the second workspace while the alt describes two workspaces.
6. `test_start`: Verify keyboard accordion behavior and visible state.
   - `passed`: Enter opens and Space closes the first native details control in every profile.
   - `passed`: Expanded screenshots show the plus indicator rotated by the new `[open]` CSS state.
   - Limitation: the round-one manifest records glyph text, not its transform; the reusable script now retains the indicator transform in later rounds.
7. `test_start`: Verify accessibility with axe-core 4.12.0.
   - `failed`: Every profile has one serious `color-contrast` rule with two nodes. Both are 10px `Vendor site` labels at 3.88:1 (`#ecdacf` on `#a85436`), below WCAG 2 AA 4.5:1.
   - `passed`: The prior mobile `scrollable-region-focusable` violation is absent.
8. `test_start`: Verify normal and reduced motion.
   - `failed`: At 390 and 320 normal motion, initially visible H1 content becomes opacity 0 with `translateY(22px)` after hydration, then returns through 16-17 sampled states.
   - `passed`: Reduced-motion profiles stay at opacity 1 with no transform.
9. `test_start`: Run Impeccable Assessment B detector paths.
   - `passed`: One CLI detector invocation across the renderer and preview/public routes returned `[]`, exit 0.
   - `passed`: Mutable-injection preflight changed the title, appended and executed a script, then loaded `detect.js` in a fresh headless context.
   - `failed`: Runtime overlay found 30 anti-patterns: 11 line-length, 11 all-caps-body, 5 side-tab, 2 undersized-ui-text, and 1 oversized-h1.
   - False positives: five line-length overlays target closed FAQ answers with `display:none`. The remaining six visible line-length findings are retained.
   - `untested`: User-visible overlay. This was headless evidence; no visible human browser overlay is claimed.
10. `test_start`: Attempt Impeccable critique and audit launchers.
    - `untested`: The installed CLI exposes `detect`, not executable `critique` or `audit` commands. Both attempts returned `Unknown command`. Their reference procedures governed the manual/browser assessment instead.
11. `test_start`: Verify affiliate destination without outbound navigation.
    - `passed`: Capture-phase interception recorded `https://try.webcatalog.io/vettedsaasblueprint`; the page remained on the preview URL.
    - Instrumentation note: round-one `navigationPrevented` is false because the first script version checked for the production origin. The retained event and unchanged final URL show interception succeeded. The reusable script now compares before/after URLs.
12. `test_start`: Verify the approved outbound destination in a fresh read-only context.
    - `passed`: At `2026-11-29T10:47:06.601Z`, `https://try.webcatalog.io/vettedsaasblueprint` returned 302, the WebCatalog root returned 307, and the localized final URL under `https://webcatalog.io/en` returned 200.
    - `passed`: Final title is `WebCatalog – A home for your apps and accounts`; final origin is `https://webcatalog.io`.
    - `passed`: No request failure or console error occurred. The check performed navigation only, with no click, form action, sign-up, purchase, download, or conversion.

This round is not a final content, source, metadata, or release pass. Source/proof corrections were still in draft, and preview metadata is inherited/noindex rather than production proof.
