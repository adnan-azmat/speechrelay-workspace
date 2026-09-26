# Handoff

Last updated: **2026-09-26** (fifteenth session, 04:23Z to about 06:00Z:
#218's reverse check and an attribution fix landed; #217's fence and
quiescence proposals were posted; the owner authorized migration `0016`;
#99's sweep read was carried at the owner's request)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-26 session 15 on #218, #217 and #99.
No fleet window, no store write, no migration applied.

- **#218 (control `b016526`, `e223fd7`):** `checkDatabaseKeys` reports live
  database keys with no stored credential and `api_keys` revocations the store
  missed. It claims either only from a complete scan it runs itself, after
  reading the database. Separately, `attributeInventory` had labelled every
  playground key `known_api`, because a playground key has an `api_keys` row
  too (trap in control `docs/TRAPS.md`, `8788bad`). Neither has a caller, and
  neither has run against production data.
- **#217 proposals:** the `key_projections` fence (states, `createOnce`,
  revoke-only repair, deletion finalization) with migration SQL, and an
  operator-assisted quiescence protocol. Both are on #217 (comments
  5843275885, 5843293971) and in workspace
  `docs/planning/2026-09-26/cleanup-intent-217/`. The SQL replayed cleanly
  offline on a populated level-16 PGlite database. **The owner authorized
  applying `0016`** (DECISIONS `facfb89`). It is not applied yet. #217 is
  `status:ready`.
- **Found for the quiescence protocol:** `DATABASE_URL` and `KEYSTORE_*` are
  scoped to Production, Preview and Development on `speechrelay-app`. Old
  deployment URLs redirect to Vercel's sign-in. The worker's key CLI
  (`cli.py` → `issue`) does a Replace upsert. The worker's decoder raises on a
  revocation-only row, which refuses the token, but as an error.
- **#99 baseline (04:51Z):** the staged sessions are still 404 at 30-day
  retention, and the exempt erasure is `pending`
  (`docs/planning/2026-09-26/sweep-99/baseline-0926.log`). The owner said not
  to wait 22 hours for the 2026-09-27 03:00Z run, so reading it carries over.
- Production: control deployed, `/api/health` 200 at level 16/16. CI green
  on speechrelay-control: 36218639284 (`b016526`), 36225511488 (`8788bad`).
  CI green on dicon_serve: 36225481770 (`facfb89`).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, #217 proposals |
| dicon_serve | `facfb89` | DECISIONS: 0016 authorized, #93 parked |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `5bb56eb` | unchanged |
| speechrelay-control | `8788bad` | #218 `e223fd7`, `b016526`; TRAPS `8788bad` |
| speechrelay-status | `904dfff` | unchanged |

Local control suite: 57 files / 517 tests (`--testTimeout=60000`), plus
format, lint, typecheck, build and hygiene. Receipt for speechrelay-control:
`8788bad`, all 5 required checks pass.
Receipt for dicon_serve: `facfb89`, `governance_tests: pass`,
`text_hygiene: pass`. www, docs, play and status are
unchanged and `ok`.

The local dicon_serve branch `research/heat4-serving-20260924` (in another
worktree) and the detached `SpeechRelay-lanes/issue-208-core` worktree were
not created by these sessions and were left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25).

## Next session

Size: big, so four tasks. The first is time-gated. The other three build
#217's fence in `speechrelay-control`, in order; read the #217 proposal
comments first.

1. **#99: the sweep read, if the session starts before a 03:00Z run.** Wait
   in the background until about 03:08Z, run `vercel logs --environment
   production --since <03:00Z> --json` in `speechrelay-control` and record the
   `retention_sweep.done` counts. Then `live.mjs login --as exempt` and
   `--as limited`, and `docs/planning/2026-09-26/sweep-99/sweep.mjs read` for
   the erasure status (`complete` expected). If the session starts after
   03:00Z has passed that day, read only the erasure status and carry the log
   read. **Do not wait more than about an hour for it** (owner, 2026-09-26). If
   the erasure is still `pending` with `deletionsAttempted` 0, debug from the
   code before changing anything.
2. **#217: apply migration `0016` (authorized), then commit it.** Add
   `key_projections` to `src/db/schema.ts`, generate with drizzle-kit, and
   append the reviewed backfill. Diff the result against
   `cleanup-intent-217/0016_key_projections.sql`; a difference in substance
   is reviewed again first. Recheck `drizzle/meta/_journal.json`: 16 entries,
   so this is `0016`. Apply with `drizzle-kit migrate` from the production env
   pulled to a private scratch file, deleted afterwards. Verify the table, the
   backfill count equal to `api_keys`, and `/api/health` 200 `ahead`. Only
   then push the schema commit.
3. **#217: the store primitives, offline.** `createOnce` on `TableKeyStore`
   (`createEntity`, where 409 means no write) and on `FileKeyStore` (create
   only if absent; a revoke of an absent key keeps a revocation-only entry),
   through `guarded`. Tests over the installed SDK's offline transport, each
   failing against a mutation. No live store write: that needs its own grant.
4. **#217: the writers on the fence.** The playground token route (the
   `prepared` row in the first transaction; `createOnce`; the second
   transaction sets `active` only where the row is still `prepared`), member
   revocation, account deletion and finalization, and the bounded revoke-only
   repair pass in the cron. `checkDatabaseKeys` then reads `key_projections`.
   Fault tests from the proposal. Run the security reviewer. The fence is not
   relied on until the quiescence cutover is recorded. If time runs short,
   land task 3 complete and carry this task.

Named for dicon_serve, later: issuing on the Table backend inserts rather
than replaces, and a revocation-only row reads as "no key" (then re-vendor
into control).

## Pending owner questions

None open. **Reminder every session (owner, 2026-09-25): #93 is parked** until
the owner decides how to serve live traffic; carry a one-line reminder in the
closing questions (answered "Still parked" on 2026-09-26, session 15). Ask
for #217's cutover authorization (quiescence step 3a: narrow the Vercel
variable scopes and delete preview deployments) only once the fence code is
deployed. Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner. Nothing
  exposed.
- **#217/#218:** the deletion race stays open until the fence code is deployed
  and the cutover is recorded. Built so far: diagnostics, inventory,
  attribution, the reverse check.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#41 monitor** watches every window: opening one is silent; scaling workers
  in before ingress mails "api down". Redeploy with the token in
  `~/.config/speechrelay/cf/workers` (`dicon_serve/deploy/monitor/README.md`).
  #248 holds the rest of SR-050, parked on cost.
- **Storage:** the limited test user is on 30 days and has no stored sessions.
  The exempt user's whole-history erasure is `pending` (task 1).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy (see each repository's
  AGENTS.md or `docs/TRAPS.md`).
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
