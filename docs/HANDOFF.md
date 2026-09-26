# Handoff

Last updated: **2026-09-27** (scoped #249: N3/800 ms defaults reviewed and
merged in core `2b88060`, live UI/backend checked, test fleet closed).
The previous workspace-wide cycle was session 16 on 2026-09-26; its other
tasks below remain outside this scoped change.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

- **#249 complete:** [PR #250](https://github.com/adnan-azmat/speechrelay/pull/250)
  merged as core `2b88060`. Released N3 at 800 ms and existing ASR at 800 ms;
  weights/decoder/quantization/pins preserved. Separate self-review authorized
  by owner; 801 fast tests, clean Slurm parity/smoke and live production-runtime
  UI/backend checks passed. [Evidence and hosting options](planning/2026-09-27/n3-249/README.md).
- **Fleet remains closed:** both tiers zero after a 21.37-minute test window;
  conservative compute estimate below $0.45. Desired fleet image/model bundle
  still precedes #249; source merge is not an enduring N3 rollout.
- **Always-on hosting is planning only:** owner asked for options. Benchmark
  smaller regular CPU workers first. Cross-VM quota-key admission (#246 residual),
  session-aware scale-in and worker repair need work before autoscaling. No
  recurring spend approved here.

Previous workspace-wide session: comments dated 2026-09-26 session 16 on #217, #218, #99 and
#93. No fleet window. One playground token issued live as the exempt test
user; its key stayed active (no store revocation, no other store write).

- **#217 fence, live.** `0016_key_projections` was applied to production
  Neon (17 applied, 88 rows backfilled, `/api/health` 200 `ahead`, then
  `level` 17/17). The table is in control `b0cc699`, `createOnce` in
  `c2fd826`, the writers in `108c99f`: playground and API issuance are
  `prepared` → `createOnce` → `active` in a second transaction that checks
  the deletion marker; member revocation and account deletion go through
  `revoke_pending` with a fixed stamp; deletion keeps `revoked` rows with the
  owner link cleared; the retention cron runs a bounded revoke-only repair
  pass (adopt, abandon after 15 min, retry) and logs its counts in
  `retention_sweep.done`. `checkDatabaseKeys` reads `key_projections`.
- **Fence deployment D:** `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`),
  Ready 2026-09-26 09:25:53Z. The live token at 09:35Z was 201 with its
  projection `playground`/`active`; 89 projection rows, no `api_keys` row
  without one. **Never roll control production back before D** (control
  `docs/TRAPS.md`, `b7e2d96`).
- **The fence is not relied on yet**: the quiescence cutover
  (`docs/planning/2026-09-26/cleanup-intent-217/quiescence.md`) is not
  recorded. Its step 2 drain has passed.
- **Found, not changed (#217 comment):** a deletion whose store revocation
  fails returns before recording content intents, so it finishes only after
  the member asks again; a failed API issuance now leaves an `api_keys` row
  that shows revoked once revoked (API issuance is refused, #190). The
  activation's marker and `prepared` checks each cover the other, so neither
  alone is caught by a mutation.
- **#99:** at 08:42Z the exempt user's whole-history erasure was still
  `pending`, as expected before the 2026-09-27 03:00Z run; the four staged
  sessions answer 404 at 30-day retention
  (`docs/planning/2026-09-26/sweep-99/read-0926-s16.log`).
- Production: control `/api/health` 200 level 17/17. CI green on
  speechrelay-control: 36231064104 (`b0cc699`), 36232702966 (`108c99f`, every
  step run). dicon_serve `6c746da` is DECISIONS only.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records |
| dicon_serve | `6c746da` | DECISIONS: cutover step 3a and one scan authorized |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `5bb56eb` | unchanged |
| speechrelay-control | `b7e2d96` | #217 `b0cc699`, `c2fd826`, `108c99f`; TRAPS `b7e2d96` |
| speechrelay-status | `904dfff` | unchanged |

Local control suite: 58 files / 528 tests (`--testTimeout=60000`), plus
format, lint, typecheck and build. Receipt for dicon_serve: `6c746da`,
`governance_tests: pass`, `text_hygiene: pass`. Receipt for
speechrelay-control at `b7e2d96` records `test` failing: twice at load 16–19
one unrelated test, "shares one page allowance between discovery and
deletion", passed vitest's 5 s default by 57 ms (527 of 528 passed); CI
36233306397 on `b7e2d96` is green, and the same suite passed locally with
`--testTimeout=60000`. Rewrite the receipt on a quieter node. www, docs, play
and status are unchanged and `ok`.

The local dicon_serve branch `research/heat4-serving-20260924` (in another
worktree) and the detached `SpeechRelay-lanes/issue-208-core` worktree were
not created by these sessions and were left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25).

## Next session

Size: medium, so four tasks. The first is time-gated; the other three finish
#217's cutover in order. Read #217's session 16 comment and `quiescence.md`
first.

1. **#99: the sweep read, if the session starts before a 03:00Z run.** Wait
   in the background until about 03:08Z, run `vercel logs --environment
   production --since <03:00Z> --json` in `speechrelay-control` and record the
   `retention_sweep.done` counts (now including `keysAdopted`,
   `keysAbandoned`, `keysRevoked`, `keyRevokesFailed`). Then `live.mjs login
   --as exempt` and `--as limited`, and
   `docs/planning/2026-09-26/sweep-99/sweep.mjs read` for the erasure status
   (`complete` expected). If the session starts after 03:00Z has passed that
   day, read only the erasure status and carry the log read. **Do not wait
   more than about an hour for it** (owner, 2026-09-26). If the erasure is
   still `pending` after the 2026-09-27 run, debug from the code before
   changing anything.
2. **#217 cutover step 4, in dicon_serve: close the worker's Table writer.**
   In `dicon_serve/service/keystore.py`, the Table backend's `_put` for
   issuing inserts (`create_entity`, failing on an existing row) instead of
   `upsert_entity(..., mode="replace")`; the file backend keeps its
   behaviour. `_decode` of a revocation-only row (no `key_id`, `salt`,
   `digest`) reads as no usable key instead of raising, on both the verify
   and the consumption paths. Tests over the Table SDK's offline transport,
   each failing against a mutation. Re-vendor into control with
   `scripts/revendor-keystore.sh` in the same change and update dicon_serve's
   pinned body hash; control's interop test must pass. No worker deployment.
3. **#217 cutover step 3a (authorized, DECISIONS `6c746da`).** On
   `speechrelay-app`, scope `DATABASE_URL` and every `KEYSTORE_*` variable to
   Production only (a sensitive value cannot be read back: change only the
   target scopes, and check `vercel env ls` after), then delete the preview
   deployments that carry them. Record which were deleted, then show that an
   old deployment URL no longer reaches the production database or key table.
   Production must stay healthy: `/api/health` 200 before and after.
4. **#217 cutover step 5 and 6; #218's live check (authorized).** Run one
   bounded read-only scan with `checkDatabaseKeys` and the inventory, with
   bounds below the row count so the resume path runs (LESSONS: the #218 scan
   used 100 on 79 rows). Revoke any finding (a `revoked` projection the store
   still accepts, or an unexpired, unrevoked `project_orphan`/`unmanaged`
   credential) through the fence's revoke path only. Then record D, the drain
   time, step 3a's evidence, the dicon_serve commit and the scan counts in
   `dicon_serve/docs/DECISIONS.md` and on #217; close #217 and #218 if their
   acceptance holds. If time runs short, land task 2 and carry 3–4.

## Pending owner questions

None open. **Reminder every session (owner, 2026-09-25): #93 is parked** until
the owner decides how to serve live traffic; carry a one-line reminder in the
closing questions (answered "Still parked" on 2026-09-26, session 16).
Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner. Nothing
  exposed.
- **#217/#218:** the fence is deployed; the deletion race stays formally open
  until the cutover is recorded (old `put` writers: preview and older
  deployments, and the worker's operator key command).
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
