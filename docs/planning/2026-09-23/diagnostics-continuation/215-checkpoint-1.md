## Checkpoint 1 landed: schema and one-page adapter (control `39bffce`)

This implements the design's schema and adapter sections (`docs/designs/history-continuation.md`, SHA-256 `6641b8dc…91ab`, which matches this issue's normative snapshot). **No caller uses them yet.** The scan producer, `sync_progress` and the consumers are still to do, so this issue stays in progress.

**Schema.** Migration `0015_true_scream` creates `content_scan_progress` and `content_scan_retry` exactly as the design's SQL:
- every CHECK, now named;
- both composite primary keys;
- the retry→progress foreign key with ON DELETE CASCADE;
- both indexes.

It changes no existing table or row. Owner-authorized (DECISIONS 2026-09-23), applied to production Neon **before** the push and verified directly:
- 16 applied entries;
- both tables, all 13 named constraints and 4 indexes present;
- existing row counts unchanged.

Public `/api/health` then read `ahead` 15/16 with HTTP 200. Storage is still off: `CONTENT_STORAGE_LIVE` and #107 are unchanged.

**Adapter** (`src/lib/content-blob.ts`). New `ContentBlobPageClient` interface, kept separate so the existing fakes are untouched until the producer adopts it. The whole-prefix methods are kept.
- `listSessionDirectoryPage` / `listBlobNamePage` make exactly one SDK page request (`byPage(...).next()`), with a maximum of 25 checked before any I/O. Direct blob items are ignored, but their page's marker is kept.
- Undecodable, empty or non-canonically encoded names become `invalid` entries, so `%61bc/` and `abc/` cannot both claim one session id.
- These are refused rather than reported as an end of listing:
  - a foreign, nested or oversized page;
  - an empty input marker (the SDK answers `""` with no request);
  - a marker that gets no page;
  - any result after the signal aborts.
- `readText(name, maxBytes, signal)` downloads exactly the measured length, pinned with If-Match to the measured ETag, so a rewritten blob answers 412. A size check without a length or ETag fails. A blob deleted between the size check and the download is reported missing.
- `deleteBlob(name, signal)`.
- The marker is never logged. Note for the producer: the storage SDK's own logging allow-list includes `marker`, so keep logging error names only.

**Pins.** `@azure/storage-blob` 12.33.0 and `@azure/identity` 4.13.2 are now exact. Only specifier lines changed; `pnpm install --frozen-lockfile` accepts it.

**Tests** (deterministic fast tier):
- `tests/content-blob.test.ts` (17): the installed storage SDK over a scripted transport. Asserts the marker, maxresults, delimiter, `If-Match`, `x-ms-range` and request counts.
- `tests/content-scan-schema.test.ts` (10): replays 0015 over a populated pre-0015 PGlite database. Stored sessions, an owner tombstone and the legacy sweep cursor are byte-identical afterwards. Every bad row is refused by its named constraint, and the cascade removes only retry metadata.

Mutating the post-call abort check, If-Match or the oversized-page refusal fails exactly its test.

**Review.** Independent correctness and security review: **accept with notes**. Applied:
- F1: an empty marker, or no page for a marker, read as EOF;
- F2: a missing length or ETag;
- F3: non-canonical encoding;
- the test gaps.

Informational: the SDK's logging allow-list includes `marker` (noted above).

**Checks.**
- Before the review fixes: format, lint, typecheck, full suite 50 files / 427 tests, build, bundle and hygiene all passed.
- After the fixes: format, lint, typecheck, and 66/66 in the six affected files.
- Clean-checkout receipt at `39bffce`: all five required checks pass; pushed with CI, Dependency audit and Vercel production deployment all successful.

This is fixture evidence only. It proves nothing about live Azure marker stability, lifetime or cancellation (#107).

## Next safe action (checkpoint 2)

1. **Consumers first.** `dashboard/types.ts`, the data loader, the request parser (`src/app/dashboard/requests.ts`) and `history-panel.tsx` accept both the old payload and `sync_progress`; an absent value is treated as unconfirmed. Include the UI copy and three-width/keyboard evidence from this issue. Then do the external consumer inventory.
2. **Then the producer.** Scan-progress module, claims/leases, fenced commits, retries and the owner-row lock, following the design's "Scheduling" and "Directory decisions" sections, plus the acceptance tests 1–9. Adopt `ContentBlobPageClient` in session-sync; the test fakes gain the page methods then.

No further migration is needed for history or retention.
