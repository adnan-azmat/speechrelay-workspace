# Handoff

Last updated: **2026-09-23** (#225 and #226 landed; review issues closed on local receipts)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [cron digest and spent-allowance receipt](planning/2026-09-23/spent-allowance/PUBLICATION.md).
Prior: [retention and rows receipt](planning/2026-09-23/retention-continuation/PUBLICATION.md).
No migration, cloud resource, storage/API activation, legal change or
live-account mutation happened this session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `1950ced` | DECISIONS entry only; receipt ok |
| speechrelay-control | `92e801a` | #225; receipt ok; deployed |
| speechrelay-www | `3c639a8` | Unchanged |
| speechrelay-docs | `2eada31` | Unchanged |
| speechrelay-play | `ff63272` | #226; receipt ok; deployed |
| speechrelay-status | `9ffe803` | Unchanged; still an undeployed scaffold |

Production Neon has 16 applied migrations (`0000`–`0015`); control health reads
`level` 16/16. All consumers still pin www producer `389609c`. Builds here use
the webpack/WASM fallback.

**GitHub Actions still refuses every job for account billing**, now in play
too. The doctor's `ci=` reads `failure` for those repositories; that is not a
code failure. Push on the full local suite, and close review issues on their
local receipt (owner, DECISIONS 2026-09-23, both entries). Once Actions runs,
re-run CI and the Dependency audit as one batch for the SHAs listed in
`docs/STANDING.md`.

## This session

- **#225** (control `92e801a`), closed: the cron secret is compared as SHA-256
  digests, so its length cannot leak; wrong-length test added; security review
  clean.
- **#226** (play `ff63272`), closed: at 0 seconds the account line shows the
  refusal's own "used up" sentence, Start is hidden and the status region
  announces it; 1–59 s keeps "less than a minute". Fixture screenshots and
  keyboard evidence are in `planning/2026-09-23/spent-allowance/`.
- **Owner answer:** review issues may close on local receipts while Actions is
  blocked. #215, #216 and #224 were closed with it; their live residuals stay
  under #107 and #143/#108.

## Next session

No issue is `status:ready`; these are fixture-verifiable residuals of review
issues. Keep storage off and do not start the fleet.

1. **If Actions runs again, re-run CI and the Dependency audit in one batch**
   for the SHAs in `docs/STANDING.md` and reopen or file on any failure.
   Otherwise say it is still blocked and continue.
2. **#187: verify the leave-page prompt in a browser** (speechrelay-play).
   - Drive a local production build with Playwright: with unsaved transcript
     text, a reload or header link raises the `beforeunload` dialog. After a
     copy, download or "Clear transcript and start over" it does not.
   - Record fixture evidence; close #187 if its acceptance is met. Removing
     the temporary not-saved copy waits for storage (#107).
3. **#182: local keyboard acceptance of the status scaffold** (speechrelay-status).
   - 375/768/1440 screenshots and a Tab/focus pass over the unmonitored and
     no-source states. Do not deploy (#36).

## Pending owner question

No owner input needed for the next session. Restoring Actions billing stays
with the owner. Existing legal, storage, live-account and exposure gates are
unchanged, and any migration needs its own ask.

## Live holds and prior-session evidence

- **#107 stays held.** Storage is not enabled and `store_content` refuses it.
  #172, #108, #132 and the dashboard half of #143 stay under the same gate.
  - `GET /api/sessions` does not check `CONTENT_STORAGE_LIVE`, as before. A
    direct API call in production therefore runs the new scan against the
    configured container and writes progress rows. The dashboard does not call
    it while storage is off.
  - Legal edits, CRON_SECRET, monitored-mailbox confirmation, owner-driven
    independently signed-in OAuth and the release receipt keep their rules.
- **#87** stays P0 and blocked on deployed worker verification; do not broaden
  it into serving work. API access stays closed. The #93 release bar is not
  silently changed.
- **#201 Finish, #142 long-session and #189 finished-session handoff** still
  need the live running-fleet evidence already specified. Do not start the
  fleet for them.
- **#173** (speechrelay-control `3b1ba2e`): implemented and deployed. Its
  explicit signed-in keyboard pass waits on #107.
- **#182** (speechrelay-status `0fba1fe`): implemented, not deployed. Its local
  keyboard acceptance is still separate.
- **#151** (speechrelay-play `f02dbfd`): closed under the criterion #211
  adopted. Do not repeat the split.
- **#180, #193 and #219:** as recorded in their issues and in acceptance-211.md.
  Routine fixture acceptance does not replace live gates.
- **Previously closed:** #116, #117, #137, #138, #155, #157, #159 and #191.
  - #155's earlier throwaway waitlist row is still there for the owner to
    handle.
  - #118 stays the prerequisite for the playground waitlist destination.
  - #196 is research-only.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md),
[current receipt](planning/2026-09-23/history-progress/PUBLICATION.md).
Current issue comments remain authoritative for live residuals.
