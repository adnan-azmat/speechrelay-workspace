# #216 retention continuation and #224 session rows: session receipt (2026-09-23)

## Pushed

| Repository | SHA | What |
| --- | --- | --- |
| speechrelay-control | `ba783d1` | #216: the retention sweep resumes from stored progress within bounded work |
| speechrelay-control | `9d460a8` | #224: each stored session is one compact row |
| workspace | session record commit | This receipt, the handoff, STANDING, LESSONS and the UI queue |

Both control commits deployed to Vercel production (`speechrelay-app`) with
status success. `/api/health` then answered 200 with schema `level` 16/16. The
unauthenticated cron route answered 401 and `/api/sessions` answered 401. No
migration ran, storage stays off (`CONTENT_STORAGE_LIVE`, #107), and
`CRON_SECRET` is unset, so the new sweep has not run in production.

**GitHub Actions still ran nothing.** Re-running CI for control `37d8d4e`
(attempt 2) was refused with the billing annotation. Both commits were pushed on
the full local suite under the owner's 2026-09-23 rule. CI and the Dependency
audit must be re-triggered for them.

## Local verification

- **#216** (this directory):
  - `suite.txt` and `*.log`: format, lint, typecheck, test (52 files, 472
    tests), build, check-bundle and text hygiene all pass on the committed tree.
  - `old-code-ports*.txt`: both ported #212 symptoms fail on the old sweep. A
    failed middle owner was skipped on the next run, and manifests were read
    after the deadline.
  - `mutations.txt` and `mutate.py`: seven mutations each fail their test:
    - the stored-row recheck removed;
    - a commit after the deadline;
    - unshared page caps;
    - stale retention;
    - no deadline check after a listing (caught only after the test was aimed
      at the populated tier);
    - the attempt cap off;
    - finalization ignoring the deadline.
  - Independent correctness and security reviews found nothing blocking. Their
    should-fix items were resolved or recorded on #216.
- **#224** (`../session-rows/`):
  - Local suite: 52 files, 473 tests, and all other checks pass.
  - `session-rows-browser.cjs` renders the real `HistoryPanel` across nine
    history states plus a worst-case row at 375, 768 and 1440px.
  - Rows measure 284, 195 and 144px (previously about 394px at 375).
  - No horizontal overflow, even with a transcript open.
  - Tab order matches reading order, with a visible focus ring.
  - These are fixture screenshots, not live signed-in proof.
- **Control check receipt:** `../session-rows/control-receipt-9d460a8.log`.

## Not verified

- A deadline inside a SQL lock wait: PGlite has one connection, so it cannot
  be produced.
- Concurrent sweep workers on real Postgres.
- Any live Azure behaviour (#107).
- A screen-reader pass of the new session rows.
