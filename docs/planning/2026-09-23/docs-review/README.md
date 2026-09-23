# Docs rendered read: #127, #133, #140, #158

Taken 2026-09-23 against speechrelay-docs `b6529d4` (deployed, unchanged since
the work landed), from a local production build served with `next start`.
`drive.mjs` is the throwaway script that took the screenshots and ran the Tab pass.

- /streaming, /quickstart, /errors, /limits and /endpoints at 375, 768 and
  1440 px: 0 px page overflow. Code blocks wider than the page become focusable
  scroll regions (`tabindex=0`, `role=region`) once the page hydrates. A check
  run before hydration shows them as not focusable, which is misleading.
- A Tab pass at 375 px on each page: every stop has a solid outline; the first
  stop is the skip link.
- Facts checked against `dicon_serve/docs/API.md` and the contract:
  - close codes 1000, 1001 with `server draining`, 4400 or 1013, and 1006
    described as no close frame;
  - `drain.notice` guidance;
  - the two-request body, `websocket_url`, the retryable 503 and the affinity
    warning;
  - all 18 `public_error_codes` on /errors, and /limits no longer presents its
    list as complete;
  - the /endpoints authentication asymmetry, the 404 for /openapi.json and the
    drain endpoint's public-Internet warning;
  - `ApplicationHealthState` is not published.
- `pnpm test`: 187 passed in 25 files.
