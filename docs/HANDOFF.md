# Handoff

Last updated: **2026-09-27** (UTC; seventeenth session, 2026-09-26 16:44Z to
2026-09-27 about 03:15Z: #217 cutover steps 3a and 4; HEAT4 + N3 integrated,
made the default and demoed live; #99's erasure verified complete).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 17 on #217, #218, #99, #249, #251. The fleet is
closed (demo window 22:59:51Z–03:02:34Z, 4.05 h, about $2.75, probe closed:
pass). Production control `/api/health` 200, level 17/17.

- **HEAT4 + N3 is the served default in code, not yet in the fleet (#251).**
  Core `24fe04c`: the HEAT4 engine (in-process N3 fp32, four recognition rows,
  eight identities, least-recent routing, committed words only, overflow
  reported as `unknown`), and server defaults `DICON_ASR_ENGINE=heat4`,
  `DICON_HEAT4_PRECISION=int8`, `DICON_MAX_SESSIONS=1`, four rows;
  `DICON_HEAT4_ARTIFACT` is required. Core `929bb2c`: the playground contract
  grants `speakers_8`. Control `05c3f1e` (`PLAYGROUND_SPEAKERS`, default 8,
  re-vendored keystore) and play `37bc687` (labels 0–7, default 8, copy from
  the limit) are **deployed**. The fleet's pinned image and deploy template
  still run the old engine, which **refuses every `speakers_8` grant**: no
  fleet window may open before #251's rollout.
- **Measured.** Slurm (Intel 6238R, one session): HEAT4 int8 kept real time
  on 16 cores, fp32 did not; held-out 24 windows int8 30.86% / fp32 31.11%
  tcpWER (ordinary DiCoN 31.23%, historical). Four-arm gate: N3 + [70,9]
  28.67% vs SF + [70,13] 29.11% tcpWER, intervals too wide to call.
  Fleet (worker 26, F16als_v6): one 8-speaker session lag p50 0.49 s, max
  1.43 s, 7 of 8 speakers; two concurrent sessions lag to 21.5 s; live
  playground 125 s, seven speakers, no errors
  (`docs/planning/2026-09-27/heat4-demo/`, `heat4-integration/`).
- **Astra re-review (`heat4-integration/REVIEW-2.md`): changes requested
  before the rollout.** P1 an image-only rollout fails at start and the
  two-container template can admit two sessions per VM; P1 play drops
  `unknown` words from the view and exports; P2 the demo's loopback forwarder
  collapses failed-auth throttling (gone with the VM); P2 the consent line and
  www/docs still say two speakers, and the play policy test is too weak; P2
  turn fragmentation; P3 one-speaker copy, stale prose in
  `docs/research/HEAT4_INTEGRATION.md` and play `AGENTS.md`.
- **#217:** step 3a done (variables Production only, previews deleted), step
  4 done (core `64ef09e`, control `f30c159`), the first scan found a resume
  defect (control `3a628b9`) and nine stale projections; step 5 incomplete,
  cutover not recorded (`docs/planning/2026-09-26/cutover-217/`).
- **#99:** the 2026-09-27 03:00Z sweep scanned 52 owners, 11 deletions, 0
  failed, 0 errors; the exempt user's erasure reads `complete`
  (`docs/planning/2026-09-26/sweep-99/sweep-0927.log`, `read-0927.log`).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, evidence |
| dicon_serve | `3073ad9` | `64ef09e`; #249 `2b88060` (parallel); HEAT4 `24fe04c`, `929bb2c`; DECISIONS `9ebdea7`, `42b742d`, `75b63b6`, `3073ad9` |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `231890f` | eight-speaker playground `37bc687`; e2e fix |
| speechrelay-control | `05c3f1e` | `f30c159`, `3a628b9`, `d8a153a`, `05c3f1e` |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core 830 passed / 14 skipped (the Azure SDK
tests need `PYTHONPATH=<scratch azsdk>` locally; CI installs it), control 58
files / 538 tests, play 288 tests plus build and bundle budget. Receipts are
written at session close.

The review worktrees `SpeechRelay-lanes/heat4-{core,play,control}` hold only
integrated work; remove them (`git worktree remove`, after deleting their
`node_modules` symlinks). Builds here need `next build --webpack`. Live checks:
the workspace `live-checks` skill; run every live check yourself.

## Next session

Size: big, so three tasks. #251 comes first because the deployed front ends
now depend on it. Read #251's session 17 comment and `REVIEW-2.md` first.

1. **#251 part 1, code (no fleet).** (a) Build the pre-quantized HEAT4 int8
   artifact on Slurm from the fp32 export
   (`/home3/adnan/exp/DiCoN_refine20260925/artifacts/heat4/`), with a manifest
   of file hashes like `se_dicon_int8/`; re-score it on the 24 held-out
   windows against load-time int8 (30.86%); load it without a `.nemo` restore
   (DECISIONS `75b63b6`). (b) REVIEW-2 fixes: enforce one HEAT4 session per VM
   at host level; render `unknown` words in play's view and exports (not as an
   eighth speaker); singular copy for one speaker; a positive-index copy test;
   stale prose. Each fix with a test that fails first. (c) **The consent line
   (owner-approved, DECISIONS `3073ad9`):** in play, change only "This playground
   handles two speakers per session." to "This playground handles up to eight
   speakers per session, four at a time."; keep the rest of the paragraph
   word for word, and assert the new sentence with a positive index before
   Start.
2. **#251 part 2, the atomic rollout.** One change to the deploy template:
   one 16-core container on port 8000, the ingress upstream on 8000 only, the
   HEAT4 artifact in the model bundle, the engine variables, 24 GiB, and a
   `/tmp` sized for the artifact (none needed if 1a removes the restore).
   Diff the template against the last deployment and run `what-if` first;
   CI-publish the image (`workflow_dispatch`, `publish=true`); worker-tier
   deploy with ingress 0 (standing); then one window: an 8-speaker backend
   session and a live playground session as the exempt user. Capacity back to
   0, hours on #251.
3. **#217/#218: the second scan and the nine revocations (authorized,
   DECISIONS `9ebdea7`),** then record the cutover and close both if their
   acceptance holds (details in #217's session 17 comment; production control
   is past `3a628b9`). **Safe alternate** if task 2 stalls: www and docs copy
   to the eight-speaker playground, with their availability tests.

## Pending owner questions

- **Reminder every session (owner, 2026-09-25): #93 is parked** until the
  owner decides how to serve live traffic.
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **No fleet window before #251's rollout:** the deployed playground asks for
  eight speakers and the fleet image refuses the grant.
- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217/#218:** the fence is deployed; the older production deployments
  keep the old `put` writer behind Vercel SSO; the deletion race stays
  formally open until the cutover is recorded.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session.
- **#41 monitor** watches every window; scaling workers in before ingress
  mails "api down". #248 holds the rest of SR-050, parked on cost.
- **Always-on hosting** is planning only
  (`docs/planning/2026-09-27/n3-249/HOSTING_OPTIONS.md`).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
