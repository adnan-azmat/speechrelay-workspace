# Key diagnostics and history continuation checkpoint — #221, #215

Session of 2026-09-23. Two control tasks from the handoff, diagnostic safety
first. One owner decision was asked and recorded: migration `0015` is
authorized and applied (core DECISIONS, "2026-09-23 — Migration 0015 is
authorized ahead of the #215 checkpoint").

## #221 — closed (control `b8bfaae`)

The playground token route's projection-failure log now records only the
failing step and a constant class from `classifyFailure`, with an HTTP status
only when it is an integer from 400 to 599. It reads no message, name, cause
text, entity or SQL parameter. HTTP, grant accounting and the once-only token
are unchanged. Four sentinel cases run through the actual handler: an
installed-SDK Azure Table 400, a plain object, a nested network cause and a
wrapped SQL error. Re-adding `describeError` fails all four. The independent
security review accepted it with notes, and both notes were applied. The
other callers were inspected; details are in [221-outcome.md](221-outcome.md).
Pushed; CI, the dependency audit and the Vercel production deployment all
succeeded. This is fixture evidence, not proof about live logs.

## #215 — checkpoint 1 landed (control `39bffce`); issue stays in progress

- **Schema:** migration `0015_true_scream` adds `content_scan_progress` and
  `content_scan_retry` exactly as the reviewed design, whose SHA-256 matches
  the issue snapshot. Replayed over a populated pre-`0015` database, it leaves
  existing rows unchanged.
- **Adapter:** the one-page adapter is `ContentBlobPageClient`. `readText` now
  downloads a bounded length pinned by If-Match.
- **Pins:** `@azure/storage-blob` and `@azure/identity` are exact-pinned.
- **Review:** the independent review accepted with notes. It found three
  fail-closed gaps: an empty marker read as the end of the listing, missing
  size or ETag headers, and non-canonical encoding. All three are fixed and
  tested. Details are in [215-checkpoint-1.md](215-checkpoint-1.md).
- **Production:** production was at 15 applied entries with no scan tables
  ([before](prod-level-before.json)). `0015` was applied from the reviewed
  checkpoint ([log](prod-migrate-0015.log)). Afterwards there were 16 entries,
  both tables, 13 named constraints and 4 indexes, with row counts unchanged
  ([after](prod-level-after.json)). Public `/api/health` read `ahead` 15/16
  with HTTP 200 before the push. The pulled production environment file was
  deleted after use, and no credential was printed.
- **Not yet built:** no scan producer, no `sync_progress`, no consumer and no
  UI. Storage stays off (#107, `CONTENT_STORAGE_LIVE`). #216 stays blocked on
  the shared scan-progress module.

## Verification

- **Control `b8bfaae`:** the clean receipt passes all five required checks.
  The full suite was 48 files / 408 tests before the review-note edit, and the
  changed files ran 20/20 after it.
- **#215 worktree:**
  - Before the review fixes: format, lint, typecheck, test (50 files / 427
    tests), build, bundle and hygiene all passed ([log](control-215-full-test.log)).
  - After the fixes: format, lint, typecheck, and 66/66 in the six affected
    files.
  - Control `39bffce`: the clean receipt passes all five required checks.
- **Control `efbf289`:** docs-only trap update. Its clean receipt passes all
  five required checks.
- **`39bffce` on GitHub:** CI, the dependency audit and the Vercel production
  deployment succeeded. After deployment, production `/api/health` read
  `level` 16/16 with HTTP 200.
- **Core `35bdc8f`:** DECISIONS entry. The core receipt passes both declared
  checks.

## Pushed revisions

| Repository | Revision |
| --- | --- |
| speechrelay-control | `b8bfaae` (#221), `39bffce` (#215 checkpoint), `efbf289` (traps) |
| dicon_serve | `35bdc8f` (decision record) |
| workspace | this record's commit |

No other repository moved. No cloud resource, storage/API activation, legal
change or live-account mutation occurred. The only production change was the
owner-authorized additive migration `0015`.
