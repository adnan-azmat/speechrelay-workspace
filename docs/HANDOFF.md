# Handoff

Last updated: **2026-09-25** (ninth session: #246, #245, #130 and #236
closed live; #93 engineering-go, launch "not yet"; `live-checks` skill built)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25 session 9 on #246, #245, #130,
#236 and #93. Evidence:
[rollout-245-246/](planning/2026-09-25/rollout-245-246/) (pair, soak,
cross-account, journey, worker logs, screenshots).

Production changes this session:

- Worker image `cuj` (`sha256:3cb29e55…`, from dicon_serve `172af1a`, CI run
  36089274812) rolled by deployment `sr246-image-3cb` at capacity 0; it is now
  the template default.
- Fleet window 03:22:36–04:31:07Z (68 min 31 s, about $0.78), both tiers back
  at 0 instances, closed-state probe passing.
- speechrelay-docs `73f9b89` deployed by push (Limits and Authentication text).
- Test users: the limited user has 2100 s of lifetime allowance left and used
  one grant today; the exempt user recorded two sessions
  (`80608a00…`, `c9b3db10…`).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, evidence, `live-checks` skill, records |
| dicon_serve | `c62c882` | #246 `172af1a`, #236 API.md `a2b933f`, `cuj` pin and decisions `d20e6fe`, #93 answer |
| speechrelay-www | `e2fda34` | unchanged |
| speechrelay-docs | `73f9b89` | #236 parity pins, #246 sentence |
| speechrelay-play | `b1c86a2` | unchanged |
| speechrelay-control | `0f8f001` | unchanged |
| speechrelay-status | `ccf2c00` | unchanged |

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) was not created by these sessions and was left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill (`.agents/skills/live-checks/`, `live.mjs` and
`fleet.sh`). **Run every live check yourself; never ask the owner to click
through one** (owner, 2026-09-25).

## Next session

Runs unattended unless the owner joins; nothing below needs the owner.
Size: big (signed-in review work in two repositories plus one fleet window),
so four tasks. Each is in `status:review` only because a live check was
missing; verify against the issue's acceptance with the `live-checks` skill,
then close or file the defect found.

1. **#108 and #172: history and session detail, live.** As the exempt test
   user with stored sessions: history loading, empty, stale and failed-sync
   states (fixtures where live cannot produce one), the detail view, delete,
   and keyboard use on a long transcript; screenshots at 375/768/1440.
2. **#132 and #154: the signed-in mutation journey, live.** Session delete,
   retention save and a playground start from the app's own origin succeed;
   missing and foreign `Origin` are refused before auth. For #154, as the
   limited user: a session the fleet refuses before audio does not use up a
   free session (the grant reads `released` after its token expires).
3. **One fleet window: #201's stalled finish and #92's drain.** Retest the
   stalled-finish path of #201 now that #240 is live; then scale in with one
   session open and read whether `drain-dicon` ran before the instance went
   (#92). Capacity 0 and hours reported.
4. **#53 and #52: judge closure; #99's deletions.** #53's lag and memory
   passed on 2026-09-24 and its identity failure is fixed and passed live
   today on one session: close #53 or name what is missing; decide #52 the same
   way. Read the exempt test user's whole-history erasure (requested
   2026-09-24 16:58Z) after the 2026-09-26 03:00Z cron, and whether the sweep
   has deleted anything yet.

Then #232 and #228.

## Pending owner questions

None open. #93's operating model and launch: the owner answered "not yet"
(2026-09-25); ask again only when the owner raises it. Alerts (#41) and
payments (merchant of record) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go; only the owner's launch decision
  remains. Nothing exposed.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#92** is in review (the drain hook before scale-in is unverified).
  **#41** has no alert channel; whoever runs a window watches the probe.
- **Storage** (#107 closed): a deletion by the retention sweep is still
  unobserved (task 4).
- **#87** refusals and ownership are verified live at the worker and now at
  control. API access stays closed. **#201:** the stalled path was not
  reproduced (task 3).
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
