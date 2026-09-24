# #52 and #53: capacity repeats and a long-session soak, plan

Written 2026-09-24 (session 6). **Approved by the owner the same day**
(DECISIONS: "Roll #239's worker fix; the #52/#53 capacity run may create a
throwaway resource group"). Nothing here has been run. The owner cleared both issues to run after the storage release,
within the fleet rules (DECISIONS 2026-09-24, "Unblocking round"). This plan
names the machines, the arms, the budget and what would falsify each claim.

## What production runs, and so what is measured

From `dicon_serve/deploy/azure/main.bicep` at `0380c7b`: one `F16als_v6` (AMD
EPYC 9V74, 16 physical cores), `workersPerVm=2` with 8 cores each,
`maxSpeakersPerSession=2`, and a host cap of **four** sessions. The August
AMD runs (#53 comments, 2026-08-30) measured this layout once: `2x8`
carried six 2-speaker sessions for 900 s with p99 lag 2.58 s and drift 0.06 s
(FLAT), one run on one VM. The operating point we sell is the capped four.

## Where

A **throwaway resource group** in the fleet's region, deleted the same day:

- one `F16als_v6` running the production image (after #239's rollout, the new
  image; otherwise `cug`, sha256:3963afc2…) with
  the production cloud-init layout (two containers, cpusets, caps), and
- one `B2ts_v2` driver VM running `scripts/soak_concurrent.py` against it over
  the private network, so no driver shares the model's cores (the 2026-08-30
  driver-starvation confound, `4351405`).

Not the production scale set: it has no inbound shell, `run-command` cannot
start a harness there, and a capacity run should not share the public
playground. Not Slurm: the Intel nodes collapsed where AMD stayed flat
(#53, job 5766), so an Intel number says nothing about production.

"Across nodes" (#52) means three **separately created** VMs, one after another,
so each run lands on fresh hardware.

## Arms

Clips: the byte-identical `cfaaec21…` (900 s, 2 speakers, overlap 0.243)
used on 2026-08-30, and for #53 a 3600 s 2-speaker clip built the same way
with its hash recorded before the run.

| # | issue | VM | sessions | length | question |
|---|---|---|---:|---:|---|
| A1–A3 | #52 | 1, 2, 3 | 4 | 900 s | Is the capped operating point FLAT on three separate machines? |
| B1–B3 | #52 | 1, 2, 3 | 5th opened during A | — | Is the fifth session refused as `overload`, and does the host release it? |
| C | #53 | 3 | 4 | 3600 s | Do lag, memory and speaker identity stay flat for an hour? |

Each A run is kept separately with its clip hash, worker layout (`docker
inspect` cpusets), image digest and git SHA. No averaging across machines.

## Pass and falsification

- **A (per machine):** p99 lag under 3 s and drift (last-minute lag minus
  first-minute lag) under 0.5 s on every session, no worker restart. Any
  machine failing either condition falsifies "four sessions per VM" as an SLA
  basis. It is reported, not averaged away.
- **B:** the fifth session gets `error` `overload` before any audio, the four
  admitted streams show no lag step, and after the four end the host admits a
  new session within 5 s.
- **C:** the same lag conditions over 3600 s; RSS per container within 10 % of
  its 10-minute value; speaker identity stable, meaning each reference
  speaker's words map to the same output speaker in the first and last 10
  minutes (cpWER-style speaker mapping computed per window). A swap after
  minute 10 falsifies the long-session claim.

Short clips, one run per machine: the results support "four 2-speaker sessions
on this SKU and image", nothing about other SKUs, 4-speaker sessions or
accuracy.

## Time and cost

| step | hours |
|---|---:|
| VM 1: create, pull, warm, A1 + B1, capture, delete | 0.75 |
| VM 2: same | 0.75 |
| VM 3: same, then C (3600 s) | 1.75 |
| **total** | **3.25** |

At the measured $0.626/h for `F16als_v6` plus about $0.01/h for the driver,
**about $2.10**. Hard stop at 4 h or $3, whichever comes first: delete the
resource group and report actual hours. The production fleet stays at
capacity 0 throughout.

## What the owner is asked

Creating the throwaway resource group and VMs is creating cloud resources,
which the standing fleet permission (scale the existing sets) does not
clearly cover. Approve: **one session, up to 4 h and $3, a throwaway resource
group with three sequential `F16als_v6` VMs and one `B2ts_v2` driver, deleted
the same day.**
