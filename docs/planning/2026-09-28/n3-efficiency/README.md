# CPU efficiency: N3 attention, FIFO, ASR, concurrency — 2026-09-28

Owner request: reduce N3's CPU use without hurting accuracy or latency, then
look for similar savings in the rest of the pipeline. Advisory by Codex
gpt-6-astra (`REPORT.md` for N3, `REPORT-2.md` for the rest); experiments run
by the orchestrator on Slurm (Intel Xeon cluster nodes, never Azure). This is
the experiment record as of its writing; the change later shipped (core
`6c63d5d`, #258) and was measured on the fleet (`../fleet-258/`), and Astra's
review corrected some claims below (`review-3/REVIEW-3.md`). `summarize.py` writes
`summary.json` from `/home3/adnan/exp/{n3,asr}-efficiency-20260928/`.

## What was tested

- `run/n3patch.py`: N3's attention computed another way. Served N3 is RoPE +
  full attention with a key-padding mask only; the served path builds a
  FlexAttention block mask and runs **eager** `flex_attention` on the CPU.
  Arms: `sdpa` (PyTorch SDPA with a boolean key mask built once per forward),
  `math` (softmax(QKᵀ/√d, masked)·V written out), `sdpa-compile`.
- FIFO 192 and update period 200 on top of `sdpa` (served: FIFO 264, update 222).
- `run/asrpatch.py`: ASR encoder arms `poscache` (reuse each layer's
  positional projection for the same positional input; exact) and `rel-sdpa`
  (NeMo's own `use_pytorch_sdpa` for the 24 relative-position layers).
- `run/quality.py` / `run/rest_quality.py`: 24 held-out windows, all arms of a
  comparison in one job (same node, same cores), 20 s warm-up per arm.
- `run/n3conc.py`: 1–4 concurrent sessions of the eight-speaker 120 s clip in
  one engine, whole node reserved (the method of job 15958).

## Results

**N3 attention, 24 windows, 16 cores** (jobs 16072/16075/16078, Xeon 6238R):

| | N3 s per audio s | pipeline RTF | tcpWER | DER proxy | word delay p50 / p95 | words vs today |
|---|---|---|---|---|---|---|
| today (eager flex) | 0.475 | 0.826 | 31.64% | 21.58% | 3.24 / 8.09 s | — |
| **sdpa** | **0.194 (−59%)** | 0.530 | 31.64% | 21.58% | 2.96 / 5.10 s | 24/24 identical (max prob. diff 1.6e-4) |
| **math** | **0.193 (−59%)** | 0.503 | 31.64% | 21.58% | 2.95 / 5.04 s | 24/24 identical (probabilities identical to six decimals as saved) |

At 8 cores (16073/16076/16079): N3 0.567 → 0.256 (sdpa) / 0.218 (math), pipeline
RTF 0.933 → 0.615 / 0.504, identical words. Smoke 16071: `sdpa-compile` was
slower than plain SDPA (0.199 vs 0.150).

Eight-speaker clip (16081): 7 of 8 identities and 423 words both ways; N3
0.443 → 0.178; lag p99 0.72 → 0.47 s.

**Concurrency, whole node** (16082, Xeon 6336Y, 16 cores; 16083, Xeon 6132, 8 cores):

| | today | sdpa |
|---|---|---|
| 16 cores, 1 session | 0.59 s/s, p99 0.47 s | 0.40, p99 0.31 s |
| **16 cores, 2 sessions** | 0.99, falls behind (slope 0.024, 3.1 s) | **0.72, flat (slope 0.0008, p99 0.59 s)** |
| 16 cores, 3 sessions | collapses (48 s) | falls behind (14 s) |
| 8 cores, 1 session | 0.99, falls behind (slope 0.033) | **0.71, flat (p99 0.57 s)** |
| 8 cores, 2 sessions | collapses | falls behind (36 s) |

Word counts per session are identical between today and sdpa at every count
(equal counts, not a transcript comparison). "s/s" is engine seconds per
second of stream, all sessions together (not per summed audio second), with
simulated real-time arrivals.

**FIFO on sdpa, 16 cores** (16074/16077/16080; shards on 6132 and 6238R nodes,
pairs in-job): FIFO 192 cuts N3 a further 8% (0.185 → 0.171); tcpWER 31.64 →
31.19%, DER 21.58 → 20.69% (better, within noise), words differ in 19/24
windows. Update period 200 alone: 31.31%, 21.39%. A served-default change.

**ASR, 16 cores on sdpa N3** (16085–16087; the three jobs shared one Xeon
6230R node, so absolute times are contended: N3, unchanged across arms,
ranged 0.19–0.32): `poscache` gives identical words in 24/24 windows and about
5% less encoder time (ratio to N3 in the same process 1.46 → 1.39; smoke
16084: 0.298 → 0.282). `rel-sdpa` changes words in all 24 windows (tcpWER
31.64 → 31.09%, within noise) and showed ~2% in the uncontended smoke. Neither
is an N3-sized win.

## What it means

The served N3 spends most of its CPU time in eager FlexAttention's mask and
dispatch, not in the model's arithmetic. Computing the same attention with
SDPA or plain matrix products removes about 59% of N3's time with the same
words, and makes **two HEAT4 sessions keep real time on 16 Intel cores**
where today only one does, or one session on 8 cores.

Not yet shown: the fleet's AMD CPU (Azure F16als_v6), sessions longer than
120 s (Astra's gate asks ≥10 min), staggered starts and different audio per
session, and the service scheduler around the engine. The one-session-per-VM
layout is an owner decision; this changes no served default by itself.

## Recommendation

1. Put the `math` (or `sdpa`) attention into the serving N3 path with a test
   that pins bit-identical (or 1e-4) probabilities against eager FlexAttention
   on recorded inputs. It keeps every served default.
2. Measure it on the fleet: one window, one session and then two sessions on
   one F16als_v6, ≥10 minutes, then ask the owner about two sessions per VM.
3. Keep FIFO 192 and ASR `poscache` as follow-ups: small, and FIFO changes a
   default.
