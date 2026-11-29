# Candidate quality adjudication

Reviewer context: `/root/independent_editorial_design`

Candidate SHA-256: `ba812527a856c5677d1e4db0dbf7ed438faf9c6486417ba9dee3d649cd7ef2ea`

Raw quality summary: retained unchanged at `landing-candidate-quality-summary.json`, status `fail`, with 12 static checks passing and four failed groups.

## Authority and result

The local production orchestrator says specialist reviews are repair inputs, not release authorities. The specialist contracts say their scanners identify deterministic risk and the manual rubric decides semantic publication readiness against evidence. That permits rejecting false-positive findings. It does not permit rewriting the raw scanner status or bypassing hard machine gates.

Current adjudicated status: **blocked pending real machine-gate repairs**.

No scanner pass, quality score, compliance pass or release eligibility is asserted by this review.

## Real machine-gate findings

### SEO route metadata

The static SEO scanner cannot see title, description or canonical metadata because the route obtains them through a tested helper. Runtime correctness does not change the candidate runner: it records two blockers and one warning and fails when any report is not `pass`.

Required repair: expose explicit artifact-derived title, description and canonical fields in the route source while preserving the helper and its tests. This is a route-code repair, not a page-copy repair.

### Zero quality scores

Every `quality_scores` field is zero. This is not merely a scanner warning:

- `src/lib/compliance/gate.ts` blocks `evidence_score < 70`.
- The same gate blocks `compliance_score < 80`.
- `src/lib/pages/publication.ts` includes those failures in publication readiness.
- The compliance scanner independently applies the same thresholds.

The repository contains no manual quality-result object that overrides these embedded thresholds. A reviewer must not copy historical scores or set threshold values merely to turn the scanner green. Scores need a documented, page-specific assessment covering all seven fields.

Under the current editorial implementation, changing any score also changes the full artifact fingerprint used by `EditorialEvidenceV2`. The scores are protected fields in the editorial comparison. Therefore the authentic receipt for fingerprint `c6d50899...` cannot be reused after a score mutation. The supported choices are:

1. Assign documented scores before a new editorial baseline and execute a fresh valid editorial chain, or
2. Implement and approve a first-class bound quality-result policy that the publication gate consumes without mutating the artifact, together with an explicit editorial-fingerprint policy for post-editorial quality metadata.

Option 2 does not exist in current code. Until one option is completed, the page remains blocked.

## False-positive dispositions

### Compliance scanner

1. `hero.risk_reversal`: false positive. `operating-system` contains the unbounded substring `rating`; there is no rating or social-proof claim.
2. `problem_solution.solution`: false positive. `migrating` contains the same `rating` substring; no social proof appears.
3. `benefits.3.benefit_description`: false positive. "top tier" refers to the Business plan's position in the vendor plan table, not a best, winner or superiority claim. The dated plan contents are evidenced.
4. `how_it_works.2.description`: false positive. "We tested neither method" explicitly denies reviewer testing.
5. `limitations.0.limitation`: false positive. "not a hands-on test" is the required review-basis limitation, not an overclaim.
6. `limitations.0.who_it_affects`: false positive. "needs ... independent security assurance" identifies a reader need the review does not satisfy. It does not claim product security.
7. `limitations.2.mitigation`: false positive. "not a security assessment" is a caution against inferring security assurance.
8. `cta_blocks.0.supporting_text`: false positive. "tested setup" means the reader's bounded Basic evaluation, not publisher testing.
9. `faq.1.answer`: false positive for the same reason. It describes a person's tested setup.
10. `faq.2.answer`: false positive. The unbounded `SSO` pattern matches inside `processor`; the sentence makes no SSO, security or privacy claim.

These findings require scanner boundary and negation fixes, not page-copy mutation. The raw failures must remain retained until the scanner itself is corrected and rerun.

### Uniqueness scanner

The scanner found zero duplicate, near-duplicate, composite, semantic-pattern, score-signature or score-delta groups. Its five artifact issues repeat the `top`, negated-testing and negated-security false positives above. Manual uniqueness verdict: pass. The page has a distinct recurring multi-account and grouped-web-app buyer decision, evidence set, limitations and verification action.

### Conversion-copy scanner

- `hero.headline` generic: false positive. It names WebCatalog and the separate web-app workspace decision.
- `hero.subheadline` mobile length: legitimate visual advisory, not yet a prose blocker. Final browser confirmation owns whether the repaired first viewport scans cleanly.
- `benefits.3.benefit_description` hype: false positive for the plan-level phrase "top tier."
- `how_it_works.2.description` independence: false positive because testing is explicitly denied.
- `limitations.0.limitation` independence: false positive because hands-on testing is explicitly denied.
- `faq.1.answer` independence: false positive because "tested setup" refers to the reader's test.

Manual conversion verdict: content pass, with mobile scan confirmation pending the final visual result. The CTA is generic and destination-honest, disclosure precedes it, poor-fit guidance is visible, and the page gives a concrete Basic, Pro, Business or browser decision.

## Required next actions

1. Repair the SEO source-shape findings and rerun the exact candidate scanner.
2. Correct the scanner's missing word boundaries and negation handling, retain this failed first run, then rerun. Do not alter accurate cautionary copy to satisfy broken regexes.
3. Produce a documented page-specific score assessment or add an approved external quality-result mechanism. Do not invent values.
4. If scores are embedded in the candidate under current code, create a fresh valid editorial chain for the new fingerprint before release.

