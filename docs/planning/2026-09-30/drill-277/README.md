# #277: the crash-loop and hash-mismatch runbooks, drilled on the fleet

2026-09-30 (session 27), image `cux`, one `F16als_v6` with two 8-core
workers, in the same window as #276 and after its soak, with no session open.
Each drill ran on the VM by run-command (`run.sh <mode>` runs `drill.sh
<mode>` and saves `<mode>.log`); `public-ready.sh` polled the public `/ready`
once a second from the cluster and logged only changes.

## Crash (`crash.log`, `crash-journal.log`; repeated in `crash-2.log`)

`docker kill dicon-serve-1` at 10:57:15.7Z. systemd restarted the unit 5 s
later (`restart counter is at 1`); `start-dicon` logged in to the registry,
`azcopy` re-copied all 14 bundle files (2,197,133,413 bytes) in about 2 s, the
host `sha256sum -c` passed and the image was up to date by 10:57:30Z; the
container reported `worker.ready` at 10:57:55Z, and worker 1's `/ready` was
200 **39.6 s** after the kill. Worker 0's `/ready` was 200 at every one-second
check. The third kill (11:06:52.8Z) gave the same 39.6 s.

## Hash mismatch (`hash.log`, `hash-journal.log`)

One byte in the middle of `se_dicon_int8/manifest.json` (the smallest file in
`SHA256SUMS`) was changed on the VM. The host check, run by hand exactly as
`start-dicon` runs it, printed `se_dicon_int8/manifest.json: FAILED` and
`sha256sum: WARNING: 1 computed checksum did NOT match` and exited 1. Worker 1
was then killed: its restart re-copied the bundle, which overwrote the file
(hash back to `d04d98bc…`, mtime 11:00:50), the check passed, and the worker
was ready **44.8 s** after the kill. So a copy damaged on the VM heals on the
next worker start and never reaches the journal; a mismatch the host check
does report means the copy delivered wrong bytes (the source).

## After the drills (`after.sbatch`, `after-drills.json`, `after-drills.log`)

Two concurrent 120 s sessions from a compute node (Slurm 17670), one per
worker: both `completed`, close 1000, no errors, 186 partials and 357 words
each, identical; lag flat. The model files had been rewritten twice under
worker 0's read-only mount while it served, with no effect.

## Finding: the ingress waits on a dead worker (`public-ready.log`, #278)

During each restart the public `/ready` failed the 3-second check about once
every 5 s, from about 15 s after the kill until about 8 s after the worker was
ready again (10:57:30–10:58:03Z and 11:00:58–11:01:29Z). A timed request sent
18 s after the third kill took **36.25 s** (11:07:11Z → 11:07:47Z); five
others sent in the next 10 s took 0.26–1.06 s. The private load balancer's
probe marks the dead port down, its connections then go unanswered, and the
ingress nginx sets no `proxy_connect_timeout` (default 60 s), so a request
sent there waits instead of moving to worker 0. Filed as #278.

Window: 09:52:12Z–11:13:17Z (81 min 5 s, both scale sets, about $0.92),
closed ingress first, capacity 0/0, probe closed: pass (`../soak-276/window.log`).
