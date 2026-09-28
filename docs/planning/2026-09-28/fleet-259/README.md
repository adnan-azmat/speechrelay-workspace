# #259 on the fleet: image `cun`, one and two sessions — 2026-09-28

Image `cun` (`sha256:25cec937…`, core `28da53e`, CI run 36399853586: 196/196
pins, in-image 808 passed), deployment `sr259-cun` (only the image changed,
capacity 0). Window 09:11:31Z–09:53:16Z, 41.7 min, about $0.47 (`open.log`,
`images.log`, `close.log`: both tiers 0, probe closed: pass). Instance 29,
AMD EPYC 9V74. Clip: the synthetic eight-speaker 120 s clip five times.

| run (`api.speechrelay.online`, exempt test token) | lag p50 / p99 / max | slope s/s | outcome |
|---|---|---|---|
| 2 sessions, test worker, 16 threads (`service-600s-2sessions.*`) | 17–18 / 33–36 / 38 s | 0.060 | rising; completed, no errors |
| 2 sessions, test worker, 14 threads (`service-600s-2sessions-t14.*`) | 27–30 / 72–74 / 74 s | 0.16 | rising; both closed 1011 near 470 s, no worker error logged |
| 1 session, served configuration (`service-600s.*`) | 0.75 / 2.65 / 3.33 s | 0.0002 | flat, completed |

With image `cum` (`../fleet-258/`) two sessions rose at 0.093 s/s, so
`cun` slows the drift by about a third but does not stop it. The test worker
(`vm-two-sessions.sh`, `vm-threads.sh`) lifted the one-session guard on this
instance only; `restore.log` shows the served worker started again before
the one-session run. The 1011 closes are not explained: the worker logged no
error, so a client keepalive timeout while the server was far behind is a
hypothesis. The served layout stays one session per VM.
