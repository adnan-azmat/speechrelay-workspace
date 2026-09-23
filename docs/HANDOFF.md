# Handoff

Last updated: **2026-09-23** (#215 checkpoints 2 and 3 landed; Actions billing-blocked)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [history progress receipt](planning/2026-09-23/history-progress/PUBLICATION.md).
Prior: [diagnostics and continuation receipt](planning/2026-09-23/diagnostics-continuation/PUBLICATION.md),
[final Café receipt](planning/2026-09-23/cafe-final/PUBLICATION.md).
No migration, cloud resource, storage/API activation, legal change or
live-account mutation happened this session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `7869f1c` | DECISIONS: push on local checks while Actions is blocked |
| speechrelay-control | `37d8d4e` | #215 consumers at `3989a3e`, producer at `37d8d4e` |
| speechrelay-www | `3c639a8` | Unchanged |
| speechrelay-docs | `2eada31` | Unchanged |
| speechrelay-play | `a607527` | Unchanged |
| speechrelay-status | `9ffe803` | Unchanged; still an undeployed scaffold |

Production Neon has 16 applied migrations (`0000`–`0015`); control health reads
`level` 16/16 after the deploy. All consumers still pin www producer `389609c`.
Builds here use the webpack/WASM fallback.

**GitHub Actions is refusing every job for account billing.** The workspace
doctor's `ci=` therefore reads `failure` for any repository pushed since then.
That is not a code failure: the check-run annotation says the job was not
started. Until Actions runs again, push reviewed commits on the full local
suite, recorded as evidence (owner, DECISIONS 2026-09-23). Then re-trigger CI
and the Dependency audit for speechrelay-control `3989a3e` and `37d8d4e`,
dicon_serve `7869f1c`, and the workspace session commit.

## This session

- **#215 checkpoint 2** (speechrelay-control `3989a3e`): the dashboard reads
  `sync_progress`.
  - An absent value counts as unconfirmed. Only `complete` may say "No
    sessions stored yet."
  - The partial, retry and failure copy sits above the rows it keeps.
  - One Check again control keeps focus (`aria-disabled`) and announces its
    result.
  - An expired sign-in gets its own message.
  - `/api/sessions` has no consumer outside control.
  - Fixture screenshots: nine states at 375, 768 and 1440px, with keyboard
    checks.
- **#215 checkpoint 3** (speechrelay-control `37d8d4e`): the producer.
  - `src/lib/content-scan.ts` holds leases, fenced commits, pages, retries,
    probes and cleanup. `session-sync.ts` is bounded and uses the owner lock.
  - The request deletion retry is bounded, and `sync_progress` has the legacy
    mapping.
  - 22 acceptance tests; the #212 symptoms fail on the old code; mutations
    fail their tests.
  - Correctness and security review: all findings fixed, re-review accepts
    with notes.
  - Local suite: 51 files, 460 tests; clean receipt. #215 is in
    `status:review` until CI runs green.
- **#216** is unblocked (`status:ready`). **#224** is filed: the pre-existing
  roughly 394px-tall session rows at 375px.

## Next session

Recheck Actions (`gh run list -R adnan-azmat/speechrelay-control`, then read the
check-run annotations), #215's last comment and speechrelay-control history.
Keep storage off.

1. **Restore CI evidence, then close #215.**
   - If Actions runs again, re-run CI and the Dependency audit for the SHAs
     listed above.
   - If #215's are green, close it. Its residuals move to #216 (sweep lock)
     and #107 (live Azure).
   - If Actions is still blocked, say so and continue on local checks.
2. **#216: the retention producer on the shared module.** Reuse
   `content-scan.ts` with purpose `retention`, and `retryDeletionsBounded`
   with the cron's page split (160 scan, 40 deletion), within the 50 s deadline
   as the design specifies.
   - Owner-lock the sweep's unsynced intents: owner, then progress, stored row,
     intent. This closes #215's recorded no-resurrection residual.
   - Bound account finalization.
   - Port the #212 sweep symptoms (failed middle owner; deadline during
     listing) and show they fail on the old sweep.
   - Run the independent reviewer and security review. No migration.
3. **#224: compact session rows at narrow widths**, in `history-panel.tsx` and
   `dashboard.module.css`.
   - Use the SpeechRelay UI skill. Reuse
     `planning/2026-09-23/history-progress/build-history-fixture.cjs` and
     `history-browser.cjs` for 375/768/1440 and keyboard evidence.
   - Preserve #143's keyboard-scrollable region if a table remains, and the
     #215 Check again placement.

## Pending owner question

No owner input needed for the next session. The Actions question was answered
(push on full local checks while blocked; DECISIONS 2026-09-23). Fixing the
billing itself stays with the owner and is not a session task. Existing legal,
storage, live-account and exposure gates are unchanged, and any migration needs
its own ask.

The read-only [remaining UI/UX queue](planning/2026-09-23/cafe-final/UI-QUEUE.md)
is still current; add #224 to it when that queue is next revised.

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
