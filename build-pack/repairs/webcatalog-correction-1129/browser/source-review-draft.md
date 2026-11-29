# Supplementary source review draft

Review scope: current uncommitted renderer, CSS, motion, public-route metadata, and directly relevant tests. This is a supplementary pre-commit review, not the independent current-head merge gate. No application or content files were edited.

## Findings

### [P1] Do not relabel every proof classification as a source type

`src/components/landing/ReferenceComposedReviewPage.tsx:27-30,73` lowercases every `proof_type`, repeats it as both the visible heading and `Source type: ...`, and applies that behavior to every `reference_composed_v1` page. `proof_type` is an unconstrained evidence classification in `src/lib/schemas/contracts.ts:227`; it is not a source-type field. The published Diginius artifact contains values such as `Buyer intent adds context`, `Alternative: client-reporting emphasis`, and `Agency scope and USD seat pricing`. The changed renderer therefore emits semantically false labels such as `Source type: Buyer intent adds context` and changes the proper acronym `USD` to `usd`. The WebCatalog values happen to describe documentation sources, but that does not make the shared transformation valid for other products.

Action: restrict the `Source type:` presentation to the WebCatalog page context, or add/use an actual source-type field. Preserve supplied capitalization instead of applying `toLowerCase()` to arbitrary evidence labels. Add a regression render using the published Diginius blueprint, not only Moosend's `official product page` value.

### [P1] Preserve large-card social metadata for published reviews without hero sidecars

`src/lib/landing/landing-page-metadata.ts:17-41` is called for every public landing-page-builder route, but only WebCatalog currently has a direct-review hero sidecar. For every other published review, the helper explicitly returns `twitter.card: "summary"` and no Twitter/Open Graph image. That replaces the site's existing `summary_large_image` metadata for five published routes merely because they do not have a page-specific hero sidecar. This correction should add WebCatalog's bound social image without downgrading Switcher Studio, Diginius, Campaign Monitor, ElevenLabs, or Moosend.

Action: when no bound page-specific image exists, preserve the site's established large-card/default-image behavior rather than explicitly switching to `summary`; alternatively provide an intentional fallback image. Add a no-sidecar metadata test using a published blueprint and assert the retained card/image behavior.

### [P2] Scope target-page layout changes or prove every shared caller

`src/app/globals.css:656,658,689-690` changes shared behavior, not WebCatalog-only behavior: `proof_strip` changes from horizontal snap to an auto-fit grid, `decision_matrix` changes from two columns to auto-fit, and every mobile `media_first_offset` page moves its CTA cluster ahead of its decision copy. The public manifest contains other `reference_composed_v1` pages using those exact variants, including Diginius, Campaign Monitor, ElevenLabs, and Moosend. The retained browser evidence covers only WebCatalog, while `tests/reference-composed-renderer.test.ts:220-225` merely asserts the new global CSS text and does not render a representative existing caller.

Action: place correction-specific layout rules under `[data-page-context="webcatalog-workspaces"]`, or explicitly accept and capture before/after runtime evidence for every affected published design. Add at least one non-WebCatalog responsive render assertion if the global changes are deliberate.

## Test gap supporting the metadata finding

`tests/landing-page-metadata.test.ts:11-22` is named as page-specific social metadata coverage but asserts only title, description, URL, and type. It never asserts `openGraph.images`, image dimensions/alt, `twitter.images`, or `twitter.card`, so it passes when the core social-image correction is absent and does not detect the no-sidecar downgrade. This is covered by the action under the metadata finding rather than counted as a separate product defect.

## Files reviewed and exact hashes

- `src/components/landing/ReferenceComposedReviewPage.tsx` — `9127c12939fee09214dace07e35e6f3ede2a124a8621063e452b98186210ceca`
- `src/components/landing/LandingPageMotion.tsx` — `3a842fc8e7220715b8df3f7688c83073310a393a781bda77afac6504a7b0e7af`
- `src/app/globals.css` — `31f5247d915d060ddf3e9fee727ad8a095466a161991fb18e8276964b6962574`
- `src/app/landing-page-builders/[slug]/page.tsx` — `292359fc42237d9d9c0ec2e3680fe51fc97bdebc2f3637f04ab38c8b2f260dd0`
- `src/lib/landing/landing-page-metadata.ts` — `25fce900984d22676ea0e524de2bfb5788f07851f8cb4a9696b10a472491f3f9`
- `tests/reference-composed-renderer.test.ts` — `e5515e2d2cdab007fe012a0e5c131c071aa144c8ec305fdaccc57b709b648420`
- `tests/review-source-metadata.test.ts` — `a6d09701e1b66bfe6964f5db910e3b06aee9700b454c116ce7fc1eaf38805182`
- `tests/landing-page-metadata.test.ts` — `e2c14b4beacacbf89dd1210cc00eb231e139dca0b3aea4b2f600a8f09f7b4463`

The full per-file diffs were read for tracked files; the complete untracked metadata helper and test were read directly. Nearby callers, the public manifest, representative generated blueprints, article-hero lookup behavior, and root metadata behavior were also inspected.

## Checks

Targeted command:

`node --test --test-concurrency=2 --import tsx tests/reference-composed-renderer.test.ts tests/review-source-metadata.test.ts tests/landing-page-metadata.test.ts`

Result: 24 tests passed, 0 failed, exit 0. Passing tests do not resolve the findings above because the affected no-sidecar and non-WebCatalog cases are absent.

## Code-intelligence limitation

The shared graph was ready but pointed at a different worktree/head (`codex/opencode-neon-1128`, SHA `583a6ddd...`) and did not contain the new metadata helper/test. Coverage also marks two unrelated CSS parse-recovery lines. Conclusions above therefore rely on complete current-source inspection and direct caller/data inventory rather than treating the stale graph as absence evidence.
