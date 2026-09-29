# Fleet window for #265, #266 and #267 (session 23)

Image `cur` (`sha256:66c0212e…`, core `c1d8520`) deployed as `sr265-cur` at
capacity 0; `what-if` matched an unchanged redeploy. Window
19:48:14Z–20:29:34Z (41 min, about $0.47): `open.log`, `images.log` (both
containers on `cur`), `close.log` (capacity 0/0, probe closed: pass).

## #265: no worker-0 bump at ship runs

`start_sampler.sh` ran #261's `host_sampler.py` on the VM every 5 s
(`sampler-start.txt`; ship timers at 19:53:27Z and every 5 minutes);
`fetch_samples.sh` fetched `samples.txt`. `soak.sbatch` (Slurm 16535, node01)
ran two concurrent 1200 s HEAT4 sessions through `api.speechrelay.online`,
one per worker (`worker-logs/`), both `end_of_stream`, flat
(`soak-1200s-2sessions.log`). `ship_bumps.py` → `ship-bumps.txt`:

| | worker 0 max | worker 1 max | cores outside workers |
| --- | --- | --- | --- |
| away from ship runs (median) | 619 ms | 618 ms | ≤ 0.18 max |
| within 20 s of the 4 ship runs | 585–650 ms | 582–650 ms | 0.00–0.02 |
| `cuq`, #261 (`../soak-261/ship-alignment.txt`) | 1556–1985 ms | 629–655 ms | 0.43–0.66 |

The content ship unit still works: the #267 playground session reached
history after the 19:58 run.

## #266: both containers' logs, whole

`fleet.sh logs` (`logs-capture.log`, `worker-logs/`) reported 3 of 3 and 5 of
5 kept lines (140 and 142 in the container logs); an independent run-command
counted the same (`logs-vm-counts.log`). With `CAPTURE_PIECE_BYTES=200`
(`logs-capture-pieces.log`, `worker-logs-pieces/`) the multi-piece fetch gave
byte-identical files. The offline stub check is `../logs-266/`.
