# Handoff

Last updated: **2026-09-23** (#168, #113, #114 and #192 accepted and closed; www `3263b3b` contrast-table test)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [design-system acceptance](planning/2026-09-23/design-acceptance/README.md).
Prior: [header, budget and share-card acceptance](planning/2026-09-23/headers-acceptance/README.md).
No migration, cloud resource, storage/API activation, legal change or
live-account mutation happened this session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `9b19001` | Unchanged; CI green |
| speechrelay-control | `8f1d0b1` | Unchanged; CI green |
| speechrelay-www | `3263b3b` | #168 contrast-table test; receipt ok; CI green; deployed |
| speechrelay-docs | `b6529d4` | Unchanged; CI green |
| speechrelay-play | `e0b2697` | Unchanged; CI green |
| speechrelay-status | `c9d7866` | Unchanged; undeployed |

Production Neon has 16 applied migrations (`0000`–`0015`). All consumers still
pin www producer `389609c`; `3263b3b` changed only a test, so no re-pin is
due. Builds here use the webpack/WASM fallback. Runs are rationed
(DECISIONS 2026-09-23): push each repository once per finished task and the
workspace once per session.

## This session

- **#168, #113, #114 and #192** closed on local production-build evidence at
  375, 768 and 1440 px with a keyboard pass on www, docs, play and control.
- **Fixed a gap in #168:** the principles claimed their contrast table was
  re-measured, but the test only checked AA floors. www `3263b3b` now checks
  every documented figure.
- **Observation:** at 375 px the fluid display step (36px) is smaller than the
  fixed docs title (39px). They are on different sites; nothing was filed.

## Next session

Accept the shared-chrome and identity issues in `status:review`, in order.
They are consecutive work on `speechrelay-www/src/design/`. Use the
SpeechRelay UI skill; take local production-build screenshots at 375, 768 and
1440 px and do a keyboard/focus pass (the drivers in the latest evidence folder
can be reused). Change nothing in `src/design/` unless a defect is found; if
one is, fix it in www first and re-pin the consumers once at the end.

1. **#166: Transcript identity in the tokens.** Check each acceptance
   criterion in its last comment against `tokens.css` and the principles, and
   both modes rendered. Close it if they hold. #195 (the mark) stays with the
   owner.
2. **#185: header route model** and **#179: task grouping and mobile menu.**
   Check the account slot on all four sites, with play's signed-in state on
   its e2e fixtures, and the mobile menu with Escape/focus. The signed-in
   control header needs a live account; record that residual, do not fake it.
   Status is undeployed: check it locally.
3. **#167: interaction states and loading/error.** Cover the listed residuals
   on fixtures: forced error and retry, and the control-state matrix. The live
   throttled dashboard transition stays a live residual.

## Pending owner question

No owner input needed for the next session. Existing legal, storage, live-account and exposure gates are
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
