# Handoff

Last updated: **2026-09-30** (UTC; twenty-seventh session. Evidence is under
`docs/planning/2026-09-30/`: `soak-276/`, `drill-277/`. #276, #277 and #45
closed; #278 and #279 filed; the owner chose #279, #278 and #196 for next).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 27 on #276, #277 and #45 (all closed), and on the
new #278 and #279 and on #196 (all three ready, owner's order).

- **The fleet runs image `cux`** (core `c3244ca`, deployment `sr275-cux`, the
  template default); unchanged this session. `cuv` is the rollback only with
  its own template (core `1788a25`; OPERATING_WINDOW).
- **#276 (closed):** one 3600 s session on `cux`: lag p50 0.72 s, p99 0.88 s,
  slope +0.00002 s/s; #245's word rule in every bucket; words published p99
  2.77 s after they ended, 5 over 3 s. The idle word close split **4 of about
  10,900 words** (`ing`, `ly`); the offline replay of the same clip reproduces
  them (Slurm 17672) and gives none without the idle close, but then 425 words
  are over 3 s late against 5 (17671). That is #279.
- **#277 (closed):** a killed worker is ready again 39.6–44.8 s later, the
  other worker unaffected; every worker start re-copies the 2.2 GB bundle
  before the hash check, so a byte damaged on the VM heals on restart and a
  mismatch the check reports points at the source. RUNBOOKS corrected.
  **Found:** while a worker restarts, a public request the ingress sends to it
  hangs until it returns (36.25 s measured), because the LB probe makes the
  dead port unanswering and nginx has no `proxy_connect_timeout`. That is #278.
- **#45 (closed):** core `docs/RESTORE.md` now also covers the key store and
  the usage journals (no new backup; recover from the database, the template
  and blob versioning). Nothing was run for it.
- Window 09:52:12Z–11:13:17Z (81 min 5 s, both scale sets, about $0.92),
  closed ingress first, capacity 0/0, probe closed: pass. The kills were made
  with ingress up; whether the #41 monitor mailed during them (its 5-minute
  check may have hit a hung request) was not checked from here.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, `docs/planning/2026-09-30/{soak-276,drill-277}/`, live-checks skill (two rows) |
| dicon_serve | `699a696` | `71a65bf` soak records words, `b9fb8b9` RESTORE key store and usage, `661c619` RUNBOOKS drilled, `8eb411d` AZURE_VALIDATION §44, `699a696` DECISIONS |
| speechrelay-control | `9651bf7` | unchanged |
| speechrelay-play | `bab5dad` | unchanged |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | unchanged |
| speechrelay-status | `904dfff` | unchanged |

Local checks: core fast tier 866 passed / 16 skipped at `8eb411d` (only
DECISIONS after it), ruff and format clean, governance 17, hygiene on every
commit, deploy assets 64, receipt at `699a696`. **GitHub Actions is still
billing-blocked**, so the doctor reports `ci=failure` for dicon_serve,
speechrelay-control and speechrelay-play: that is the block, not a test result
(STANDING lists the SHAs). Vercel deploys are unaffected.

## Next session

Size: big, three tasks (owner, 2026-09-30, session 27). One image build, one
template rollout at capacity 0 and one fleet window cover #279 and #278.

1. **#279: the idle word close stops publishing fragments** (core, P3), first.
   Reproduce offline: `docs/planning/2026-09-30/soak-276/replay-3600.sbatch`
   with `ARM=idle13` (about 40 min on Slurm; `held-274/replay.py` counts
   `fragments`). Change the rule in the HEAT4 word assembler
   (`service/heat_engine.py`, `HEAT4_IDLE_CLOSE_FRAMES`, and the ASR's
   `idle_close_frames`), then accept only when the 3600 s replay shows no
   fragment and no more late words than idle13 (5 over 3 s), and the 120 s
   and turns clips keep #274's figures. Commit before any Slurm run (a dirty
   tree cannot be cited).
2. **#278: a short `proxy_connect_timeout` on the ingress** (core, P2):
   `deploy/azure/cloud-init-ingress.yaml`, plain routes and `/v1/stream` both
   move on after a connect timeout, `max_fails=0` kept (#82), a deploy-asset
   check for the directive. Then build the image from the host
   (`acr_build.sh --push`, the 2026-09-29 rule, clean pushed `main`, checks
   first), `what-if` against `sr275-cux`, deploy at capacity 0 and ingress 0,
   open a window: repeat #277's crash drill with `public-ready.sh` and timed
   `curl`s (no request over about the timeout), #274's live clip for #279,
   and one two-session check. Record AZURE_VALIDATION §45 and the rollback.
3. **#196: close-out** (cross-repo, P3): check each point in its body against
   what is now true (HEAT4 with N3 serves up to eight, `speakers_8`, www and
   docs copy and the price since #253) and close it with citations, or say
   what remains.

**Safe alternate:** with no window possible, do #279 and #278 offline to the
point of a pushed commit and a built image, do #196, and mark the live checks
not run.

## Pending owner questions

- **Owner action: clear the GitHub billing or spending limit.** Actions has
  refused jobs since about 2026-09-28 21:03Z. Afterwards one CI run per
  repository on its `main` HEAD covers the unverified SHAs in STANDING, and CI
  becomes the only image publisher again.
- **Reminder every session (owner, 2026-09-25): #93 is parked** until the
  owner decides how to serve live traffic. Storage redundancy (LRS, no
  failover, no table backup) and the 6-hour database history are launch-time
  cost decisions there.
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **Rolling back to `cuv` or older:** use that image's own template, or wait
  for recorded sessions to reach history before closing (core AGENTS trap).
- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217's fence** is relied on: never promote a control deployment older
  than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No store write is
  authorized.
- **Neon:** no grant is open. A second project `SpeechRelay` (Postgres 18) is
  not production and was left alone.
- **#264:** two sockets on one token on different worker VMs each get a
  session; not possible with one worker VM.
- **#263:** observe the blob-version cleanup from 2026-10-07.
- **#41 monitor** watches every window; scaling workers in before ingress
  mails "api down". #248 holds the rest of SR-050, parked on cost.
- **Always-on hosting** is planning only
  (`docs/planning/2026-09-27/n3-249/HOSTING_OPTIONS.md`).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy. A new cross-origin load from a
  control page needs its directive in `csp-policy.mjs` (#267).
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.
- Untracked `docs/planning/2026-09-28/n3-efficiency/` logs in the workspace
  predate session 26 and were left alone.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
