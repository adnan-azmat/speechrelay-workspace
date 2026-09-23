# Acceptance of #125, #160, #162 and #152 (2026-09-23)

All live checks used read-only `curl` against the deployed hosts. The one
exception was an unauthenticated POST of the sign-in form. That POST only
starts an OAuth redirect and touches no account.

## #125 security headers: closed

- **All four hosts** serve:
  - HSTS with `includeSubDomains` and no `preload`
  - `nosniff`
  - `X-Frame-Options: DENY`
  - `strict-origin-when-cross-origin`
  - a deny-by-default Permissions-Policy; play allows `microphone=(self)`
  - an enforced CSP with `frame-ancestors 'none'`
  - a report-only strict script policy with no `unsafe-inline` or `unsafe-eval`
- **Regression found:** without JavaScript, the sign-in form POST answered
  `303` to `github.com/login/oauth/authorize`. The enforced `form-action 'self'`
  blocks that redirect, and sign-out's redirect to www or play in the same way.
- **Fix:** control `8f1d0b1` lists exactly `'self'`, GitHub, Google, www and
  play. The test asserts that exact list and fails on `'self'` alone. After the
  deploy, the live header shows the new list.
- **Security review:** no blocking finding. One low-severity note: a preview
  deployment with a different `PLAYGROUND_ORIGIN` would still block no-JS
  sign-out back to its playground.
- **Residual:** enforcing the strict script policy is #228, which needs an owner
  decision.

## #160 cache headers: closed

| response | `cache-control` |
| --- | --- |
| static `/` on www, docs, play | `public, max-age=300, stale-while-revalidate=86400` |
| control `/` and `/dashboard` (307) | private, no-store |
| control `/api/health` | `private, no-store` |
| hashed chunks | `public,max-age=31536000,immutable` |

## #162 bundle budget: closed

| repo | budget (kB gzipped) | worst route, 2026-09-23 | 2026-09-21 |
| --- | --- | --- | --- |
| www `9968f20` | 180 | 175.1 | 170.6 |
| docs `b6529d4` | 180 | 174.3 | 166.6 |
| play `e0b2697` | 200 | 187.0 | 180.0 |
| control `8f1d0b1` | 200 | no prerendered pages | none |

- **Falsification:** a throwaway client route in a `git archive` scratch copy of
  docs reported `385.7 kB gzipped, over its 180 kB budget by 205.7 kB` and
  exited 1.
- **Warning:** the headroom on www and docs is now under 6 kB.

## #152 share cards and icons: closed

- **Icons:** `/favicon.ico`, `/apple-icon.png` and `/icon.svg` return 200 with
  an image content type on all four hosts.
- **Tags:** 9 `og:` and 7 `twitter:` tags appear on www `/`, www `/pricing`,
  docs `/` and play `/`. Each page's `og:url` equals its canonical URL. Control
  has none.
- **Card:** the rendered image shows only the wordmark and the published tagline.
