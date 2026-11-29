# WebCatalog production baseline assertions

Target: `https://vettedsaasblueprint.online/landing-page-builders/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces`

Capture started: `2026-11-29T10:23:24.939Z`

Binding supplied before capture: production commit `0d68c0ad269d8b7928786833c374b353af076d30`, Vercel deployment `dpl_C9hx6HM2iibgn5YzXvZfFzDKUDDX`.

1. `test_start`: Preserve the exact served baseline.
   - `passed`: The request and final URL match exactly. The retained response is 42,718 bytes with SHA-256 `ec35f968afaa6c047b0bc5e0501fe757c325299318a371fd16881b3926f8e0e5`.
   - `passed`: The response was HTTP 200 from Vercel, but status alone was not treated as a quality pass.
2. `test_start`: Capture desktop and mobile in normal and reduced-motion modes.
   - `passed`: First-viewport, pre-scroll full-page, exercised full-page, keyboard-focus, and expanded-accordion PNGs were retained for 1440x900, 390x844, and 320x800 in both motion modes.
   - `passed`: No page-level horizontal overflow occurred in any profile.
3. `test_start`: Verify first-screen action geometry and readable CTA typography.
   - `failed`: The first CTA starts at y=992.17 on 390x844 and y=1014 on 320x800, below both initial viewports.
   - `failed`: CTA text computes to 9px at 320px width. It is 14px at 390px and desktop.
4. `test_start`: Verify keyboard accordion operation and visible state feedback.
   - `passed`: Enter changes the first `details` element from closed to open. Space changes it back to closed in all six profiles.
   - `failed`: The visible indicator remains `+` before expansion, after Enter, and after Space. No `aria-expanded` value is exposed on `summary`.
5. `test_start`: Verify accessibility with axe-core 4.12.0.
   - `passed`: Desktop recorded 0 axe violations and 33 passed rules in both motion modes.
   - `failed`: All four mobile captures recorded one serious `scrollable-region-focusable` violation. The affected strip is 358px wide with 656px of content and has no `tabindex`, role, or accessible label.
6. `test_start`: Verify affiliate destination without leaving the site.
   - `passed`: A capture-phase click interceptor prevented navigation and recorded the exact destination `https://try.webcatalog.io/vettedsaasblueprint`. Both affiliate links use `nofollow sponsored`.
7. `test_start`: Record real motion states and the reduced-motion alternative.
   - `passed`: Normal mode sampled the H1 at opacity 1, then opacity 0 with a 22px downward transform at 747ms, then intermediate states before returning to opacity 1 by about 1.4s.
   - `passed`: Reduced-motion mode kept the H1 at opacity 1 with no transform throughout the retained samples.
   - `failed`: Normal mode briefly removes already visible H1 content after hydration, producing a flash-hide-reveal sequence instead of an already-visible default.
8. `test_start`: Verify content, links, imagery, and social metadata.
   - `failed`: The rendered page has 508 visible words, far below the current 1,800-2,300-word article criterion.
   - `failed`: The page contains zero images.
   - `failed`: `og:title`, `og:description`, Twitter values, image alt text, and `og:url` are site-generic. `og:url` is the homepage rather than the canonical article URL.
   - `failed`: Internal links cover home and policy pages only. No related category, comparison, or onward decision link is present.

Impeccable detector status: not run. Assessment B was held until Assessment A completes.
