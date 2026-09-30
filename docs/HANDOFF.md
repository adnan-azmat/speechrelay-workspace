# Handoff

Last updated: **2026-09-30** (UTC; twenty-sixth session. Evidence is under
`docs/planning/2026-09-30/`: `flush-275/`, `held-274/`, `window-275/`. #275
and #274 closed; #45's four runbooks written; #276 and #277 filed; the owner
chose #276, #277 and #45's restore path for next).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 26 on #275 and #274 (both closed), #45
(`status:ready`, runbooks done, restore path left, owner answer), and the new
#276 and #277 (ready).

- **The fleet runs image `cux`** (core `c3244ca`, deployment `sr275-cux`, the
  template default). `cuv` is the rollback, but only with its own template
  (core `1788a25`): it has no `ship --wait`, so this template's shutdown flush
  fails on it (OPERATING_WINDOW).
- **#275:** `dicon-spool-flush.service` ships recordings and usage after both
  workers stop at shutdown. Live: a session ended normally (ship timer
  stopped) and one drained by a worker scale-in were both stored about a
  second after the drain and are in history with audio. The VM ran a stuck
  stop unit for 600 s before it went, so the grace is at least 10 minutes;
  the stop path is bounded under 4 minutes (AZURE_VALIDATION §43).
- **#274:** HEAT4 closes an open word after 13 idle frames. Offline (Slurm
  17626) max lag 36.08 → 2.64 s on the turns clip and 16.64 → 2.64 s on the
  120 s mix, identical final words; live on `cux` every run's last word came
  1.77–2.44 s after the run ended. No soak longer than 2 minutes yet (#276).
- **#45:** core `docs/RUNBOOKS.md` (overload, crash-loop, hash mismatch,
  region outage), written from the code, none induced on the fleet (#277).
  All Azure dependencies are in `centralindia` and the one storage account is
  LRS; no failover.
- Images were built from the host (`acr_build.sh --push`) because Actions is
  still billing-blocked: `cuw` (`7ffebf7`, never deployed) and `cux`.
- Window 08:41:11Z–09:06:10Z (24 min 59 s, about $0.28), closed ingress first,
  capacity 0/0, probe closed: pass. The worker scale-in with ingress up made
  the #41 monitor mail "api down" and "api recovered" (not checked from here).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, `docs/planning/2026-09-30/{flush-275,held-274,window-275}/`, live-checks skill (`record` saves partials; new rows) |
| dicon_serve | `b18437f` | `7ffebf7` shutdown flush, `dd4f9bf`/`c3244ca` idle word close, `4601ee4` image `cux` records, `b2e74d6` RUNBOOKS, `b18437f` DECISIONS |
| speechrelay-control | `9651bf7` | unchanged |
| speechrelay-play | `bab5dad` | unchanged |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | unchanged |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core fast tier 866 passed / 16 skipped at
`c3244ca` (docs-only commits after it), ruff and format clean, governance 17,
hygiene on every commit, deploy assets 64, receipt pass at `b18437f`. **GitHub
Actions is still billing-blocked**, so the doctor reports `ci=failure` for
dicon_serve, speechrelay-control and speechrelay-play: that is the block, not a
test result (STANDING lists the SHAs). Vercel deploys are unaffected.

## Next session

Size: big, three tasks (owner, 2026-09-30, session 26). One fleet window
covers #276 and #277.

1. **#276: a 3600 s soak on image `cux`** (core, P2), first: it runs for an
   hour. One two-speaker session through `api.speechrelay.online`
   (`live-checks`: `token-file`, `soak_concurrent.py` on `mix_2spk_3600s.wav`
   with `--min-seconds 3600 --record-partials`), scored as #245/#261 were:
   flat lag, #245's word rule per 5 minutes, no word more than about 3 s
   late, no split word.
2. **#277: drill the #45 runbooks on the fleet** (core, P2), in the same
   window after the soak: `docker kill` one worker and time the restart;
   corrupt one model byte on the VM and confirm `sha256sum -c` refuses it and
   whether the restart's copy heals it. Correct `RUNBOOKS.md`, mark steps
   exercised. No change to shared storage, the bundle or the template.
3. **#45: the key-store and usage restore path** (cross-repo, P1),
   documentation only, with **no new backup** (owner, session 26): a lost
   `apikeys` table is repaired by re-issuing from the database (#217's fence,
   `checkDatabaseKeys`), usage from the database and uploaded journals. Then
   close #45 if nothing else in its scope remains.

**Safe alternate:** with no window possible, do #45 first, then write #277's
drill script and #276's scorer offline and mark both not run.

## Pending owner questions

- **Owner action: clear the GitHub billing or spending limit.** Actions has
  refused jobs since about 2026-09-28 21:03Z. Afterwards one CI run per
  repository on its `main` HEAD covers the unverified SHAs in STANDING, and CI
  becomes the only image publisher again.
- **Reminder every session (owner, 2026-09-25): #93 is parked** until the
  owner decides how to serve live traffic. Storage redundancy (LRS, no
  failover) and the 6-hour database history are launch-time cost decisions
  there.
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
