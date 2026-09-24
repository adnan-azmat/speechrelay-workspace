# #52 and #53: the capacity run, 2026-09-24

Ran [PLAN.md](../../2026-09-24/capacity-52-53/PLAN.md) as approved (DECISIONS
2026-09-24, "Roll #239's worker fix; the #52/#53 capacity run may create a
throwaway resource group"). **Evidence only: no SLA or capacity figure is
published from it** (that needs a later decision).

## Setup

- Throwaway group `sr-capacity-5253`, `centralindia`: a `B2ts_v2` driver and
  three `Standard_F16als_v6` workers created one after another, each on fresh
  hardware (AMD EPYC 9V74, 16 cores, one thread per core). SSH only from this
  host's address; worker ports reachable only inside the VNet.
- Each worker ran production's layout from `deploy/azure/cloud-init.yaml`
  (dicon_serve `41200ab`): image `cuh`
  (`sha256:9517c822…`), model `dicon-serve/2026-08-19-amd64` copied and
  checked against `SHA256SUMS`, two containers pinned to cores 0–7 and 8–15,
  6 GiB each, the host slot budget, two speakers per session. Differences
  from production: a static credential instead of the table key store, no
  Cloudflare tunnel. The driver ran production's ingress nginx (`least_conn`
  over ports 8000/8001) in front of the worker, and the soak client
  (`scripts/soak_concurrent.py`, with a new `--record-partials`).
  Scripts in this folder: `worker-setup.sh`, `driver-setup.sh`,
  `new-worker.sh`, `sampler.sh`, `arm.sh`; analysis `analyze_run.py` and
  `stats_summary.py`; raw reports and worker logs in `raw/`.
- Clips rebuilt byte-identically from their seed: `mix_2spk_900s.wav`
  `cfaaec21…` (the 2026-08-30 clip) and `mix_2spk_3600s.wav` `bfcc333d…`
  (hash recorded before the run). Sidecars in `raw/`.
- Each arm opened five sessions one second apart, so the fifth arrived with
  four admitted; then one more session right after the arm ended.

## Results

Drift = median lag over the last 60 s of audio minus the median over audio
30–90 s. Host busy = median of one-second `mpstat` samples every 30 s.

| arm | machine | sessions | lag p99 | drift | gaps | host busy | fifth | next session |
| --- | --- | ---: | --- | --- | --- | ---: | --- | --- |
| A1 | worker 1 | 4 × 900 s | 2.32–2.38 s | −0.03 to −0.05 s | none | 66 % | `overload`, 1013 | admitted, started 0.5 s after |
| A2 | worker 2 | 4 × 900 s | 2.31–2.45 s | −0.01 to −0.02 s | none | 65 % | `overload`, 1013 | admitted, 0.5 s |
| A3 | worker 3 | 4 × 900 s | 2.33–2.39 s | −0.03 to −0.04 s | none | 65 % | `overload`, 1013 | admitted, 0.4 s |
| C | worker 3 | 4 × 3600 s | 2.36–2.42 s | −0.04 to −0.05 s | 56 on `speaker_0` per session | 66 % | `overload`, 1013 | admitted |

- **#52 passes on three separate machines:** four two-speaker sessions stay
  flat (p99 under 3 s, drift under 0.5 s), the fifth is refused before any
  audio, and the host admits a new session as soon as the four end.
- **#53: lag and memory pass, speaker identity fails.** Container memory
  stayed within 2 % over the hour (1.96→1.97 GiB, 1.89→1.90 GiB). But from
  about minute 25 roughly 90 % of the second speaker's words are missing for
  25 minutes, and at minute 50 that speaker returns as a new label
  `speaker_2`, identically in all four sessions. The reference speaker talks
  steadily throughout (227–271 s per 5 minutes). Filed as **#245**. This
  falsifies a long-session claim; the public playground's 300 s grants cannot
  reach it.

## What it does not say

One clip, one run per machine, one SKU and image, two speakers. Nothing about
four-speaker sessions, other SKUs, accuracy, or the public path through
Cloudflare. No figure here is a published capacity.

## Time and cost

Group lifetime 17:43:40–20:29:31Z (2 h 46 min). Worker VMs about 161
minutes in total (20.6 + about 20.5 + about 120), about **$1.7** at the
measured $0.626/h, plus the driver, disks and addresses for a few cents —
arithmetic from list prices, not a bill. Inside the 4 h / $3 cap. About 38
minutes of that was worker 3 idle after C finished (19:48Z) while the session
waited for the owner's answers; the group was deleted when the session
resumed. Production scale sets stayed at 0 throughout. The short-lived
registry token and model-read SAS were deleted locally; they had only been
on the VMs, which are gone.

Mid-run fix: C's first start was killed by the 1 GiB driver running out of
memory loading the 3600 s clip; a 2 GiB swap file fixed it (driver CPU
stayed under 1 %, so its CPU credits were not a factor).
