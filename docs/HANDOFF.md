# Handoff

Last updated: **2026-09-26** (UTC; seventeenth session, 16:44Z to about 23:00Z:
#217 cutover steps 3a and 4 done, the one scan ran and found a resume
defect, now fixed; a second scan and the N3 rollout path authorized). A
scoped session merged #249 in parallel (core `2b88060`).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 17 on #217, #218, #99, #249; #251 filed. A demo
fleet window opened 22:59:51Z (see Live holds). Production control `dpl_BzBFiVWpqGasgb3i2rPrchbH2oiY`
(`d8a153a`), `/api/health` 200 level 17/17.

- **#217 cutover.** Step 1 D = `dpl_3HhindANFQeUCRv3sYwobXkPBsQd`
  (`108c99f`, Ready 2026-09-26 09:25:53Z); step 2 drain passed. **Step 3a
  done** (17:04–17:05Z): `DATABASE_URL` and the three `KEYSTORE_*` variables
  are Production only; the only two preview deployments were deleted and now
  answer 404 (`docs/planning/2026-09-26/cutover-217/step3a.log`). The 114
  older production deployments keep the old `put` writer behind Vercel SSO;
  never roll back before D. **Step 4 done:** the worker's Table issue inserts
  and a revocation-only row reads as no key (dicon_serve `64ef09e`,
  re-vendored in control `f30c159`). **Step 5 incomplete:** the scan at
  17:07:35Z (`scan.mts`, `scan.log`) gave `checkDatabaseKeys` coverage
  complete, drift 0, inFlight 0, missing 9; the inventory read 40 rows
  (all expired, all known playground) and then refused Azure's opaque
  continuation marker. Fixed in control `3a628b9`, offline only. **Step 6
  not recorded**; no store write was made.
- **The nine missing keys** (`missing-9.log`): `active` playground
  projections issued 2026-08-31 16:13Z–18:03Z, grants `released`, no store
  row, so they cannot authenticate. The owner authorized revoking them through
  the fence.
- **Found, not changed (#217, session 16):** a deletion whose store
  revocation fails returns before recording content intents; the activation's
  marker and `prepared` checks each cover the other in tests.
- **#249 merged by a parallel session:** N3 + 800 ms defaults in core
  `2b88060` (PR #250), temporary live check in workspace
  `docs/planning/2026-09-27/n3-249/`, fleet returned to 0 (0.36 h). The
  fleet's pinned image still serves Sortformer v2.1. **#251** holds the
  rollout: N3 int8 against fp32 first, then the owner picks precision.
- **#99:** at 16:55Z the exempt user's erasure was still `pending` (expected
  before the 2026-09-27 03:00Z run); staged sessions 404
  (`docs/planning/2026-09-26/sweep-99/read-0926-s17.log`).
- CI: dicon_serve 36257667158 (`64ef09e`) green, and the SDK tests ran
  there. Control CI failed twice on a history test's 5 s timeout (4.84 s on
  green runs, 5.08 s today) and passed on `d8a153a` (36259134207, every step)
  after that test got a 60 s budget.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, cutover evidence |
| dicon_serve | `42b742d` | #217 `64ef09e`; #249 merge `2b88060` (parallel session); DECISIONS `9ebdea7`, `42b742d` |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `5bb56eb` | unchanged |
| speechrelay-control | `d8a153a` | re-vendor `f30c159`, #218 `3a628b9`, test budget `d8a153a` |
| speechrelay-status | `904dfff` | unchanged |

Receipts on the clean checkouts: dicon_serve `42b742d` `governance_tests`
pass, `text_hygiene` pass; speechrelay-control `d8a153a` all 5 checks pass.
www, docs, play and status are unchanged and `ok`. Local control suite 58 files / 529 tests with
`--testTimeout=60000`, plus format, lint, typecheck, build; core fast tier 798
passed / 16 skipped.

Builds here need `next build --webpack`. A `.ts` script run with `tsx` inside
control is CommonJS and rejects top-level `await`; name it `.mts`. Live
checks: the workspace `live-checks` skill. **Run every live check yourself;
never ask the owner to click through one** (owner, 2026-09-25).

## Next session

Size: big (a Slurm measurement, a live scan and possibly a fleet rollout), so
four tasks with a safe alternate. Read #217's session 17 comment, #251, and
`docs/planning/2026-09-26/cutover-217/` first.

1. **#99: the sweep read, if the session starts before a 03:00Z run.** Wait
   in the background until about 03:08Z, run `vercel logs --environment
   production --since <03:00Z> --json` in `speechrelay-control` and record the
   `retention_sweep.done` counts (including `keysAdopted`, `keysAbandoned`,
   `keysRevoked`, `keyRevokesFailed`). Then `live.mjs login --as exempt` and
   `--as limited`, and `docs/planning/2026-09-26/sweep-99/sweep.mjs read` for
   the erasure status (`complete` expected after the 2026-09-27 run). If
   03:00Z has passed that day, read only the erasure status and the log since
   the last run. **Do not wait more than about an hour** (owner, 2026-09-26).
   If the erasure is still `pending` after 2026-09-27 03:00Z, debug from the
   code before changing anything.
2. **#217/#218: the second scan, the nine revocations, the cutover record
   (authorized, DECISIONS `9ebdea7`).** Production must run control ≥
   `3a628b9`. Run `docs/planning/2026-09-26/cutover-217/scan.mts` once more
   (pull the production env to a mode-600 scratch file, delete it after),
   with the inventory bound below the row count; log the continuation's
   decoded shape (marker lengths only) so the resume is visible. Revoke
   findings through the fence only. Then revoke the nine stale keys
   (`missing-9.log`) with `requestRevocation` + `completeRevocations` for
   exactly those ids, and re-run `checkDatabaseKeys` within the same scan
   script's single run if possible (a separate run is a third scan, not
   authorized). Record D, the drain, step 3a's evidence, dicon_serve
   `64ef09e` and the counts in `dicon_serve/docs/DECISIONS.md` and on #217;
   close #217 and #218 if their acceptance holds.
3. **Read `docs/planning/2026-09-27/astra-review/REPORT.md` first** (an
   independent Codex review the owner asked for). Its blocking findings: play
   drops N3 speaker labels 4–7 without an error (`transcript.ts:152`,
   `playground.tsx:993`; the worker can select slot 7 for a two-speaker
   session), and nobody has measured N3 + `[70,9]` against the old SF +
   `[70,13]`; its four-arm Slurm ablation (A–D, same audio and artifact) is
   the quality gate before any rollout. HEAT4 scores 32.54% tcpWER against
   31.23% for ordinary DiCoN on the same windows (not "better than
   baseline"), and the HEAT timing runs used the old int8 ASR, not HEAT4.
   The file store still lets an issuance collide with a fence (report §8).
   **#251 on the cluster (Slurm only, never Azure; DECISIONS `42b742d`).**
   (a) N3 fp32 against our PyTorch per-channel int8 (`quantize_diar`), then
   the ONNX streaming-step int8 build against its own fp32 step after
   checking its hash, licence and cache semantics: diarizer time per chunk,
   RTF, peak RSS, DER and cpWER. (b) HEAT4 (DiCoN_NTU job 14673; prototype
   dicon_serve `research/heat4-serving-20260924`) with N3 fp32: does one
   session of up to 8 speakers, at most 4 overlapping, keep real time with
   the HEAT4 ASR in fp32, and if not, in int8? Commit before submitting;
   post the numbers on #251 with a recommendation and **ask the owner for
   the precision as soon as they are in**.
4. **#251: the N3 rollout, once the owner has picked the precision.**
   CI-publish the image and the model bundle (N3 checkpoint pinned), deploy
   the worker tier (ingress 0, standing; diff the template against the last
   deployment first), then one window: a ≥120 s multi-session check with
   flat lag and one playground session as the exempt user. Capacity back to
   0, hours and cost on #251; no published figure. **Safe alternate if the
   owner has not answered:** fix #217's deletion path so a failed store
   revocation still records the content intents (control), with a fault
   test that fails against today's code.

## Pending owner questions

None open; all four this session were answered (DECISIONS `9ebdea7`).
**Reminder every session (owner, 2026-09-25): #93 is parked** until the owner
decides how to serve live traffic; carry a one-line reminder in the closing
questions. #251's precision choice is asked when task 3's numbers are in.
Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **Demo window (owner, 2026-09-26 22:59Z):** the fleet is up with N3 fp32
  staged on worker instance 26 (not the VMSS model), closing at 03:02Z by
  the session's safety timer. If this session ended first, check
  `fleet.sh status` and close it, reporting the hours
  (`docs/planning/2026-09-27/n3-demo/`).
- **#93:** `status:blocked`, engineering go, parked by the owner. Nothing
  exposed beyond the demo window.
- **#217/#218:** the fence is deployed and every known `put` writer is
  closed except the older production deployments behind Vercel SSO; the
  deletion race stays formally open until the cutover is recorded (task 2).
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#41 monitor** watches every window: opening one is silent; scaling workers
  in before ingress mails "api down". Redeploy with the token in
  `~/.config/speechrelay/cf/workers` (`dicon_serve/deploy/monitor/README.md`).
  #248 holds the rest of SR-050, parked on cost.
- **Always-on hosting** is planning only
  (`docs/planning/2026-09-27/n3-249/HOSTING_OPTIONS.md`); no recurring spend
  is approved.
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
