# WebCatalog final local confirmation assertions

Captured 2026-11-29T10:54:41Z–2026-11-29T11:00:12Z from the local preview route. HTTP 200 is recorded as transport evidence only, not as a release pass.

## Passed in all six profiles

- Exact served artifact fingerprint: `c6d50899479a294ebc17843fb208cfa65114759ca992d8565451f3ee63bfe3ee`.
- Exact generated article bytes: SHA-256 `ba812527a856c5677d1e4db0dbf7ed438faf9c6486417ba9dee3d649cd7ef2ea`, 21,637 bytes.
- 1440x900, 390x844, and 320x800, each in normal and reduced-motion modes.
- No horizontal overflow, console errors, request failures, or axe violations; axe recorded 35 passed rules per profile.
- Scope note, paid-link disclosure, and the whole primary CTA fit in the initial viewport in every size.
- Hero is the complete 1600x900 generated illustration, rendered at 16:9 with `object-fit: contain`.
- Expanded substantive article text is 2,125 words, within the requested 1,800–2,300 range.
- FAQ keyboard sequence is closed -> Enter/open -> Space/closed; the indicator changes state with the expansion.
- The prior vertical numbered timeline is not present in the rendered page. The closing heading is the concise two-word `The verdict`.
- Normal mode keeps copy visible while applying a 22px-to-0 translate entrance and a 1.025-to-1 / 16%-to-0 hero reveal. Reduced mode is static. No opacity-to-zero or hidden default state was observed.
- Affiliate clicks were intercepted in-page; the retained destination check is separate and read-only.

## Remaining strict-check gap

- Discrete FAQ `summary` controls are 33px high on desktop. At 390px, the one-line `Which plan should I choose?` summary is also 33px. These miss the requested 44px target even though the CTA, header/footer controls, and wrapped mobile summaries are 44px or taller. Breadcrumb and source links are inline/text-link exceptions and are not counted as discrete-control failures.
- The fresh Impeccable runtime detector reports 16 raw findings: 12 `line-length` and 4 `side-tab`. Five line-length findings target collapsed FAQ answer regions. Exact geometry resolution shows the seven visible targets are constrained to 72.10ch (six 16px body blocks) or 75.15ch (the 12px, 600px-max footer disclosure; the 0.15ch is measurement rounding). They therefore meet the Impeccable 65–75ch craft floor despite the detector's average-character estimate. The four side-tab findings describe the intentional red top border on limitation cards. Neither detector category is retained as a strict blocker.

## Release boundary

This confirms the local preview only. Public-route canonical, Open Graph, deployment binding, and production screenshots remain unverified here and must not inherit a pass from this evidence.
