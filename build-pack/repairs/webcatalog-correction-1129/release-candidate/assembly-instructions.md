# WebCatalog release-candidate assembly

This directory contains prepublication evidence and drafts. It is not a release receipt and does not establish a live page.

## Frozen source identity

- Source commit reviewed through the preview foundation: `07306bc9e99247d8ff6805d22fcfe8880a60a9fd`
- Page SHA-256: `3e7d3508fabb9211a24c8c5830ce6b6859b7d9a43ba0b9e7bbb0a271ba378916`
- Editorial fingerprint: `ea42a10f797fcd04cdd51829f59f8d33fb1f322218756ece46450403f6f08656`
- EditorialEvidenceV2 SHA-256: `5c92e1b9fbe5c1165637a94a2e3c46353b0fcc7dff731ec9f1a9d54f26dde1b4`
- ResearchEvidenceV2 SHA-256: `0d715cc28c3312a9a0c86f6bf5128a6142992d55e56b0c0c459535559e09472a`
- Reviewed hero sidecar SHA-256: `b3f52c3ae98b3013da9016e40b4b3f9d6ce1b1558086df62c166047e6f99d72f`
- ProductEvidencePackV1 SHA-256: `9a6182a5c64d31f61abab3ebaea7b2324385bb370f5dab9b17141575e8ce8f6c`
- Final uniqueness review SHA-256: `3b3885c0c6266c2f8708de17644f5f047cd66e9c18c59e5d1bdfb8730a10e568`
- Source-scoped quality summary SHA-256: `f91f8b47d9287eae974e499fe081a24fe76df0e7bd15ead8de15cae871afe9e8`

The validated ProductEvidence pack contains eight first-party sources and ten evidence claims. Its exact affiliate URL remains `https://try.webcatalog.io/vettedsaasblueprint`.

## Preview foundation

- Vercel deployment: `dpl_A7e7yXp4MH2j7AXa9z9ZN35Hwo92`
- Candidate URL: `https://vetted-saa-s-blueprint-58j75et6z-michaelchamboko-gravityclaw.vercel.app/landing-page-previews/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces`
- The public manifest still excludes the target. The candidate URL is evidence for prepublication review only.

## Blocking inputs

Do not copy or replace canonical release files until all four records below are final, schema-valid, and bound to the frozen page hash, editorial fingerprint, source commit, and candidate URL where applicable:

1. The actual independent Codex review of source commit `07306bc9e99247d8ff6805d22fcfe8880a60a9fd`.
2. The fresh HTTPS visual review covering all six required viewport and motion profiles.
3. The final compliance review.
4. The final conversion review.

Pending, draft, self-authored, or differently bound records are blockers. A successful preview is not production verification.

## Canonical file mapping after the blockers clear

Copy exact validated bytes into `src/generated/landing-pages/releases/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces/`:

- `product-evidence.json` from `release-candidate/product-evidence-finalcopy.json`
- `uniqueness-review.json` from `release-candidate/uniqueness-review-source-final.json`
- `visual-review.json` from the final HTTPS visual-review record supplied by the independent reviewer
- `compliance-review.json` from the final compliance record
- `conversion-review.json` from the final conversion record
- `quality.json` from a new `LandingReleaseQualityV1` record with status `prepublication_verified`
- `release-receipt.json` assembled last from the exact byte hashes above

Historical canonical records are already retained under `historical-release/`; do not edit those retained bytes.

The quality record must distinguish completed prepublication checks from production verification. It may cite the source build, public-site validation, current review, HTTPS preview, accessibility checks, and focused tests. It must list production deployment and independent live verification as subsequent work rather than claiming them complete.

## Receipt and manifest sequence

1. Validate every canonical evidence file in its owning schema and compute its SHA-256 from the bytes that will be committed.
2. Create `LandingReleaseReceiptV1` using those exact hashes. Use the frozen source commit as `release.reviewed_commit`, the candidate preview URL above as `release.preview_url`, and the actual final preview verification time as `release.verified_at`.
3. Set receipt checks to `true` only for completed prepublication facts. These booleans do not claim the page is already live.
4. Restore only the WebCatalog entry in `src/generated/landing-pages/index.json`. Keep its existing title unless deliberately corrected, use a new release-specific `current_version_id`, and set `published_at` to the actual release-assembly time. The schema requires `status: "published"`; at this stage it means the route is included in the release commit, not that production verification has occurred.
5. Run the final build, public-site validation, focused release checks, and receipt fingerprint verification with the restored manifest.
6. Commit the receipt and manifest restoration. Obtain an independent Codex review of that exact final head before merge. This second review is separate from the source-commit review and avoids a self-referential receipt hash.
7. Merge and deploy only after the exact final head passes. Then perform independent production verification and retain that proof separately.

No assembly script is provided because the remaining operation is a one-page, explicitly reviewed release with four external evidence inputs. Manual construction keeps missing values visible and avoids turning this correction into a new automation path.
