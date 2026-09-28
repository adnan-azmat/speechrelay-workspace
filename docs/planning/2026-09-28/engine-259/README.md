# #259: the engine's per-step Python work and copies — 2026-09-28 (session 20)

Question: session 19's operator profile put about 28% of one session's CPU
outside PyTorch operators and 9% in `copy_`/`cat`. REVIEW-3 §4 proposed cutting
the engine's own work: a readiness precheck and mel cache in
`_prepare_asr_work`, bounded decoder history. Does that close the gap that
stops two sessions per VM (fleet slope 0.060 s/s with `cun`)?

**Answer: no.** The non-operator time is mostly per-call overhead *inside the
models*, not engine bookkeeping, and the cuts measured here give at most
2–3% of pipeline time. Two sessions per VM will not come from overhead cuts.

## Where the Python time is (Slurm 16237, cProfile, one session, 60 s, 16 cores)

`python-16237.json`, harness `profile_python.py`. Of 26.7 s engine time
(cProfile inflates Python-heavy code; the ranking is what counts):

- ASR encoder 15.9 s (24 Conformer layers × 178 steps), N3 8.0 s, decoder
  1.43 s, `_prepare_asr_work` 0.48 s in total (665 preprocessor calls).
  REVIEW-3's two candidates are therefore about 2% and 5% of the engine.
- Inside the models: 212,247 `nn.Module` calls; the int8 linear's Python
  dispatch check (`_must_dispatch_in_python`, 0.9 s cumulative over 34,354
  calls); 43,383 no-op eval dropouts; fp32 `conv1d` 2.35 s over 12,913 calls.

## Screen of per-call cuts (Slurm 16238, direct engine, two sessions in step, 60 s, ABBA)

`engine_ab.py`, `engine-ab-16238.jsonl`; engine s per stream s:

| arm | runs | mean | words |
|---|---|---|---|
| base (served) | 1.016, 1.111 | 1.064 | — |
| bit: int8 op called directly, eval dropout removed | 1.107, 1.045 | 1.076 | identical |
| pw: bit + the Conformer's kernel-1 convolutions as fp32 linear | 0.992, 0.965 | 0.979 | changed |

The bitwise cuts show no measurable gain (run-to-run spread of the base arm
was 9%), so they are not shipped.

## Pointwise-as-linear on the 24 held-out windows (Slurm 16239–16241)

Both arms in each job, order alternated by shard, three Xeon models;
`compare_pointwise.py` → `pointwise-summary.json` (the arm is in
`../n3-efficiency/run/asrpatch.py`).

| | encoder s/audio s | pipeline RTF | tcpWER | DER proxy | word delay p50/p95 |
|---|---|---|---|---|---|
| served | 0.2104 | 0.4017 | 31.19% | 20.69% | 2.89 / 4.78 s |
| pointwise | 0.2013 | 0.3926 | 30.43% | 20.69% | 2.87 / 4.66 s |

Encoder −4.1 to −4.7% and pipeline −1.7 to −2.9% in every job (Gold 6132,
6336Y, 6238R). Words differ in 23/24 windows (fp32 summation order feeds the
next layer's dynamic int8 scale); tcpWER −0.76 pp, paired window bootstrap
95% interval −1.71 to +0.21 pp: inside the 0.78 pp thread-count noise, not an
accuracy gain. Not shipped: it changes every window's words for 2–3%.

## The served stack on 8 cores (Slurm 16242–16245)

`compare_8core.py` → `eight-core-summary.json`. One session per job, whole
node reserved, the same harness as the 16-core control arm (16239–16241).

| | pipeline RTF | worst window lag p99 | tcpWER | DER proxy | word delay p50/p95 |
|---|---|---|---|---|---|
| 16 cores (6132, 6238R, 6336Y) | 0.4017 | 0.505 s | 31.19% | 20.69% | 2.89 / 4.78 s |
| 8 cores (6238R, 6336Y) | 0.4012 | 0.426 s | 30.41% | 20.69% | 2.88 / 4.79 s |

The second eight cores buy one session almost nothing on these Xeons. 8-core
tcpWER −0.78 pp, paired window bootstrap −1.68 to +0.12 pp: within the
thread-count noise. The eight-speaker 120 s clip on 8 cores of the slowest
node (Gold 6132): RTF 0.662, lag slope 0.0004 s/s, p99 0.54 s, 7 of 8
identities, 395 words (16 cores in session 19: 7 of 8).

## What is left for two sessions per VM

Layout, not overhead: two HEAT4 workers of 8 cores each per VM
(`workersPerVm=2`, `workerCores=8`, which the template already has for the
`dicon` rollback). The owner approved serving it if a fleet test passes every
REVIEW-3 gate (DECISIONS 2026-09-28, "N3 stays fp32; two 8-core HEAT4
workers…"). Intel evidence is not AMD evidence: the fleet test decides.
