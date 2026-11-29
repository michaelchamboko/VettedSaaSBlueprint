# Uniqueness scanner and Stage 2 review draft

Snapshot reviewed while the implementation was still being finalized. No source files were edited.

## Findings

### [P1] Malformed advisories can bypass structural validation or crash it

`scripts/stage2-pre-review-gate.mjs:250-253` records an error when `score_delta_advisories` is not an array, then immediately calls `.entries()` on the malformed value. An object or string therefore throws instead of producing the gate's normal fail-closed validation result.

Within a nominal advisory, `scripts/stage2-pre-review-gate.mjs:291-295` accepts `deltas: {}` because `Object.values({}).some(...)` is false. It does not require the exact seven quality-score keys. It also validates group and pair filenames independently but never proves that `advisory.files` equals the union of `pairs[*].files` or that every pair belongs to the group. An internally inconsistent or empty-delta advisory can therefore validate with `status: pass`, contrary to the corruption-must-not-pass requirement.

Action: branch/return after the non-array error before iterating; require exactly the seven score keys with finite in-threshold values; require group files to equal the normalized union of pair files. Add malformed tests for object/string advisories, empty/missing/extra delta keys, and mismatched group/pair files.

### [P2] Target-filtered score groups retain aggregates from unrelated pairs

`.agents/skills/landing-page-uniqueness-review/scripts/summarize-page-duplicates.mjs:635-640` filters a connected group down to pairs containing the requested target, but returns the original group's `max_delta` and `avg_delta`. If a three-file connected component contains target pair A-B at delta 1 and unrelated pair B-C at delta 5, a `--target=A` report retains max 5 and the full-group average even though only A-B remains in `pairs`. This breaks target report integrity and can exaggerate the rationale required for the selected file.

Action: recompute score-group max/average from the retained pairs after target filtering (and likewise recompute any pair-derived aggregate fields rather than spreading stale values). Add a three-file connected-component target test.

## Classification behavior verified

- Distinct copy plus score proximity at or below 5 remains advisory and does not increment hard `finding_count`.
- Direct near-copy corroboration plus near scores remains a hard `score_delta_group`.
- An identical seven-score signature remains a hard `score_signature_group` and is excluded from advisory/delta duplication.
- The target filter includes target exact-score groups and filters pair lists to pairs containing the target.

No false-negative regression was found in the core advisory-versus-hard classification itself. The findings concern malformed-report integrity and target aggregate accuracy.

## Snapshot hashes

- `.agents/skills/landing-page-uniqueness-review/scripts/summarize-page-duplicates.mjs` — `299c7ad48207bd475a473eaa4331250a418759629911ad73dd6536f04374ffed`
- `scripts/stage2-pre-review-gate.mjs` — `b75c70dbd933a33e79510947f3fbb2e5c700ce7e83284bf6253aaad6ce86e72b`
- `tests/landing-uniqueness-score-advisories.test.ts` — `82fc4bb5c197c1c0008254196a14ed2bd9748d58ed9b49d5353197d237d1218d`
- `tests/stage2-pre-review-gate.test.ts` — `62b962ad772056bea6bd2af36eb37ae5a3feac8dba21cba47387d92c12a89a3e`

## Tests

Targeted command ran the uniqueness advisory and Stage 2 gate files: 16 tests passed, 0 failed. The existing suite does not include the malformed shapes or three-file target aggregate case above.
