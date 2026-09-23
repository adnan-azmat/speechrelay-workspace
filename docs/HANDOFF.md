# Handoff

Last updated: **2026-09-23** (#216 and #224 landed; Actions still billing-blocked)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [retention and rows receipt](planning/2026-09-23/retention-continuation/PUBLICATION.md).
Prior: [history progress receipt](planning/2026-09-23/history-progress/PUBLICATION.md),
[diagnostics and continuation receipt](planning/2026-09-23/diagnostics-continuation/PUBLICATION.md).
No migration, cloud resource, storage/API activation, legal change or
live-account mutation happened this session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `7869f1c` | Unchanged |
| speechrelay-control | `9d460a8` | #216 at `ba783d1`, #224 at `9d460a8`; receipt ok |
| speechrelay-www | `3c639a8` | Unchanged |
| speechrelay-docs | `2eada31` | Unchanged |
| speechrelay-play | `a607527` | Unchanged |
| speechrelay-status | `9ffe803` | Unchanged; still an undeployed scaffold |

Production Neon has 16 applied migrations (`0000`–`0015`); control health reads
`level` 16/16 after both deploys. All consumers still pin www producer
`389609c`. Builds here use the webpack/WASM fallback.

**GitHub Actions is still refusing every job for account billing** (a re-run
of control `37d8d4e` was refused on 2026-09-23). The doctor's `ci=` reads
`failure` for control, dicon_serve and the workspace; that is not a code
failure. Push on the full local suite, recorded as evidence (owner, DECISIONS
2026-09-23). Once Actions runs, re-trigger CI and the Dependency audit for
speechrelay-control `3989a3e`, `37d8d4e`, `ba783d1` and `9d460a8`,
dicon_serve `7869f1c`, and the latest workspace commit.

## This session

- **#216** (speechrelay-control `ba783d1`), now `status:review`: the retention sweep runs on `content-scan.ts`
  with purpose `retention`.
  - Keys are chosen in SQL, least recently served first. Manifests only, with
    a 64 KiB cap.
  - Unsynced intents take the owner lock and recheck at commit, which closes
    #215's residual.
  - Shared caps: 200 pages, 200 attempts, 100 deletes, 100 intents, 20
    finalizations. Scan work stops at 35 s, deletion at 48 s, and the absolute
    deadline is 50 s.
  - Both #212 ports fail on the old sweep; seven mutations each fail their
    test. Correctness and security reviews found nothing blocking.
  - An intent now completes on the run after the one that deleted its blobs, so
    account deletion finalizes a day later (control `docs/TRAPS.md`).
- **#224** (speechrelay-control `9d460a8`), now `status:review`: session history is a list of rule-separated rows.
  - Rows are 284/195/144px at 375/768/1440 (was about 394px at 375).
  - Fixture evidence is in `planning/2026-09-23/session-rows/`.
- **#215** stays `status:review` until CI runs.
- **Filed:** #225 (cron secret compare leaks length; from the security review)
  and #226 (the used-up allowance says "less than a minute"; #197's residual).
- **Queue state:** no other issue is `status:ready`. #217/#218 stay blocked on
  their recorded interfaces.

## Next session

Recheck Actions (`gh run list -R adnan-azmat/speechrelay-control`, then read the
check-run annotations) and the last comments on #215, #216 and #224. Keep storage
off.

1. **Restore CI evidence, then close #215, #216 and #224.**
   - If Actions runs, re-run CI and the Dependency audit for the SHAs above.
   - Close each issue whose runs are green: residuals go to #107 (live Azure)
     and #143/#108 (signed-in review).
   - If Actions is still blocked, say so and continue on local checks.
2. **#226: say the free playground time is used up before Start** (speechrelay-play).
   - At 0 seconds, show used-up copy that follows the existing
     spent-allowance behaviour; 1–59 seconds keeps "less than a minute".
   - A spent allowance is never a sign-in prompt.
   - Use the SpeechRelay UI skill: 375/768/1440 fixture screenshots and
     keyboard evidence.
3. **#225: compare the cron secret without revealing its length** (speechrelay-control).
   - Compare fixed-length digests, and add a wrong-length test.
   - Run the security reviewer.

## Pending owner question

No owner input needed for the next session. Restoring GitHub Actions billing
stays with the owner and is not a session task; until then, review issues cannot
close on CI. Existing legal, storage, live-account and exposure gates are
unchanged, and any migration needs its own ask.

The read-only [remaining UI/UX queue](planning/2026-09-23/cafe-final/UI-QUEUE.md)
was revised for #224 and #226.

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
