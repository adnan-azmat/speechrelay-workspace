# #255: N3 int8 against fp32 under HEAT4

Session 19, 2026-09-27. Research only; nothing in serving changed.

## What ran

- Harness `n3int8.py`, derived from session 18's `heat4-int8-artifact/quality.py`:
  the served HEAT4 engine, the pre-quantized `heat4_int8` ASR, blank bias 0.5,
  `[70, 9]`, released N3 cadence 8:2. The only difference between arms is N3's
  precision. The int8 arm builds the pipeline through the serving code's own
  `quantize_diar` path (per-channel dynamic int8, 260 Linear layers) and hands
  it to `HeatStreamingEngine`, whose own config still says fp32, so the guard
  was lifted in the harness only.
- `run.sbatch` runs both arms one after the other in one job, so each pair
  shares a node. Slurm 15934–15941: 24 held-out windows in three shards and the
  eight-speaker 120 s clip, at 8 and at 16 physical cores. Clean core tree
  `55a7db1`. Intel Xeon Gold 6238R (node01, node02). Smoke: 15931.
- Output: `/home3/adnan/exp/n3-int8-20260927/`; `summarize.py` writes
  `summary.json`.

## Results (`summary.json`)

| | fp32 8c | int8 8c | fp32 16c | int8 16c |
|---|---|---|---|---|
| cpWER % | 29.84 | 30.80 | 30.54 | 30.92 |
| tcpWER % | 30.86 | 32.05 | 31.64 | 32.21 |
| DER proxy % | 21.58 | 22.09 | 21.58 | 22.09 |
| N3 step ms, p50 / p95 | 393 / 544 | 320 / 455 | 268 / 390 | 220 / 307 |
| N3 compute RTF | 0.615 | 0.503 | 0.438 | 0.356 |
| whole-pipeline RTF | 1.024 | 0.869 | 0.758 | 0.638 |
| word delay s, p50 / p95 | 4.43 / 14.94 | 3.36 / 9.44 | 3.15 / 7.93 | 3.03 / 5.04 |
| peak RSS GB | 2.92 | 2.72 | 3.02 | 2.85 |
| eight-speaker clip: identities | 7 of 8 | 7 of 8 | 7 of 8 | 7 of 8 |

- Paired bootstrap by meeting, int8 minus fp32, 95% interval: tcpWER
  −0.29 to +3.13 pp at 8 cores, −0.77 to +2.17 pp at 16 cores. Every point
  estimate is worse for int8; no interval excludes zero.
- int8 and fp32 produce the same hypotheses in 1 of 24 windows.
- **Thread count alone changes every window** (fp32 at 8 against 16 cores:
  0 of 24 identical; int8 the same) and moves fp32 tcpWER by 0.78 pp, the same
  size as int8's effect at 16 cores. fp32 at 8 cores matches session 18's
  15895–15897 in 24 of 24 windows, so the harness reproduces the served arm.
- N3 int8 is about 19% faster per diarizer step at both widths.

**Speed caveat.** The eight jobs ran together on two shared nodes (up to 40 of
56 cores busy on node01), so absolute RTF, lag and word delay are slower than
an idle host; session 18 measured RTF 0.761 at 8 cores alone against 1.024
here. The within-job step-time ratio is the usable speed evidence; none of this
is a capacity, latency or fleet figure.

## Recommendation

Keep N3 in fp32 (no serving change). int8 makes N3 about a fifth faster, but
the one-session-per-16-core-VM layout already keeps real time on the fleet
(#251), two sessions lagged to 21.5 s there, and a fifth of the diarizer does
not close that gap. Against that, int8 is worse on every accuracy point
estimate (tcpWER +0.6 to +1.2 pp, DER proxy +0.5 pp), even if within noise.
Revisit only if a denser layout is pursued, and measure it on the fleet's AMD
CPU then.
