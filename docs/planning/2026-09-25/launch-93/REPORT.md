# #93 go/no-go: the public playground

Session 7, 2026-09-24 UTC (the owner's 2026-09-25). Written for the owner.
**Nothing was launched and no exposure changed.** Evidence is in this folder;
what production runs is in [RECEIPT.md](RECEIPT.md).

## Recommendation

**Engineering: ready to launch in operating windows.** Every acceptance item
the agent could run passed on production, after three defects found on the
way were fixed and re-checked live. **Launch: no-go until the owner's steps
below are done**, because two acceptance items can only be run by the owner
or with an account the agent does not have.

## Acceptance, item by item

| #93 item | result | evidence |
| --- | --- | --- |
| A new non-owner OAuth account signs up and gets a transcript | **not run** — the owner's step (#130). The same signed-in flow passed with the test login. | `record-on.log` |
| Record on: session stored, in own history, transcript and audio download | **pass** | `record-on.log`, `history-on.log` (transcript 199 chars; audio 803,878 bytes WAV; the signed audio link refused after 60 s) |
| Record off: nothing stored | **pass** — no `store_content` in token or request, the page says "Not saved.", history empty | `record-off.log` |
| Erasure | **pass** — one session deleted (204, then 404 for row and audio); the whole playground history erased (202 pending, list empty at once, rows and audio 404) | `history-on.log`, `erasure.log` |
| Shortened retention | **pass after a fix** — new sessions take 7 days; existing ones were shown with their old 30 days (#242), fixed in control `965b86f` and re-checked live | `retention-7d.log`, `retention-242.log` |
| A second account cannot reach the first's session | **pass at the worker, tests only at control.** A second principal attaching to a held session got exactly the refusal an unknown session gets. Control's cross-account refusal is covered by its tests (`sessions.test.ts`: another user's session indistinguishable from an unknown one, foreign audio refused); not run live, because the test login has one user. | `negative-87.log` |
| Exhausted allowance cannot renew by a new tab or token replay | **not run** — the test user and the owner are exempt from limits, so no available account can exhaust one (#244). Seen: an exempt token opened a second session within its lifetime. | `replay.log` |
| Busy state truthful, stopping releases capacity | **pass** — four sessions admitted, the fifth refused `overload`, the page says "All sessions are busy"; a new session admitted 0.7 s after release | `busy.log`, `busy-1440.png` |
| Offline state truthful | **pass** — fleet at 0: "The transcription service is unavailable right now … try again later", no Start button | `offline.log`, `offline-1440.png` |
| Refused state truthful (#241) | **pass after a fix** — was "Code 0" and Try again; now "The session could not start … nothing was recorded. Reload the page …", no Try again | `refused.log`, `refused-live-1440.png` |
| Release receipt | **done** | [RECEIPT.md](RECEIPT.md) |
| Rollback reference | **written, partly tested** | dicon_serve `docs/OPERATING_WINDOW.md` |
| Disclosures published | **done 2026-09-24** (legal rewrite live) | DECISIONS 2026-09-24 |

## Fixed this session

- **#239** (worker): a retention period storage cannot expire is refused.
  Image `cuh` rolled; live: `retention_seconds: 12345` → `validation`, 4400.
- **#241** (play `b1c86a2`): plain copy for a refused session.
- **#242** (control `965b86f`): history shows the effective retention.

## Found, not fixed

- **#243 (P3):** after new sessions, history needed six "check again"
  requests before `complete`. The page says so honestly; it is slow.
- **#244 (P2, needs owner):** no non-exempt account for the allowance checks.
- **No recording off-switch** short of closing the window:
  `CONTENT_STORAGE_LIVE` changes only what the dashboard says.
- **The test login is live in production** (by decision, #238), and its user
  is exempt from limits, so a leaked secret would allow unlimited playground
  use. It only signs in that one isolated user.
- New recordings reach history 1.5–2.5 minutes after the session ends (the
  upload timer). Not a defect; worth knowing when checking by hand.

## Operating model and cost

- The fleet is about **$0.68 per hour** with both tiers up. **Always on: about
  $500 a month.** Two hours a day: about $41 a month.
- One host carries **four** concurrent two-speaker sessions (measured
  2026-09-05). No capacity claim is made at launch; #52/#53 re-measure it.
- Opening, checking and closing a window, and rolling back, are in
  `docs/OPERATING_WINDOW.md`. The readiness probe
  (`dicon_serve/scripts/readiness_probe.py`) passed against the open and the
  closed fleet. Alert delivery is designed but not set up.
- This session's windows: 16 min 5 s and 8 min 39 s, about **$0.28** in
  total; both tiers back at 0 with 0 instances each time.

## The owner's remaining steps

1. **#130:** sign in with an independent, non-owner OAuth account during a
   window and get a transcript (covers the first acceptance item). The
   same session can run the cross-account check at control live: open the
   test user's session URL from the second account.
2. ~~**#244:** choose how the allowance checks get a non-exempt account.~~
   Decided 2026-09-25: a second, non-exempt test login, built next session.
3. **Confirm the privacy and contact mailboxes are monitored.**
4. **Decide the operating model** (windows or always on) and, when ready,
   **approve public exposure and launch.**
