# Modal measurements, 20 October 2026

L4 inference is a promising alternative to the current CPU worker, but this
prototype does not deliver an instant first session after scaling to zero.
Even restored GPU snapshots took 30–67 seconds in the two measured trials.
All experiment apps are stopped, no experiment containers remain, and the
temporary model volume has been deleted (`cleanup.json`). Production did not
change. The experiment is tracked in central issue #338.

## Startup measured from the caller

| Configuration | Fresh worker to readiness | Already-loaded readiness |
| --- | --- | --- |
| CPU, 8 requested cores / 8 GiB | 29.295, 37.574, 64.553 s | about 0.49–0.52 s |
| CPU snapshot | 39.356 s initial creation; 30.154, 30.398 s restores | about 0.49–0.50 s |
| L4, 2 requested CPU cores / 16 GiB | 191.173, 269.770 s | about 0.49–0.52 s |
| L4 GPU snapshot (alpha) | 451.691 s initial creation; 66.835, 29.823 s restores | about 0.52–0.53 s |

These are elapsed private Modal SDK calls from this cluster, including
allocation, container startup, initialization and RPC transport. They are not
browser/WebSocket connection timings or startup percentiles. Each fresh sample
has a distinct instance ID. Three CPU candidates reused an instance and were
excluded. Snapshot restore hooks generate a new ID after restoring memory; logs
also show snapshot creation and restoration. Two restores per snapshot arm are
too few to predict a tail or availability guarantee.

The first L4 worker spent 4.124 s importing, 40.112 s loading the engine,
and 128.218 s warming up, for 172.454 s inside initialization. Its 191.173 s
caller time therefore included another 18.719 s outside that timer. The second
L4 readiness sample had 168.227 s initialization inside 269.770 s elapsed.
Loading alone does not explain the waits: lazy CUDA compilation/warm-up and
platform startup/queueing both matter. The GPU snapshot's initialization took
185.531 s; its initial 451.691 s call also included allocation, snapshot
creation and restoration. Initial snapshot creation could happen before a
deployment opens to users, but that does not remove subsequent restore delays.

## Streaming after initialization

The same 120-second, 16 kHz two-speaker benchmark was paced at real time in each
engine. Each of the two concurrent sessions received its own copy of that clip.
The GPU snapshot received only a 20-second restore smoke check.

| Configuration | Streams | Audio length per stream | Partial delay median / p99 | Engine work per wall-clock audio second |
| --- | --- | --- | --- | --- |
| CPU | 1 | 120 s | 1.234 / 1.997 s | 0.966 s |
| CPU, restored snapshot | 1 | 120 s | 0.848 / 2.618 s | 0.841 s |
| L4 | 1 | 120 s | 0.496 / 0.791 s | 0.312 s |
| L4 | 2 | 120 s each | 0.669 / 1.035 s, worst session | 0.616 s total for both |
| L4, restored GPU snapshot | 1 | 20 s | 0.481 / 0.981 s | 0.341 s |

Every measured session produced words and exactly one completion. The first
CPU worker's queue median rose from 0.410 s in the first 30 seconds to 1.105 s
in the last 30 seconds. The restored CPU worker stayed at about 0.38/0.37 s.
L4's corresponding values were 0.136/0.141 s for one stream and 0.263/0.279 s
for two. This supports further GPU testing; it is not a long-session capacity
or multi-speaker quality claim.

Partial delay means publication behind the engine's `audio_end_s`; it is not
ground-truth word-end delay. The clock starts after initialization. The private
SDK calls do not exercise the public gateway, authentication, quota enforcement,
WebSockets, recording uploads, browser audio, or a particular user region.

The two-session call used a different worker from its preceding readiness call:
its caller elapsed time was 297.533 s, including another initialization, while
the paced inference itself took 121.732 s. The two-second idle window was too
aggressive for a sequence of readiness and stream calls. A real start flow
should keep the worker warm for minutes and verify readiness through the same
session admission path. Other measured stream calls used the preceding ready
worker.

## Cost arithmetic, not provider billing

Using Modal's base prices checked on 20 October 2026
(<https://modal.com/pricing>):

- 8 requested CPU cores and 8 GiB: **$0.441216 per running hour**.
- L4 plus 2 requested CPU cores and 16 GiB: **$1.021392 per running hour**.
- At two simultaneous full-length sessions, that GPU rate divides to
  **$0.510696 per delivered audio-hour**, before startup and idle time. The
  two-minute run does not establish a sustained production capacity.

An illustrative month of **100 isolated ten-minute sessions**, each followed
by a three-minute idle window, would cost about **$9.92–10.35 on CPU**, or
**$22.98–24.03 on the GPU snapshot configuration**. That arithmetic uses the
observed startup ranges, assumes one worker with no overlap, and excludes
initial snapshot creation, resource bursts, credits, regional premiums,
storage/network and the rest of SpeechRelay. It is not a traffic forecast or an
invoice. Startup and the post-session warm period also consume billed resources.

The hourly billing report returned zero rows at 08:40 UTC, so this session's
actual provider charges are **not yet available**, not zero (`billing-final.json`).
The agent set a $5 first-pass compute target, not a provider-enforced budget.
No precise final charge is claimed.

## Recommendation and limits

Test L4 further for inference: it had substantially more headroom and lower
partial delay than these CPU workers, and handled two streams in this clip.
Keep a worker warm for 3–5 minutes after activity and consider warming on an
authenticated start intent. At low traffic, those extra idle minutes can cost
little; they do not eliminate the first cold user's wait.

Do not migrate production on these results yet. This implementation has not
met a five-second cold-readiness target. The next useful experiment should
measure a private WebSocket start with server-side ready timestamps, keep the
worker warm through admission, and investigate reducing model restore and CUDA
initialization costs. A warmed-worker start and a cold first visit need separate
acceptance criteria. GPU snapshotting is experimental, so its reliability also
needs more than these two successful restores.

CPU used the production pre-quantized int8 HEAT4 artifact and fp32 N3. GPU used
the existing FP32 research artifact, unfused FDDT, a research-only STNO device
move, and N3 batches limited to one session. GPU hypotheses differ from CPU;
quality parity was not tested or claimed. No decision reopens #280's parked
quality-claim gate. Both used N3 6:2, ASR [70,6], FIFO 192/update 198 and the
current word publication hold. Core source was exported from clean committed
revision `04883c84369f093d46f8a6a3fd66bbf9167d9d77` with no untracked files or
credentials. Host CPU model names were unavailable inside the Modal containers.

## Evidence and repetition

`summary.json` contains validated metrics, nominal price calculations, the
core revision, and final harness hashes. `results-*.json` contains every saved
call and inference timeline. Build/runtime logs retain setup failures: the
legacy Debian compiler URLs returned 404; the first CUDA runtime lacked its
helper module; the FP32 artifact's adjacent manifest was initially missing.
Those attempts produced no inference measurements and are excluded. Verification
was not weakened to bypass them.

`prepare.py` exports the committed source and prepares CPU/GPU constraints;
`upload.py` checks and uploads complete bundles. To repeat within an authorized
experiment budget, run those scripts, deploy `experiment.py`, `gpu_experiment.py`
and optionally `gpu_snapshot.py`, and invoke `runner.py` with each arm name.
Run CPU arms sequentially because `--force-cold` stops that app's idle workers;
it polls for removal before the next call. Keep a larger idle window when
testing the full ready-to-start flow. Use `summarize.py` to reject reused-worker
cold candidates and check completions. Stop apps and delete the temporary
volume afterward. No model ran on the shared login node.

Validation: all five streaming trials completed (six sessions in total),
the two failed GPU setup runs have no metrics, no run remains pending,
all harness files compile, and the workspace tests passed 49/49. The initial
workspace doctor found the core CI green and all five site CIs failing; those
pre-existing site results are outside this experiment. The report, harness and
decision are local; no commit, push or public endpoint was made for this task.

Follow-up: [startup optimization and actual WebSocket measurements](../modal-startup/README.md).
At 09:13 UTC the later hourly query posted $0.39035808 for this first pass;
see ../modal-startup/billing-final.json. This supersedes the earlier billing
availability observation, without changing its raw evidence.
