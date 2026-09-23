# Handoff

Last updated: **2026-09-23** (#197, #174, #176 and #188 accepted on fixtures and closed)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [playground UI acceptance](planning/2026-09-23/ui-acceptance/README.md).
Prior: [leave prompt and status keyboard evidence](planning/2026-09-23/leave-and-status/).
No migration, cloud resource, storage/API activation, legal change or
live-account mutation happened this session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `1950ced` | Unchanged; receipt ok |
| speechrelay-control | `92e801a` | Unchanged; deployed |
| speechrelay-www | `3c639a8` | Unchanged |
| speechrelay-docs | `2eada31` | Unchanged |
| speechrelay-play | `1f37475` | Unchanged; receipt ok; deployed |
| speechrelay-status | `9ffe803` | Unchanged; still an undeployed scaffold |

Production Neon has 16 applied migrations (`0000`–`0015`). All consumers still
pin www producer `389609c`. Builds here use the webpack/WASM fallback.

**GitHub Actions still refuses every job for account billing** (a re-run of
play CI run 35809413253 later on 2026-09-23 again failed with zero steps). The doctor's `ci=` reads
`failure` for dicon_serve, control and play; that is not a code failure. Push
on the full local suite and close review issues on their local receipt
(owner, DECISIONS 2026-09-23, both entries). Once Actions runs, re-run CI and
the Dependency audit as one batch for the SHAs listed in `docs/STANDING.md`.

## This session

- **#197, #174, #176 and #188** (play `1f37475`, unchanged), closed on fixture
  evidence: screenshots at 375/768/1440 with 0 px overflow, a Tab pass with
  visible 3 px outlines, and each issue's states (unused/part-used/spent
  allowance; checking; "so far" exports, no-speech, close 1011 footnote; live
  strip, details disclosure, frozen length, no running animation under reduced
  motion). Not a live proof.
- Filed **#227** (P3, ready): the allowance line starts lower-case.
- Actions is still billing-blocked; nothing was pushed to a product repository.

## Next session

Docs review residuals, all in speechrelay-docs and waiting only on a rendered
read (routine acceptance is agent-owned, DECISIONS 2026-09-22), plus one small
play copy fix. Keep storage off and do not start the fleet.

1. **If Actions runs again, re-run CI and the Dependency audit in one batch**
   for the SHAs in `docs/STANDING.md`, and reopen or file an issue on any failure.
   Otherwise say it is still blocked and continue.
2. **#127 and #133: read `/streaming` and `/quickstart`** on a local production
   build of speechrelay-docs at 375/768/1440 with a keyboard pass. Check the close
   codes, drain notice and two-request session path against
   `dicon_serve/docs/API.md`; close each whose acceptance holds.
3. **#140 and #158: read `/errors`, `/limits` and `/endpoints`** the same way,
   checking the error set against `dicon_serve/contracts/v1/` and the endpoints
   against the service; close each whose acceptance holds.
4. **#227: capitalise the allowance line** in speechrelay-play, with the full
   local suite and a 375px screenshot; push on local checks and add the SHA to
   the batch list in `docs/STANDING.md`.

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
