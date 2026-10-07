# #337: lower ASR and N3 latency — 2026-10-07

Owner request: serve ASR `[70,1]` (160 ms) with N3 `3:1`, then compare
`6:2`/`[70,6]` and 80 ms on both, for accuracy and for real time on Azure.
Shipped: N3 `6:2` with ASR `[70,6]`, plus a narrower publication hold
(dicon_serve `7ea73c4`, image `6cf66b9c…`, deployment `sr337-hold`).

## Live, one 120 s two-speaker session (`run.sbatch <label>`, client on a compute node)

| image | partial lag p50 / p99 / max | trend | word published after its end p50 / p95 | files |
|---|---|---|---|---|
| `cuy`, `8:2`/`[70,9]`, fixed 2 s hold | 0.66 / 0.78 / 1.14 s | flat | 2.12 / 2.58 s | `lat-337-20973.log`, `session-cuy.json`, `word-lag-cuy.json` |
| `3:1`/`[70,1]` | 15.6 / 36.2 / 37.0 s | rising 0.35 s/s | not meaningful while behind | `lat-337-20978.log`, `session-new.json` |
| **`6:2`/`[70,6]`, replay-floor hold** | 0.73 / 1.06 / 1.83 s | flat | **0.93 / 1.43 s** | `lat-337-21056.log`, `session-hold.json`, `word-lag-hold.json` |

`lat-337-20977-401.log` is a first attempt refused 401: the test token had
expired, not a worker fault. `worker-logs/` and `worker-logs-hold/` are the
container logs (no per-model timing). One run, one clip, two speakers.

## Slurm study (`slurm/`, results in `slurm-results/`)

`lat_arms.py` runs the served HEAT4 engine and int8 ASR on the 24 held-out
60 s windows with a simulated real-time client; every arm in one job shares a
node and cores. `summarize.py <jobs>` and `compare_hold.py <jobs>` make the
tables. Jobs 20996–20998 (8 cores) and 20999 (16 cores, windows 0–7; the
other two 16-core shards were cancelled), 21022–21024 for the hold.

| 8 cores, 24 windows | tcpWER | DER proxy | compute s/s mean (max) | falls behind |
|---|---|---|---|---|
| `8:2`/`[70,9]` (served) | 30.41% | 20.69% | 0.45 (0.57) | 0/24 |
| `6:2`/`[70,6]` | 29.92% | 20.99% | 0.59 (0.76) | 0/24 |
| `3:1`/`[70,1]` | 33.46% | 22.00% | 1.40 (1.85) | 24/24 |
| `1:0`/`[70,0]`, 320 ms frames | 37.72% | 24.84% | 3.36 (4.29) | 24/24 |
| `1:0`/`[70,0]`, 80 ms frames | 37.54% | 24.84% | 3.40 (4.32) | 24/24 |

16 cores were barely faster than 8 (served 0.43, `3:1` 1.31, `1:0` 3.03).
The Slurm `3:1` arm (1.40 s/s) matched the live fleet (about 1.35).

**Why lower buffering alone did not help:** HEAT4 held every word until N3 was
`slot_preroll_frames` (25 frames, 2.0 s) past it, in case a row admitted later
replayed that preroll. The hold now reaches back only to the first speech on a
stream that has no row yet (`HeatStreamingEngine._replay_floor`):

| 24 windows, 8 cores | identical words, speakers, times | word delay p50 / p90 / p95 |
|---|---|---|
| `8:2`/`[70,9]`, fixed hold → new hold | 24/24 | 2.80 / 3.29 / 3.42 → 1.80 / 2.43 / 2.65 s |
| `6:2`/`[70,6]`, fixed hold → new hold | 24/24 | 2.86 / 3.29 / 3.45 → 1.67 / 2.27 / 2.55 s |

Not measured: sessions with three or four speakers on the new image, and a
long soak.
