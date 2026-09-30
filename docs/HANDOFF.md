# Handoff

Last updated: **2026-09-30** (UTC; twenty-fifth session. Evidence is under
`docs/planning/2026-09-30/`: `restore-45/`, `turns-271/`, `play-272/`,
`cancel-273/`, `drain-273/`, `window-271/`. #271, #272 and #273 closed; the
#45 drill done; #274 and #275 filed from live findings; the owner chose #275,
#274 and #45's remaining runbooks for next).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 25 on #45 (`status:ready`, drill done, runbooks
left), #271, #272, #273 (all closed), and the new #274 and #275 (ready).

- **#45 drill done** under the 2026-09-28 grant, which is now spent. One Neon
  branch of production at 04:23:15Z, ready 3.9 s after the request,
  read-only enforced (25006), migrations 17 of 17, 114 keys/grants/projections,
  `checkDatabaseKeys` over one listing: missing 0, drift 0; branch deleted and
  confirmed gone. Runbook `dicon_serve/docs/RESTORE.md`. **Point-in-time
  history is 6 hours** and there is no other backup; the owner accepts that
  until launch (DECISIONS 2026-09-30).
- **The fleet runs image `cuv`** (core `dbfe581`, deployment `sr271-cuv`, the
  template default; `cus` is the rollback). Stored HEAT4 turns carry
  `speech_start_s`/`speech_end_s`, leaving out words held back from the
  speaker's previous turn. Measured on a clip with known word onsets: every
  matched turn starts 0.14–0.51 s after its first word (HEAT4's own timing;
  accepted by the owner). The intermediate images `cut` and `cuu` were
  superseded the same day (AZURE_VALIDATION §42).
- **Control `9651bf7` is in production:** a timed turn's time plays the
  recording from 0.3 s before its first word; live within 0.3 s, also after
  the signed link expired.
- **#273:** an abandoned session keeps its turns (16 lines, no finals, page
  seen). A **drained** session was lost with its VM: filed as #275.
- Images were built from the host (`acr_build.sh --push`) because Actions is
  still billing-blocked (DECISIONS 2026-09-29).
- Windows 05:36:32Z–06:00:50Z, 06:08:58Z–06:25:28Z, 06:42:49Z–06:56:09Z
  (54 min 8 s, about $0.61), each closed ingress first, probe closed: pass.
  Capacity 0/0. The drain in the second window made the #41 monitor mail
  "api down" and "api recovered" (not checked from here).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, `docs/planning/2026-09-30/`, live-checks skill rows |
| dicon_serve | `1788a25` | `c6ebf2b` RESTORE.md, `52f2f4f` turn spans, `f3853b5`/`3cbd523`/`dbfe581` held-back words, `b0fab3e` image `cuv` records, `9a7d633` DECISIONS, `1788a25` AGENTS trap |
| speechrelay-control | `9651bf7` | `2f523af` contract re-pin, `1f7e6d9` play from a turn, `9651bf7` 0.3 s lead |
| speechrelay-play | `bab5dad` | contract re-pin |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | unchanged |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core full suite 862 passed / 16 skipped, ruff,
governance 17, hygiene, deploy assets 63, receipt pass (a first receipt
recorded governance `unknown` while two other receipts were building; a lone
rerun passed in 1.3 s); control receipt all 5 checks pass (563 tests, build);
play receipt all 5 checks pass. **GitHub
Actions is still billing-blocked**, so the doctor reports `ci=failure` for
dicon_serve, speechrelay-control and speechrelay-play: that is the block, not a
test result (STANDING lists the SHAs). Vercel deploys are unaffected.

## Next session

Size: big, three tasks (owner, 2026-09-30, session 25). One fleet window
covers #275's live check and #274's live check.

1. **#275: a scale-in loses recordings not yet shipped** (core, P1), first.
   Ship the spool on the worker's stop path after the drain and before the
   container and VM go, bounded by the instance's termination grace (measure
   it); guard it in `check_deploy_assets.py`; say in `OPERATING_WINDOW.md`
   how long a close must wait. New image (host ACR Task while Actions is
   blocked), what-if against `sr271-cuv`, deploy at ingress 0. Live: a
   session drained by a scale-in and one ended just before `fleet.sh close`
   both reach history (the drain mails "api down"/"recovered"; say so).
2. **#274: HEAT4 holds a speaker's last words until they speak again**
   (core, P2). Root cause first (`systematic-debugging`): replay the
   `turns-271` clip offline on Slurm and log what holds each word. Fix
   without reordering committed text or breaking #245's word rule; offline
   then live, no word published more than about 3 s after it ends.
3. **#45: the remaining runbooks** (cross-repo, P1): overload, worker
   crash-loop, artifact hash mismatch, region outage, each from what the
   code and `OPERATING_WINDOW.md` actually do. Documentation only; no Neon
   or cloud action.

**Safe alternate:** with no window possible, do #275 and #274 offline
(tests, Slurm replay) and mark them not live, then #45.

## Pending owner questions

- **Owner action: clear the GitHub billing or spending limit.** Actions has
  refused jobs since about 2026-09-28 21:03Z. Afterwards one CI run per
  repository on its `main` HEAD covers the unverified SHAs in STANDING, and CI
  becomes the only image publisher again.
- **Reminder every session (owner, 2026-09-25): #93 is parked** until the
  owner decides how to serve live traffic.
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **Until #275 lands:** wait for a recorded session to appear in history
  before closing a window or scaling in (core AGENTS trap).
- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217's fence** is relied on: never promote a control deployment older
  than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No store write is
  authorized.
- **Rollback:** `cus` (image before `cuv`) with the same template; the older
  chain is in `dicon_serve/docs/OPERATING_WINDOW.md`.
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

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
