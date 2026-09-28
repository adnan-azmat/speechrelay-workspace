# #258 on the fleet: the optimised CPU pipeline, one to three sessions — 2026-09-28

Owner: "go ahead, include fifo 192 too" and "feel free to pull up azure";
then "also do this with two sessions so we can see if things hold properly".

## What was deployed

Core `6c63d5d`: N3's CPU attention as dense masked matrix products (instead of
eager FlexAttention), the HEAT4 ASR's cached positional projections and greedy
decoding on raw logits, HEAT4 N3 FIFO 192 / update 200. On Slurm the served
code gave the research stack's exact words in 24/24 held-out windows
(tcpWER 31.19%, DER proxy 20.69%). Image `cum` `sha256:bf54b3ee…` (CI run
36385960579: 196/196 pins, in-image 802 passed). Deployment `sr258-stack-cum`
(parameters of `sr251-heat4-cuk`, only the image changed), capacity 0.

## Window

06:42:48Z–07:56:28Z, 73.7 min, about $0.84 ($0.68/h). `open.log`,
`images.log`, `close.log` (both tiers 0, probe closed: pass). Worker instance
28, Standard_F16als_v6, AMD EPYC 9V74.

## Results

**Engine alone** (`vm-run.sh` → `vmconc.py` in one-off containers of the
serving image on cores 0–15, next to the idle server; 600 s clip = the
synthetic eight-speaker 120 s clip five times; `vm-final-poll.txt`):

| sessions | compute per audio s | queue lag p50 / p99 / max | slope s/s | first → last minute median |
|---|---|---|---|---|
| 1 | 0.53 | 0.21 / 0.58 / 3.1 s | 0.0001 | 0.12 → 0.23 s |
| 2 | 0.92 | 0.46 / 2.73 / 3.7 s | 0.0002 | 0.37 → 0.44 s |
| 3 | 1.42 | 123 / 246 / 248 s | 0.42 | 9.5 → 235 s |

**Through the service and `api.speechrelay.online`** (`soak_concurrent.py`,
exempt test token, eight speakers requested, 600 s each):

| | lag p50 / p99 / max | slope | first → last minute median | outcome |
|---|---|---|---|---|
| 1 session (`service-600s.*`) | 0.77 / 2.49 / 3.76 s | 0 | — | completed, 0 errors, close 1000 |
| 2 sessions (`service-600s-2sessions.*`) | 26–28 / 54–55 / 57 s | 0.093 | 1.6–2.1 → 53 s | completed, 0 errors, **lag keeps rising** |

The two-session service run used a test worker on this instance only
(`vm-two-sessions.sh`: the served `server.py` copied, its one-session guard and
host budget lifted, mounted over the installed file with `__pycache__` masked,
`DICON_MAX_SESSIONS=2`). The image and template were unchanged and the
instance was deleted at scale-in. `/ready` answered 504 for a few minutes while
it started.

## What it means

- On the fleet's AMD CPU the optimised pipeline runs one session with room to
  spare (0.53 of 1.0) and the engine alone can just carry two (0.92).
- **Through the real service, two sessions do not hold.** The cause is a
  hypothesis tested in #259 (REVIEW-3 §3): serialized pushes build a backlog
  the scheduler's queue metric does not see, unaligned sessions split model
  batches, and every batch waited 8 ms. Keep one session per VM.
- One session took 0.53 s per second here and about 0.40 on the cluster's
  Xeon 6336Y, but workload length, profile and harness also differed, so this
  is not a clean hardware comparison. The lockstep figures are simulated
  real-time arrivals, not paced audio.

Nothing here is a published capacity or latency figure.
