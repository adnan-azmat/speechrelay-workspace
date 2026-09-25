# Handoff

Last updated: **2026-09-25** (thirteenth session: #217's allowlisted key-store
diagnostics and #218's read-only inventory adapter landed and are deployed; #99's
sweep read waits for the 03:00Z cron, which this session started before)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25 session 13 on #217, #218 and #99.
No fleet window, no live account action, no store write, no migration.

- **#217 step done (control `6a19a1f`):** both key-store backends throw only
  `KeyStoreError` (operation, class, status; no cause) through `guarded`. API
  issuance, revocation, playground account and account deletion log
  `classifyFailure` only. Revocation now answers 500 `projection_failed` when
  the store step fails. The issue is back to `status:blocked` on its other
  blockers.
- **#218 first step done (control `96396d5`):** `scanKeyInventory` in
  `src/lib/keystore/inventory.ts`. It is bounded, read-only and resumable, and
  classifies record shape only. Nothing calls it. Design notes are on #218.
  Back to `status:blocked`.
- Production: control deployed (Vercel Ready), `/api/health` 200, schema level
  16/16. CI run 36164798502 green with every step run.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records |
| dicon_serve | `9c0f22c` | DECISIONS (session 13 answers) |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `5bb56eb` | unchanged |
| speechrelay-control | `96396d5` | #217 `6a19a1f`, #218 `96396d5` |
| speechrelay-status | `904dfff` | unchanged |

CI is green on every HEAD above (dicon_serve `9c0f22c` is a DECISIONS-only
commit; read its run with the doctor's probe). Receipts: dicon_serve `9c0f22c`
`governance_tests: pass`, `text_hygiene: pass`. The speechrelay-control
receipt at `96396d5` stays `stale`: format, lint, typecheck and build pass;
test fails at the 5 s vitest default under load 17, as in session 12, and CI's
`pnpm test` on that SHA is green. www, docs, play and status are unchanged and
`ok`. The full control suite passed locally (54 files /
502 tests with `--testTimeout=60000` at load 17).

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) and the detached `SpeechRelay-lanes/issue-208-core` worktree were not
created by these sessions and were left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25).

## Next session

Runs unattended; nothing below needs the owner. Size: medium, so four tasks,
all on the key store and retention in `speechrelay-control`. **Start after
2026-09-26 03:00Z**, or task 1 cannot run; check `date -u` first.

1. **#99: the first sweep deletion and the erasure (after 2026-09-26
   03:00Z).** As the limited user (retention Off since 2026-09-25 08:10:55Z),
   list history: its sessions (`7aa0bad8…`, `c1ea8b7d…`, `713febe5…`, and
   `297549f7…` if listed) should be gone, and a GET of each should 404. Read
   the exempt user's whole-history erasure (`GET /api/account/content-erasure`,
   `pending` on 2026-09-25) for `complete`. Then set the limited user back to
   30 days. Blob removal follows its own 24 h grace; say which parts were
   observed. If the sweep deleted nothing, debug from the cron's logs before
   changing code.
2. **#218: the one authorized read-only scan of the production key Table**
   (DECISIONS 2026-09-25, thirteenth session). Run `scanKeyInventory` once
   from a throwaway script in the scratchpad with a `TableClient` built from
   control's `KEYSTORE_TABLE_ENDPOINT`, pulled with `vercel env pull` into a
   private scratch file, deleted after use, and never printed. **If the pull
   returns `[SENSITIVE]`, stop and ask the owner** before using any other
   credential; the grant names that one. Record aggregate counts only (by
   shape, revoked, expired, playground; pages; stop reason; coverage), never
   key ids or contents, and page with a small `pageSize` (e.g. 50) so
   continuation is really exercised. No second run.
3. **#218: attribute inventory entries, offline.** Join each entry's key id
   against `api_keys` and `playground_grants` to classify known, project-only
   orphan and unmanaged. Read-only, PGlite tests only, and never infer absence
   from partial coverage. Neither `project_id` nor a store row proves user
   ownership.
4. **#217 follow-up: the connection-string check's "SDK reason".**
   `assertTableConnectionString` (`src/lib/keystore/index.ts`) can quote pieces
   shorter than 8 characters of a malformed value. Replace the SDK text with a
   fixed reason and add a test that fails on the old code.

Then, if time remains: re-read #82, #81 and #248 for any change that makes
them ready (none on 2026-09-25, session 13).

## Pending owner questions

None open. **Reminder every session (owner, 2026-09-25): #93 is parked** until
the owner decides how to serve live traffic; carry a one-line reminder in the
closing questions (answered "Still parked" on 2026-09-25, session 13).
Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner. Nothing
  exposed.
- **#217/#218:** still blocked on a durable replacement-cleanup intent (schema,
  so a migration needing its own authorization) and a verifiable worker-wide
  quiescence protocol. The adapter and diagnostics are the only parts built.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#41 monitor** watches every window: opening is silent; scaling workers in
  before ingress mails "api down". Redeploy with the token in
  `~/.config/speechrelay/cf/workers` (`dicon_serve/deploy/monitor/README.md`).
  #248 holds the rest of SR-050 (metrics, logs, tracing), parked on cost.
- **Storage:** a deletion by the retention sweep is still unobserved (task 1).
  The limited test user's retention is still **Off**; its lifetime allowance
  read 2100 s.
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy (written in each repo's
  AGENTS.md or `docs/TRAPS.md`).
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
