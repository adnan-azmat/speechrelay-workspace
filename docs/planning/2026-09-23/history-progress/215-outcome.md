## Checkpoints 2 and 3 landed: consumers (control `3989a3e`) and producer (control `37d8d4e`)

Both commits are pushed and deployed (Vercel production: success). Production `/api/health` answers 200 with the schema `level` at 16/16. Storage is still off: `CONTENT_STORAGE_LIVE` and #107 are unchanged, and no migration was needed.

**GitHub Actions did not run for either commit.** Every job was refused before it started with: "recent account payments have failed or your spending limit needs to be increased". This is an account billing block, not a test failure. CI is therefore **not** evidence for these SHAs. The full local checks below are the only record until the owner restores Actions and the runs are re-triggered.

### Checkpoint 2: consumers (`3989a3e`)

- **Dashboard.** `dashboard/types.ts`, `requests.ts`, `data.ts` and `history-panel.tsx` accept both the legacy payload and `sync_progress`.
  - `sync_progress` is parsed exactly. An absent or malformed value counts as unconfirmed, never as complete.
  - Only a `complete` progress may show "No sessions stored yet."
  - The partial, retry and failure text is exactly the issue's copy, placed above the rows. Rows stay on screen when a request fails.
- **Check again.**
  - It follows its explanation.
  - While its single request runs it is `aria-disabled` (not `disabled`), so keyboard focus stays on it.
  - It announces through the existing status region and never polls.
  - It is also blocked while an older page is loading, so a stale page cannot be appended.
- **Expired sign-in.** A 401 gets its own message and a sign-in link.
- **Unchanged.** The storage-off notice and #206/#207 are untouched.
- **Consumer inventory.** `/api/sessions` is consumed only in speechrelay-control, by `requests.ts` (`loadHistory`). A search of dicon_serve, www, play, docs and status found no code consumer; the only other mention is a line in DECISIONS.
- **Rendered evidence** (fixture: the real `HistoryPanel` bundled with a scripted `fetch`; no account, database or storage).
  - States: loading, partial with rows, partial empty, retry, complete empty, legacy-only empty, failure, expired sign-in, storage off.
  - Each state captured at 375, 768 and 1440 px (45 screenshots), all inspected. No horizontal overflow.
  - Keyboard:
    - Check again is reached by Tab before the table and has a 3 px solid focus ring.
    - Enter shows "Checking…" with `aria-disabled=true` and keeps focus.
    - Pressing Enter and Space again while it runs sends no second request (1 request in total).
    - Afterwards focus stays on the button and the status reads "Session history checked." (or "Could not check session history.").
  - One defect was found and fixed: the button sat flush against the table.
  - The 375 px session rows are about 394 px tall. This is pre-existing and measured identically on the unchanged baseline; it is filed separately.
  - Record: `docs/planning/2026-09-23/history-progress/` in the workspace (`history-browser.cjs`, `history-browser.json`, screenshots).

### Checkpoint 3: the producer (`37d8d4e`)

- **`src/lib/content-scan.ts` (shared module).**
  - Storage identity: SHA-256 of account, container, prefix and `directory-v1`. No credentials go into it.
  - A 60-second lease with no extension, taken by an atomic conditional update.
  - `fenced()` commits hold the progress row and check the lease against database time, with `lock_timeout` 2 s and `statement_timeout` 5 s.
  - Stored pages are re-derived through `directoryEntry` and fail closed with a scan restart.
  - Page save, index advance, promotion or end of listing (60 s cooldown), `restart_required` after a marker error, retry scheduling (missing 60 s; malformed, oversized and owner_mismatch 1 h; transient doubling to 1 h; no attempt limit), and bounded cleanup (100 rows, 1 s timeout).
- **`session-sync.ts` (history).**
  - Eligible keys come from grants within 90 days and member projects via SQL, excluding erased owners. Progress rows are never an authorization source.
  - Each claim picks the least recently served due key.
  - Per request: 12 claims, 9 scan pages, 3 deletion pages, 25 attempts, 25 inserts, 10 s, a 6 s reserve before each directory and 5 s for its reads.
  - Due retries go first (up to 5), then at most one new page per turn.
  - Every decision locks the owner row, then the progress row. It re-derives authorization, rechecks both tombstones and the current retention (expired content becomes a deletion intent, not history), and inserts with `ON CONFLICT DO NOTHING`.
  - Known and tombstoned sessions are settled with SQL only, with no Blob read. Content seen under a deleted row or an intent reopens that intent. A stored ID under another owner becomes an `owner_mismatch` retry.
  - A deferred directory is cleared only after an exact-prefix probe finds nothing.
  - The result follows the design's completion predicate, with reason precedence retry, then busy, then budget, and a wait hint of 1–3600 s.
- **Deletion and callers.**
  - `retryContentDeletions` (history, single delete, erasure) is bounded to 20 intents, 25 deletes and 3 pages, one flat page per tier, manifests first.
  - Intents are taken least recently attempted first.
  - An intent completes only when every tier lists empty at or after `settle_after`.
  - `deleteSession` takes the owner lock. Account finalization deletes its owners' progress after the owner rows.
  - `GET /api/sessions` relays client disconnects and adds `sync_progress`; legacy `sync` maps partial to `"failed"`.
- **Acceptance 1–9.** `tests/history-continuation.test.ts` (22 tests) runs the real functions on PGlite with the shared `tests/helpers/blob-store.ts`, which has Azure's listing shape. This is fixture evidence only.
  1. 501st directory behind 500 known ones, with no reads of the known ones. Thirty unknown: partial at 25, then complete.
  2. Every entry kind at the attempt cap, with the stored index stopping before undecided work. Twenty-five invalid directories do not starve a valid 26th.
  3. An empty page with a marker is not treated as the end. The wrap finds content that sorts both before and after the old position.
  4. A failed decision leaves the index in place and later inserts exactly once. An exhausted page is promoted without re-listing. An expired or stolen lease cannot commit.
     - Crash before page save, during promotion, and after the end of the listing: covered by the stored-marker restart state (test 5), the exhausted-page test and the wrap test. These were traced by hand, not injected separately.
  5. Busy lease; a failing owner does not stop the others; a marker error restarts only its scan and keeps retries; a vanished deferred directory is probed and cleared, and history completes.
  6. Membership removal, owner erasure and session intent created mid-read: nothing inserted. No resurrection after deletion and wrap. Retries of stored or deleted sessions are not downloaded. A late upload reopens its intent. An ID under another owner is an error.
  7. Abort mid-read and a spent budget keep safe progress, start nothing afterwards, and log no path or key. A corrupt stored page restarts the scan.
  8. Without the scan tables, history fails closed. Cleanup keeps tombstones. The migration replay was checkpoint 1 (`content-scan-schema.test.ts`, still green).
  9. Legacy `sync` is "failed" for partial; `sync_progress` is carried; SQL pagination is independent. An empty scope is complete. A failure after an insert reports its count. Unconfigured storage reports unconfigured.
- **Falsification.**
  - The ported #212 symptoms (criteria 1 and 2) all fail against the previous `session-sync.ts`.
  - Mutations each fail exactly their tests: membership recheck removed; completion ignoring retries; every page treated as the end of the listing; a retry refreshing its last-seen generation; retries skipping the no-read shortcut.
  - Record: `original-code.log` and `mutations.log`.
- **Review.** Independent correctness and security reviews (repository definitions): the first pass found one blocking and several should-fix items.
  - **Blocking:** a deferred directory that later vanished was never probed, so history stayed partial forever.
  - **Should-fix:**
    - retries downloaded stored or deleted sessions;
    - a deleted known row did not reopen its intent;
    - an owner-conflicting ID was skipped silently;
    - account deletion's lock order was inverted;
    - stored page and retry rows were not re-validated;
    - cleanup had no bound;
    - the owner lock lacked the 90-day cutoff.
  - All were fixed with regression tests. Re-review verdict: **accept with notes**.
- **Checks on the clean committed tree:** format, lint, typecheck, test (51 files, 460 tests), build, check-bundle, text-hygiene. Checkpoint 2 alone: 50 files, 439 tests.

### Residuals and remaining gates

- **CI unverified (billing).** Re-run the `CI` and `Dependency audit` workflows for `3989a3e` and `37d8d4e` once Actions is restored.
- **Statement timeouts.** `claimScan`, `nextDueKey`, the no-read lookups and `progressResult` run without a `statement_timeout`. Each is short and scoped, and fenced commits are bounded.
- **Not live evidence.** Nothing here proves live Azure marker stability, lifetime, cancellation latency, or throughput and freshness. That is #107. The 60 s cooldown and all budgets are chosen bounds, not measurements.
- **Direct API calls reach Azure.** `GET /api/sessions` does not check `CONTENT_STORAGE_LIVE`, as before this change. A direct API call in production therefore runs the scan against the configured container and writes progress rows. The dashboard does not call it while storage is off.
- **Not yet serialized with the retention sweep.** It still records deletions for unsynced sessions without the owner lock, so no-resurrection against the sweep is complete only once #216 lands.

**Next safe action:** #216 (retention producer on the same module) is unblocked. Close #215 once CI has run green on `37d8d4e`.
