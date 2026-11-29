# Hosted preview capture blockage

Attempted: 2026-11-29T11:53:11.909Z

Intended deployment: `dpl_A7e7yXp4MH2j7AXa9z9ZN35Hwo92`

Intended source commit: `07306bc9e99247d8ff6805d22fcfe8880a60a9fd`

## Result

The unauthenticated headless request did not render the application preview. Vercel Deployment Protection redirected it to Vercel's `/login` route. The final response was HTTP 200 from the login route with `x-matched-path: /login`; therefore HTTP status alone is explicitly **not** a target-page pass.

All six requested viewport/motion contexts reached the same protected-login surface. Their viewport-height documents and accessibility results describe Vercel's login page, not the WebCatalog page, and are excluded from product evidence.

The blocked response body SHA-256 was `b07b5b446be02511681547cedfdb6e62866818c273f6d4a5a6a12edb83c51acb`. This identifies the observed response bytes but does not establish application identity.

## Data handling

Raw login HTML, screenshots, navigation query strings, headers, and profile results were moved to ignored `.scratch/browser-auth-blocked/https-preview-auth-blocked` for local diagnosis only. They must not be staged or published. No cookie or temporary share credential is included in this repair evidence.

The requested six-profile hosted application capture remains pending an explicitly approved temporary Vercel share-link flow or another authorized protected-preview access mechanism. Deployment protection was not disabled or changed.
