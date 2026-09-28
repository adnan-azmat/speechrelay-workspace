# #259: scheduler and decoder A/B, and where the time goes — 2026-09-28

Acting on Codex's review (`../n3-efficiency/review-3/REVIEW-3.md`), core
`28da53e` added the label loop's CPU exit and the scheduler's early
full-cohort collection (with the review's correctness fixes).

- **Quality** (Slurm 16220–16222, 24 held-out windows, 16 cores): the same
  words, speakers and word times as the served `6c63d5d` in 24/24 windows.
- **A/B through the real in-process Scheduler** (`sched_ab.py`, from the
  review's probe; Slurm 16223, whole Xeon Gold 6132 node, two sessions, 120 s,
  fresh process per run, order old/new/new/old; `ab-16223.json`). `old` = the
  collector always waits 8 ms and NeMo's original label loop.

| sessions' timing | engine s per stream s, old | new | decoder s, old | new |
|---|---|---|---|---|
| in step | 1.27 / 1.17 | 1.19 / 1.17 | 10.9 / 9.3 | 7.9 / 7.4 |
| 160 ms apart | 1.31 / 1.26 | 1.26 / 1.29 | 10.0 / 9.5 | 7.5 / 7.5 |

  Decoder about −23%; engine −1 to −4%, within run-to-run noise (the first
  run was slowest in both pairs). This CPU is above real time for two
  sessions in every arm, so it says nothing about capacity.
- **Profile** (Slurm 16224, one session, 60 s, 16 cores; `profile-16224.json`):
  of 34.0 s self CPU, about 9.7 s is outside any PyTorch operator (Python and
  engine bookkeeping), int8 linear 3.8 s, fp32 matmul 5.5 s (`addmm`, `mm`,
  `bmm`), convolution 3.3 s, `copy_` + `cat` 3.1 s over about 150,000 calls,
  the positional cache's equality checks 0.24 s. Profiled times rank
  operators; they are not acceptance numbers.

The fleet result is in `../fleet-259/`: two sessions through the service
still rise, more slowly. The next gains are the engine's Python work and
tensor copies per step, not model arithmetic.
