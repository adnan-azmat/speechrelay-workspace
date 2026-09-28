# Handoff

Last updated: **2026-09-28** (UTC; nineteenth session: #253, #252 and #254
done and closed; #255 and #256 measured on the cluster; follow-up the next
day: N3 CPU efficiency; #258 shipped and measured on the fleet).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 19 on #252, #253, #254, #256 (closed), #255
(`status:review`), #71, #257 (new). No fleet window was opened this session.

- **HEAT4 + N3 on the fleet is unchanged** since session 18 (image `cuk`,
  deployment `sr251-heat4-cuk`, one 16-core worker per VM, capacity 0).
- **Overlapping speech shows as side-by-side lanes (#252, play `6ed35e8`,
  live).** Turns carry their `audio_end_s`; turns within 1.3 s form a stretch,
  and a stretch in which a speaker comes back is shown as one lane per speaker
  (stacked on narrow screens); a turn of 15+ words stays its own. On the two
  saved HEAT4 sessions: demo 130 turns (58 one-word) → 8 blocks with no
  one-word turn outside lanes; rollout 97 → 12 with one. Copy and download head
  such a stretch and list each lane. **Not yet seen in a live session.**
- **www and docs say eight speakers, four at a time** (#253), no paid upgrade,
  and the planned API price covers every speaker count up to eight (owner).
  The docs protocol pages still describe the `dicon` engine (#257).
- **Core guard re-expressed (#254, `87ded7f`):** a claim of five to eight
  speakers must sit in a section naming HEAT4 or N3; more than eight is refused
  everywhere.
- **#255 measured** (workspace `docs/planning/2026-09-27/n3-int8/`): N3 int8
  is about 19% faster per step and worse on every accuracy estimate (tcpWER
  +0.6 to +1.2 pp, DER proxy +0.5 pp; intervals include zero). Thread count
  alone changes every window (0.78 pp). N3 stays fp32 pending the owner.
- **#256 measured** (workspace `docs/planning/2026-09-27/gpu-heat4/`): one A40
  carried 1–4 sessions flat, 8 while streaming (41 s shared end-of-stream
  step), and 16 failed; bf16 changes words. The same method on 16 CPU cores:
  1 session flat, 2 fall behind, 4 collapse. Compute per audio second per
  session is 0.17 s on the GPU and 0.59 s on the CPU. Azure GPU quota is 0;
  the regional vCPU quota (20) fits one 16-core worker. **Owner: stay on CPU;
  GPU decided later.** Closed.

- **The optimised CPU pipeline is on the fleet (#258 closed, #259 open).**
  Image `cun` (`sha256:25cec937…`, core `28da53e`, pinned `817a123`):
  N3 dense CPU attention (−59% N3, probabilities identical to six decimals),
  HEAT4 ASR cached positions, logits argmax and the label loop's CPU exit,
  the scheduler's early full-cohort collection, HEAT4 N3 FIFO 192 / update
  200 (owner). Codex review applied (`docs/planning/2026-09-28/n3-efficiency/
  review-3/REVIEW-3.md`): empty-row guard, narrower gates, corrected claims.
  On the fleet (AMD EPYC 9V74) one session is flat through the service (p99
  2.65 s); **two sessions still rise** (0.060 s/s with `cun`, 0.093 with
  `cum`; 14 threads worse). About 28% of CPU is Python/engine bookkeeping and
  9% tensor copies (profile 16224). Windows today: 73.7 min (~$0.84) and
  41.7 min (~$0.47), both closed. Served layout: one session per VM.
  Receipts: `docs/planning/2026-09-28/` (`n3-efficiency/`, `fleet-258/`,
  `scheduler-259/`, `fleet-259/`), core AZURE_VALIDATION §35–36.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, #255/#256 receipts, #252/#253 evidence |
| dicon_serve | `817a123` | #254 `87ded7f`; traps `09eb39d`; DECISIONS `9fe4932`; #258 `6c63d5d`, `952b860`; #259 `28da53e`, `817a123` |
| speechrelay-www | `bf8541a` | #253 `e96e125`, API price line `bf8541a` |
| speechrelay-docs | `2f74f03` | #253 `5dabc14`, API price line `2f74f03` |
| speechrelay-play | `6ed35e8` | #252 lanes |
| speechrelay-control | `05c3f1e` | unchanged |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core 841 passed / 16 skipped; play 301 vitest,
build, bundle 189.3/200 kB, 62 Chromium e2e; www 249 and docs 190 vitest with
format, lint, typecheck and build; check receipts pass in all four moved
repositories. CI green on every HEAD in the table (doctor probe at close).

## Next session

Size: big, four tasks: the service overhead that stops two sessions per VM
first, then the key store's fence and recovery code and one docs follow-up.
No owner input needed to start them.

1. **#259: cut the engine's per-step Python work and tensor copies so two
   sessions hold through the service.** The profile (workspace
   `docs/planning/2026-09-28/scheduler-259/profile-16224.json`) puts about 28%
   of CPU outside PyTorch operators and 9% in `copy_`/`cat`. Candidates, from
   REVIEW-3 §4: a readiness precheck and bounded mel-window cache in
   `_prepare_asr_work`, bounded decoder history (no cumulative deepcopy and
   detokenization), fewer packs and copies per step. Measure each with
   `sched_ab.py` (real scheduler, ABBA, same words), then re-test two sessions
   through the service in a fleet window. One session per VM stays served
   until two hold; changing it is the owner's decision.
2. **#217: the five untested acceptance items** listed in its session 18
   comment (COMMIT-ack ambiguity through a driver proxy, activation failure and
   response loss on the token route, idempotency note, no-secret assertions on
   every failure boundary, deletion whose store revocation fails). Offline in
   `speechrelay-control`; each test run against the old code first.
3. **#218: the three untested items** (fairness under repeated revocation
   failure, replay after a crash between store revoke and state save, no-secret
   assertion over the repair pass's logs). Same files as #217, so do it second.
4. **#257: docs protocol pages for HEAT4.** Speaker scopes and counts per engine
   from core `docs/API.md` and the vendored contract (`speakers_8`, 1–8 under
   HEAT4, what `auto` means); fix `docs/API.md` first if it is stale. Update
   `tests/protocol-parity.test.ts`. Screenshots at 375/768/1440.

**Safe alternate:** open a short fleet window and watch one eight-speaker
playground session to see #252's lanes live (standing fleet permission; about
$0.17 per 15 minutes; `live-checks` skill).

## Pending owner questions

- **#255, N3 int8:** the owner asked for the trade-offs before choosing; they
  were given at session 19's close. Recommended: keep fp32 and close #255.
  Until answered, N3 stays fp32 and #255 stays `status:review`.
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
