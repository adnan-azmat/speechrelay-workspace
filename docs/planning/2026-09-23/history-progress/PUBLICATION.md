# #215 checkpoints 2 and 3: session receipt (2026-09-23)

## Pushed

| Repository | SHA | What |
| --- | --- | --- |
| speechrelay-control | `3989a3e` | #215 checkpoint 2: consumers read `sync_progress`, with Check again |
| speechrelay-control | `37d8d4e` | #215 checkpoint 3: the continuation-safe history producer |
| dicon_serve | `7869f1c` | DECISIONS: push on full local checks while Actions is billing-blocked |
| workspace | session record commit | This record, the handoff, STANDING and LESSONS |

Both control commits deployed to Vercel production (`speechrelay-app`), status
success. `/api/health` then answered 200 with schema `level` 16/16, and
unauthenticated `/api/sessions` answered 401. No migration ran, and storage
stays off (`CONTENT_STORAGE_LIVE`, #107).

**GitHub Actions ran nothing.** Every job was refused for account billing (the
check-run annotation: "recent account payments have failed or your spending
limit needs to be increased"). The owner then allowed pushing on full local
checks until Actions runs again (DECISIONS 2026-09-23). CI and the Dependency
audit must be re-triggered for the SHAs above.

## Local verification

- **Checkpoint 2:** `cp2-*.log`. Format, lint, typecheck, test (50 files, 439
  tests), build, check-bundle and text hygiene all pass. Lint and typecheck
  were re-run after the last edit.
- **Checkpoint 3:** `cp3-*.log`. Format, lint, typecheck, test (51 files, 460
  tests), build, check-bundle and text hygiene all pass.
- **Clean-tree receipts:**
  - speechrelay-control at `37d8d4e`: all five required checks pass
    (`control-receipt-37d8d4e.log`).
  - dicon_serve at `7869f1c`: pass (`core-receipt.log`).
- **Rendered fixture of the real `HistoryPanel`:** `build-history-fixture.cjs`
  and `history-browser.cjs`, with results in `history-browser.json` and
  `history-*.png`. It covers nine states at 375, 768 and 1440px, plus keyboard
  checks of Check again. These are fixture screenshots, not live signed-in
  proof.
- **Falsification:**
  - `original-code.log`: the ported #212 symptom tests fail against the
    previous `session-sync.ts`.
  - `mutations.log`: each of five mutations fails exactly its tests.
- **Review:** independent correctness and security reviews. Every finding was
  fixed with regression tests. Re-review: accept with notes. The findings and
  residuals are in `215-outcome.md`, also posted on #215.

## Issues

- **#215:** `status:review`. It closes when CI is green on `37d8d4e`.
- **#216:** unblocked and set to `status:ready`.
- **#224:** filed for the pre-existing 375px session-row height (P3, ready).
