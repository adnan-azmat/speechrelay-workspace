# #275: recordings ship at shutdown

Window 08:41:11Z–09:06:10Z on image `cux` (deployment `sr275-cux`), worker
VM with two workers, ingress up throughout. Core AZURE_VALIDATION §43.

- `worker-probe.sh` (installed by run-command) adds a unit whose ExecStop
  serves the host's unit states and spool size on port 9099 until the VM
  goes; `ingress-poll.sh` polls it once a second from the ingress VM
  (`poll-changes.log`, `poll-end.log`). Reachability checked first with a
  40 s listener. The probe held the shutdown on purpose (TimeoutStopSec 900).
- Session A: `held-274/live/` (record over the WebSocket, ended normally
  08:50:11Z). `timer-stop.log`: the content ship timer stopped at 08:50:53Z,
  30 s before its next run, so A was still in the spool.
- Session B: `drain/` (a playground browser session; screenshots at the notice
  and after close). `scale-in.log`: workers scaled in at 08:52:14Z.
- Timeline from the probe: shutdown 08:52:19Z (spool 2); idle worker stopped
  08:52:21Z; worker 0 stopped and the flush ran 08:53:06–07Z (spool 0,
  docker stopped 08:53:08Z); last probe answer 09:02:19Z (600 s after the
  shutdown began); scale-in call returned 09:04:34Z.
- `blobs.log`: A's and B's three blobs each at 08:53:06–07Z, a usage blob at
  08:53:07Z (the flush) and one at 08:51:33Z (the usage timer).
- `history.log`, `stored-A/`, `stored-B/`: both sessions listed and
  downloadable (A 129.0 s audio, 12 turns, 2 finals; B 90.6 s, 5 turns).
