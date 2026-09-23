# Handoff

Last updated: **2026-09-23** (#125, #160, #162 and #152 accepted and closed; control `8f1d0b1` form-action fix)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [header, budget and share-card acceptance](planning/2026-09-23/headers-acceptance/README.md).
Prior: [docs rendered read](planning/2026-09-23/docs-review/README.md).
No migration, cloud resource, storage/API activation, legal change or
live-account mutation happened this session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `9b19001` | Actions-rationing decision; CI green |
| speechrelay-control | `8f1d0b1` | #125 no-JS form-action fix; receipt ok; CI green (a superseded duplicate run shows `cancelled`); deployed, live header checked |
| speechrelay-www | `9968f20` | Workflow rationing; CI and audit green; deployed |
| speechrelay-docs | `b6529d4` | Workflow rationing; CI and audit green; deployed |
| speechrelay-play | `e0b2697` | #227 allowance line capitalised; CI green; deployed |
| speechrelay-status | `c9d7866` | Workflow rationing; CI and audit green; undeployed |

Production Neon has 16 applied migrations (`0000`–`0015`). All consumers still
pin www producer `389609c`. Builds here use the webpack/WASM fallback.

**GitHub Actions runs again** (owner moved to GitHub Pro). CI and the
Dependency audit are green on every repository's `main` HEAD below, which
covers every SHA pushed on local checks during the block. Runs are now rationed
(DECISIONS 2026-09-23, "GitHub Actions runs are rationed"): push each
repository once per finished task and the workspace once per session.

## This session

- **#125, #160, #162 and #152** closed on live `curl -sI` checks and local
  builds. The evidence is linked above.
- **Fixed a regression in #125.** The enforced `form-action 'self'` blocked the
  no-JS sign-in redirect to the OAuth provider, and the sign-out redirect to www
  or play. Control `8f1d0b1` lists exactly those origins, and the fix is live.
- **Filed #228** (P3, needs-owner): enforce the strict script CSP through a
  build-time hash pipeline. It is not a next-session task.
- **Bundle headroom is small:** www `/` is at 175.1 of 180 kB and docs at 174.3
  of 180 kB. A shared-chrome change may need a visible budget raise.

## Next session

Accept the four shared design-system issues in `status:review`. They are
consecutive work on `speechrelay-www/src/design/`, and every consumer pins www
`389609c`. Use the SpeechRelay UI skill. Take local production-build screenshots
at 375, 768 and 1440 px, and do a keyboard/focus pass. Agents may accept that
evidence (owner, 2026-09-22). Change nothing in `src/design/` unless a defect is
found; if one is, fix it in www first and re-pin the consumers once at the end.

1. **#168: design principles.** Check that `src/design/DESIGN_PRINCIPLES.md`
   is identical in www and every vendored copy, and that it matches the tokens
   and the content-policy test. Close it if both hold.
2. **#113: type scale** and **#114: column and spacing rhythm.** On www, docs,
   play and control's sign-in page, measure that the wordmark and the h1 share
   a left edge. Check that the heading steps follow the tokens at the three
   widths. Close each issue whose acceptance holds.
3. **#192: semantic state tokens.** Run `tests/contrast.test.ts`. Find where
   each consumer uses `--color-success`, `--color-danger`, `--color-info` and
   `--focus-ring`, and check that no `--color-highlight` remains. Inspect one
   rendered state per consumer.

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
