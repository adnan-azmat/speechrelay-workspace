# #261 rerun: two concurrent 3600 s HEAT4 sessions on 2×8 (session 22)

2026-09-28 17:03:24–18:03:31Z, image `cuq`, one `F16als_v6` with two 8-core
workers (worker 0 on CPUs 0–7, worker 1 on 8–15). Clip `mix_2spk_3600s.wav`,
eight speakers requested, exempt token, one session per worker.

What changed from the first run (`../../2026-09-28/soak-261/`):

- The client ran on a Slurm compute node (`soak.sbatch`, job 16408 on
  node01), not the shared login node.
- The client records each session's id (core `2336ad6`), and the worker logs
  map it to a worker (`worker-logs/sessions-and-ships.log`).
- `host_sampler.py` ran on the worker VM every 5 s (`start_sampler.sh`,
  fetched with `fetch_samples.sh` into `samples.txt`). It recorded each
  worker's own partial latency and batch time, the busy, interrupt and steal
  share of each worker's CPUs, and CPU used outside the two workers.
- No run-command touched the VM during the soak except one deliberate peek at
  17:38:44–17:39:37Z (`peek.txt`); the samples around it show no change.

## Results (`soak-3600s-2sessions.log`, `analysis.txt`, `words_per_5min.txt`)

| session | worker | lag p50 / p99 / max | slope after 30 s | first / final minute median | stalls over 5 s |
| --- | --- | --- | --- | --- | --- |
| 0 | `dicon-serve-0` | 0.69 / 2.01 / 3.33 s | +0.00002 s/s | 0.66 / 0.72 s | none |
| 1 | `dicon-serve-1` | 0.69 / 0.85 / 1.84 s | +0.00002 s/s | 0.66 / 0.72 s | none |

Both completed with `end_of_stream`, no errors or gaps, and both pass every
gate: slope ≤ 0.001 s/s, final minute ≤ first minute + 0.25 s, and #245's
second-speaker rule in every 5-minute bucket. (That script's top-level
`pass: false` is its four-session bar from #53.) Container memory was not
sampled in this run.

## The stalls

**The first run's 17–29 s stalls did not recur.** Its onsets were about 60 s
apart, not on the 5-minute ship cadence, and only the client's host differs
between the runs. The login-node client is the likely cause, but that is not
proven.

**What remains is a small, explained asymmetry (`ship-alignment.txt`,
`host-summary.txt`).** Worker 0's own partial latency has a heavier tail
than worker 1's: p99 1.64 s against 0.71 s, max 2.42 s against 0.98 s. Every
one of the 13 ship-unit runs during the soak (`dicon-usage-ship` and
`dicon-content-ship`, every 5 minutes) lines up with a worker-0 bump to
1.5–2.4 s, with 0.4–1.0 cores of short-lived CPU outside both workers.
Worker 1 does not move. Away from the ship runs worker 0 equals worker 1
(p99 703 against 713 ms). Each ship unit is a `docker run` of the full
serving image, which imports torch; its processes live for seconds, so the
sampler's top list, which only sees processes present in two consecutive
samples, cannot name them. Steal and interrupt time stayed at 0.

Follow-up: #265, make the ship units light or keep them off the workers'
CPUs.
