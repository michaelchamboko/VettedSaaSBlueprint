# Focused source confirmation

Captured: 2026-11-29 (Africa/Johannesburg)

Scope: read-only confirmation of the five findings previously recorded in `source-review-draft.md` and `scanner-source-review-draft.md`. This is supplementary pre-commit evidence, not the independent current-head review or final exact-head release gate.

## Outcome

Four findings are resolved in source and covered by directly affected tests. The target-filter aggregate correction is present in source, but its intended three-file `--target` regression case is not present in the current tests; that finding is therefore implemented but not fully proved.

### Confirmed resolved

1. **Shared proof labels and acronym casing.** `ReferenceComposedReviewPage.tsx` now applies the friendly `Source type` presentation only to the WebCatalog slug. Other pages retain their supplied proof classification and confidence label. The Diginius assertions in `reference-composed-renderer.test.ts` and `review-source-metadata.test.ts` cover the preserved labels, including uppercase `USD`, and the original `Buyer decision brief` eyebrow.
2. **Metadata fallback.** `landing-page-metadata.ts` always retains `twitter.card: "summary_large_image"`. A reviewed hero adds page-specific Open Graph and Twitter images; a page without a hero sidecar leaves image fields undefined so Next's file-based/default image inheritance remains available. `landing-page-metadata.test.ts` covers both paths.
3. **Shared renderer CSS blast radius.** The altered WebCatalog grid, proof-strip, mobile order, typography, and 320 px CTA rules are scoped with `data-page-context="webcatalog-workspaces"`. Base proof strips retain horizontal scrolling/snap, base decision matrices retain the two-column behavior, and non-WebCatalog mobile composition remains unchanged. Renderer tests assert both the base behavior and scoped overrides.
4. **Malformed Stage 2 advisories.** `stage2-pre-review-gate.mjs` guards `score_delta_advisories` with `Array.isArray`, requires the exact seven finite score keys within the threshold, verifies pair membership, and requires group files to equal the pair-file union. Tests reject a non-array container, missing/extra delta keys, and mismatched files.

### Remaining verification gap

5. **Target-filter aggregate recomputation is implemented but not regression-covered.** `filterPairGroupForTarget` now derives the retained `files`, recomputes `max_delta` and `avg_delta` for score groups, recomputes `min_similarity` for similarity groups, and recomputes semantic `reason_codes`. However, `tests/landing-uniqueness-score-advisories.test.ts` currently contains four unfiltered two-page cases and never invokes the scanner with `--target`. A narrow three-page test should prove that filtering out a non-target pair changes the reported aggregate to the retained pair's values.

## Directly affected test result

Command:

```text
C:\Users\micha\AppData\Local\npm-cache\_npx\7c49414caf231b7c\node_modules\node\bin\node.exe --test --test-concurrency=2 --import tsx tests/reference-composed-renderer.test.ts tests/review-source-metadata.test.ts tests/landing-page-metadata.test.ts tests/landing-uniqueness-score-advisories.test.ts tests/stage2-pre-review-gate.test.ts
```

Result: **42 passed, 0 failed, 0 skipped** in 8.61 seconds. `git diff --check` returned no errors for the reviewed tracked files.

## Reviewed file hashes (SHA-256)

```text
82838b4faf7890b37924aba0059bcb42ecb592e14c43577deb2dd7648259852f  src/components/landing/ReferenceComposedReviewPage.tsx
6332de386822f54c60501b3082599651e2f7eecbb2176d74f7fe2de824061cb2  src/app/globals.css
0fd7ec7363b1115467d5892efa0c845fd4abab33c58526ff7f4d4fc63467d5ab  src/lib/landing/landing-page-metadata.ts
17925a3f9aad78638c9d297c0fe11c27e16135dae03b1c2d6a798e21b85249e3  .agents/skills/landing-page-uniqueness-review/scripts/summarize-page-duplicates.mjs
e5ad42e8eeaa434e69df76b1d0bdefc8c1283d4f5bb28ae370e9a62f7c4f07e2  scripts/stage2-pre-review-gate.mjs
911ef4a645d557067f08c9b56f4afd50e942efdd8a17eab962bdcbe94cb8f4f1  tests/reference-composed-renderer.test.ts
0fd9d3711776f19b492f36ebaf4d6794362e9650949b08b19da64e206e7ba6e1  tests/review-source-metadata.test.ts
2bf380abccbfaa0529da5e359e4c140e2182f63a765b4d62253c22be62db3f80  tests/landing-page-metadata.test.ts
82fc4bb5c197c1c0008254196a14ed2bd9748d58ed9b49d5353197d237d1218d  tests/landing-uniqueness-score-advisories.test.ts
7dad15290525b795130ab7342a4ffd01115542bd8182c4db9d2b80efd830074d  tests/stage2-pre-review-gate.test.ts
```

## Closure — target-filter regression

The remaining verification gap above was closed after that review without rewriting its historical result. The added test, `target filtering recomputes score-advisory files, pairs, and aggregates`, creates three artifacts, invokes the scanner with `--target alpha.json`, and proves that the filtered advisory retains only the `alpha.json`/`bravo.json` pair and recomputes both `max_delta` and `avg_delta` to `5`. This directly exercises the previously unproved target-filter path.

Focused rerun result: **5 passed, 0 failed, 0 skipped** in 1.73 seconds.

Updated test hash:

```text
3bac068f7b02ebca99026ee113cb80630b5bc924a6dabed56e7c6b607d1b6db6  tests/landing-uniqueness-score-advisories.test.ts
```

Final focused disposition: all five previously recorded findings are resolved in current source with directly affected regression coverage. The parent-reported production build result (21.2 s compile, 24.1 s type generation, 138 pages) is contextual release evidence and was not independently rerun in this narrow closure check.
