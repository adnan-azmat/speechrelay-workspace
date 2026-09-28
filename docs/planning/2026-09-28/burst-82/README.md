# #82: a full worker's upgrade is retried on the other worker (session 21)

Core `2872cfc`, image `cuq` (`sha256:a9d231dd…`, CI run 36433954230),
deployment `sr82-cuq`.

## What changed

- nginx keeps its `least_conn` counters in a shared `zone`. Without one, each
  nginx process (two on the `B2ts_v2` ingress) counts connections by itself,
  so simultaneous connects can all pick the same "least" worker.
- On `/v1/stream` only, nginx marks its tries with
  `X-SpeechRelay-Upstream-Retry: 1`. A worker that is full or not ready
  refuses a marked upgrade with HTTP 503 before answering 101, and nginx tries
  the next worker (`proxy_next_upstream error timeout http_503`). If every
  try is refused, `error_page 503 = @stream_last_try` sends the connection
  once more without the mark. That worker accepts it and sends the usual
  `overload` frame and close 1013, so clients see the same refusal as before.
- `max_fails=0` on each server: otherwise a full worker's 503 would mark it
  down for 10 s, and with both full every route, `/ready` included, would
  answer 502.

## Local proof (`local_burst.py`, `run_local.sh`, `local_burst.log`)

This used real nginx 1.31.6 (conda-forge) with 4 nginx processes, and two
one-session echo workers on 8000/8001, run in a Slurm job on node01. The
config was rendered by the ingress cloud-init's own `configure-nginx`.

| scenario | new config | old config |
| --- | --- | --- |
| one worker taken behind nginx's back, one connect | 3/3 admitted (retry fired) | 2/3 |
| both free, two simultaneous connects, 20 rounds | 40/40 admitted | 32/40 |
| both full, one connect | `overload` frame, close 1013 | same |
| `/ready` while both full | 200 | 200 |

## Live proof, window 14:25:11Z– (images `cuq` on both workers)

- The ingress's `nginx -T` shows the zone, `max_fails=0`, the `/v1/stream`
  location and the unmarked last try (`ingress-nginx.log`). `worker_processes
  auto` on 2 vCPUs.
- `live_burst.py 10` through `wss://api.speechrelay.online/v1/stream`, exempt
  test token: **20/20 admitted**, and the workers' counters moved 10 and 10
  with no rejection (`live_burst.log`, `metrics-before.txt`,
  `metrics-after-burst.txt`).
- The #261 soak's two sessions connected at once and landed one per worker.
- With both workers busy, one more pair of connects: **both got `overload`
  and close 1013**. Each worker counted 2 retry refusals (503) and 1 real
  rejection (the unmarked last try). `/ready` stayed 200
  (`live_both_full.log`, `metrics-both-full.txt`).

## Residual

The check reads the worker's own mailboxes, so two connects reaching one
worker within the same instant can both pass it. The later one is then
refused after the upgrade, as before. With the shared zone, nginx no longer
sends a burst to one worker, and none of 40 local or 10 live bursts showed it.
With more than one worker VM, the upstreams are load-balancer ports rather
than workers. nginx's counters then say nothing about a particular VM, but
the 503 retry still sends a refused upgrade to the other port.
