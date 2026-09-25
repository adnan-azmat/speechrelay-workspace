# Session 10 live review, 2026-09-25

Production, one fleet window **06:43:58–07:21:19Z** (ready 06:47:04Z, 3 min
6 s; 37 min 21 s, about $0.42 at $0.68/h). Both tiers back at 0 instances,
`readiness_probe.py --window closed` passing before (`probe-closed-before.json`)
and after (`window-close.log`). Both worker containers on image `cuj`
(`sha256:3cb29e55…`, `containers.log`). Worker logs before scale-in:
`worker-logs/`.

Scripts: `checks.mjs` (`origin`, `grants`, `stall`, `watch`), `review.mjs`
(dashboard review), `verify-fix.mjs` and `probe418.mjs` (after the control
fixes), `scrollprobe.mjs`, and the workspace `live-checks` skill for login,
record, history and the journey. Fixture means the live production page with
one `/api/sessions` or `DELETE` answer replaced in the browser, because
production cannot produce that state on demand; everything else is live.

| issue | check | result | files |
| --- | --- | --- | --- |
| #201 | normal ending: signed-out journey, sign-in return, 30 s session | `end_of_stream`, 2 finals; page shows Session complete, "Final transcript received.", length, stored-copy note, Copy, Download, Start over | `journey.log`, `journey-*-1440.png` |
| #201 | stalled ending: every worker frame and the close after `stream.end` swallowed in the browser, real worker behind it | "The final transcript did not arrive" 30.4 s after Finish (bound 30 s); transcript kept, open word marked unsettled; Copy, Download, Start over | `stall.log`, `stall-*.png` |
| #132 | missing and foreign Origin with a valid cookie on DELETE session, PUT retention, POST token, POST key revoke | 403 `origin_not_allowed`, byte-identical to the signed-out answer (before auth); session still 200 afterwards | `origin.log` |
| #132 | same-origin mutations | retention save 200 and persisted, then restored; token from the playground origin 201; session delete from the dashboard 204, then GET and audio 404 | `origin.log`, `review.log` (`delete-live`) |
| #154 | limited user, two grants issued 06:59:35, both zero audio (one admitted and silent) | 429 while live; at 07:10:32 two grants available again (released) | `grants-refuse.log`, `grants-release-and-capacity.log` |
| #154 | host filled with four exempt sessions, then a limited grant opened | `overload`, close 1013, before any audio; next request 429 while the token lived; at 07:23:00 two grants available again. Three transcribed sessions of 2026-09-25 still count (5 − 3 = 2); lifetime allowance unchanged at 2100 s | `grants-release-and-capacity.log`, `grants-after-capacity.log`, `cap-*/` |
| #92 | worker tier scaled in with one session open, ingress up | `drain.notice` 13 s after the request, `session.completed` `cancelled` 45 s later, then `not_ready` and close 1013; the scale command returned after 82 s | `drain-client.log`, `drain-scale.log` |
| #108/#172 | list at 375/768/1440, no horizontal overflow | live | `history-*.png`, `history-fixed-*.png` |
| #108 | checking (held 4 s), empty after a complete check, failed sync with and without rows, failed refresh | fixture: "Checking for sessions…"; "No sessions stored yet." only after a complete check; the failed sync says sessions may be missing and never "no sessions"; a failed refresh keeps all 9 rows with an alert | `review.log`, `probe418.log`, `history-*-1440.png` |
| #108 | failed delete pressed twice | fixture: one request, row kept, "Could not delete the session. It is still stored; try again." | `history-delete-failed-1440.png` |
| #108 | 10-minute transcript by keyboard | live: Show transcript by Enter, transcript reached after 5 Tabs with a 3 px ring, ArrowDown/PageDown/Space/End scroll it and not the page | `scrollprobe.log`, `verify-fix.log`, `transcript-*.png` |
| #172 | detail page at three widths | live: source, mode in words, duration, start/end in the reader's zone, retention, transcript status; labelled `<audio controls>` whose source answers 303 to Blob; downloads | `detail-*.png`, `review.log` |

## Defects found and fixed

- `/dashboard/sessions` logged React error #418 (hydration text mismatch) on
  every load: the server-rendered first list formatted each start time in the
  server's zone. Fixed in speechrelay-control `321a03c` (rows use
  `LocalTime`); after deploy no page error at any width (`verify-fix.log`).
- The list printed raw audio lengths ("28.211375 seconds"). Fixed in the
  follow-up control commit (rows use the shared `durationLabel`).

## Trap met

Each test login replaces that user's previous session, so a browser step that
signs in (journey, stall) revokes the cookie saved for API steps: the four
first fill sessions got 401. Sign in again after any browser login, or reuse
the saved state in the browser (`review.mjs` does).

## Staged for the next session

The limited user's playground retention was set to Off at 08:10:55Z
(`sweep-stage.log`), so the 2026-09-26 03:00Z retention cron should hide its
stored sessions. Read its history after that cron, then set it back to 30 days.
