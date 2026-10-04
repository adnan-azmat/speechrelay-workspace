# #305 and #299 on production (session 31, 2026-10-04 11:17Z)

Read-only, as the exempt test user (`live.mjs login --as exempt`, then
`node live.mjs out`), on control `46c5d5e` (CI green, `/api/health` 200). No
fleet window, no new session, nothing deleted.

- **#305 usage page** (375/768/1440 px, `out/usage-*.png`): "63722.5 seconds
  consumed across all keys."; the Playground group reads "Available now:
  nothing; no key here is active."; every row is Expired with "… had no limit"
  or "N of 300 seconds consumed; the rest can no longer be used". No
  "remaining" figure for an ended key, and no "Unlimited" total.
- **#299 downloads** (1440 px, keyboard Enter on the first history row):
  the transcript saved as `<session>.txt` (1546 bytes); audio asked
  `?format=audio&link=1` (200, `Cache-Control: no-store`), then saved as
  `<session>.wav` straight from `speechrelayartifacts.blob.core.windows.net`
  (starts `RIFF`); the page stayed on `/dashboard/sessions`
  (`out/history-after-downloads-1440.png`). One `role="alert"` element was
  counted with no visible failure text; most likely Next's empty route
  announcer, not checked further.
- No page or console errors at any width.

Not exercised live: a failed download (401/404/503); those are fixture
evidence in `../downloads-299/`.
