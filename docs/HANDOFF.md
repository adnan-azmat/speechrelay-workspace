# Handoff

Last updated: **2026-09-27** (UTC; eighteenth session, 03:56Z to about
05:40Z: #251 finished and rolled out, #217's cutover recorded).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 18 on #251 (closed), #217, #218, #252. The fleet is
closed (window 04:39:57Z–04:54:27Z, 14.5 min, about $0.17, probe closed:
pass). Production control `/api/health` 200, level 17/17.

- **HEAT4 + N3 is on the fleet (#251, closed).** Image `cuk`
  (`sha256:1f9987f8…`, core `5a78f51`), bundle
  `dicon-serve/2026-09-27-heat4-amd64` (pre-quantized `heat4_int8/`, N3 as
  `sortformer.nemo`, `se_dicon_int8/` kept for rollback), deployment
  `sr251-heat4-cuk`: one 16-core worker per VM, ingress upstream port 8000
  only; pinned as the template default (core `e17d355`). The server refuses a
  HEAT4 layout admitting two sessions per VM (core `3e6d1fb`). Rollback:
  `OPERATING_WINDOW.md`.
- **Measured.** Pre-quantized artifact on the 24 held-out windows (Slurm
  15895–15897, clean `3e6d1fb`): cpWER 29.838%, tcpWER 30.862%, the same
  words, speakers and timings as load-time int8 in 24/24 windows; ASR load
  4.9 s. Fleet: eight-speaker 120 s clip through `api.speechrelay.online`, lag
  p50 0.86 s / p99 1.19 s / max 1.83 s, flat, seven of eight voices; live
  playground 125.3 s, `end_of_stream`, an `unknown` final shown as "Unknown
  speaker" (`docs/planning/2026-09-27/heat4-int8-artifact/`, `rollout-251/`).
  Not a capacity figure.
- **Play (`eae942d`, live):** the owner-approved consent sentence ("up to
  eight speakers per session, four at a time"), `unknown` words kept in the
  view and exports, copy correct for limits 1–8. **Turn fragmentation is still
  live:** overlapping speakers produce one-word turns (#252).
- **#217:** the nine stale projections revoked through the fence and the
  second scan complete (94 records, no live orphan, missing 0, drift 0); the
  cutover is recorded; both one-time grants are spent. #217 and #218 stay
  open for untested acceptance items listed in their session 18 comments.
- **www and docs still say two speakers** and promise a four-speaker upgrade
  (#253).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, evidence |
| dicon_serve | `55a7db1` | #251 `cf34064`, `3e6d1fb`, `5a78f51`, `e17d355`, `91b061b`; DECISIONS `3e23d32`, `55a7db1` |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `eae942d` | #251 consent line, unknown speaker, copy 1–8 |
| speechrelay-control | `05c3f1e` | unchanged (live scripts ran from it, uncommitted) |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core 834 passed / 16 skipped, 62 deploy-asset
checks; play 294 vitest, build, bundle 188.8/200 kB, 60 Chromium e2e. Core's
receipt records governance `unknown` from the doctor's 10 s cap (the files
pass directly, 17 tests); play's receipt is ok. CI green on core `91b061b`
and play `eae942d`.

## Next session

Size: big, five tasks: the three HEAT4 playground follow-ups, then the two
experiments the owner added (DECISIONS "2026-09-27 — Two experiments next…").
Submit the Slurm jobs for 4 and 5 early (commit first) and do 1–3 while they
run. Read DECISIONS "2026-09-27 — Overlapping speech shows as side-by-side
lanes…" and REVIEW-2 finding 5 first.

1. **#253: www and docs say eight speakers, four at a time.** Ordinary copy
   under DECISIONS `3073ad9`; update each repository's availability test with
   a positive index; no figures; legal pages untouched; screenshots at
   375/768/1440.
2. **#252: side-by-side lanes for overlapping speech (owner, 2026-09-27).**
   Pure-module grouping in play's `transcript.ts` with the saved trace
   `docs/planning/2026-09-27/heat4-demo/ui-events.json` as the regression
   fixture; lanes stack on narrow screens; exports complete and in a defined
   order; "Unknown speaker" keeps its turn. SpeechRelay UI skill, screenshots
   and a keyboard pass. A live check needs a fleet window (standing).
3. **#254: re-express the four-slot docs guard** in core for HEAT4's eight
   identities and update core `AGENTS.md`'s serving-defaults invariant; a test
   that fails against today's guard.
4. **#255: N3 int8 vs fp32 under HEAT4** on Slurm with session 18's harness
   (`docs/planning/2026-09-27/heat4-int8-artifact/quality.py`, 24 held-out
   windows; fp32 arm = 15895–15897): diarizer time, RTF on 8 and 16 cores,
   cpWER/tcpWER, DER, identities on the eight-speaker clip, word delay. The
   fp32 guard is lifted only in research code. Recommendation to the owner;
   no serving change.
5. **#256: HEAT4 + N3 on one GPU** (Slurm GPU partition, research code; the
   service stays CPU-only): concurrent real-time sessions per GPU with flat
   lag, transcript agreement with CPU int8, then Azure GPU list prices and
   read-only quota → cost per session against ~$0.63/h per CPU session. No GPU
   VM, quota request or spend without a new approval.

**Safe alternate:** #217's untested acceptance items (COMMIT-fault proxy,
activation failure, no-secret assertions), offline in control.

## Pending owner questions

- **Reminder every session (owner, 2026-09-25): #93 is parked** until the
  owner decides how to serve live traffic.
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217/#218:** the fence is relied on; never promote a control deployment
  older than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No further scan
  or store write is authorized.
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
