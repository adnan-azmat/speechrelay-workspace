# Handoff

Last updated: **2026-09-28** (UTC; twentieth session: #217 fixes and tests,
#218 and #257 closed, #255 closed on the owner's answer, #259 measured: the
next lever is two 8-core workers per VM).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 20 on #217 (`status:review`), #218, #255, #257
(closed), #259 (`status:ready`). No fleet window was opened this session.

- **The fleet is unchanged since session 19:** image `cun` (core `28da53e`),
  deployment `sr259-cun`, one 16-core HEAT4 worker per VM, capacity 0.
- **#259 measured (workspace `docs/planning/2026-09-28/engine-259/`).** A
  cProfile of one session put REVIEW-3's engine candidates at about 2% (mel
  preparation) and 5% (decoder) of engine time; the "outside operators" time is
  per-call overhead inside the models. Direct int8 op calls and dropout removal:
  identical words, no measurable gain. Pointwise convolutions as linear: encoder
  −4%, pipeline −2 to −3%, words changed in 23/24 windows; not shipped.
  **The served stack on 8 cores keeps pace with 16 for one session** (24
  windows: RTF 0.4012 vs 0.4017; tcpWER 30.41 vs 31.19%, within noise; DER
  proxy and word delay equal; eight-speaker clip on a Gold 6132: RTF 0.66, lag
  slope 0.0004 s/s, 7/8 identities). Intel only; the fleet is AMD.
- **Owner (2026-09-28, DECISIONS `4538284`):** N3 stays fp32 (#255 closed);
  **2×8 HEAT4 may become the served layout if a fleet test passes every
  REVIEW-3 gate** (STANDING, HEAT4 bullet).
- **Key store (control `ea53dd6`, live):** the repair pass revokes longest-due
  first (a key failing daily no longer starves others; #218 closed); a
  deletion whose store revocation failed is carried on by the sweep's
  finalization; the token route's failure boundaries are tested with
  no-secret checks. #217 stays in review for two items the offline tier cannot
  prove: a driver-level COMMIT proxy and two-connection locking.
- **Docs protocol pages give per-engine speaker scopes, counts and modes**
  (core `docs/API.md` `20a0621` fixed first; docs `e581f2a`, live; #257 closed).
- #252's side-by-side lanes are still not seen in a live session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, #259 and #257 receipts |
| dicon_serve | `4538284` | API.md `20a0621` (#257); DECISIONS `4538284` |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | #257 |
| speechrelay-play | `6ed35e8` | unchanged |
| speechrelay-control | `ea53dd6` | #217, #218 |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: control 546 vitest with format, lint and
typecheck; docs 191 vitest with format, lint, typecheck and build; core
capacity guard 14 passed (core code unchanged). CI results at close are in the
doctor probe.

## Next session

Size: big, three tasks. No owner input needed to start them.

1. **#259: test two 8-core HEAT4 workers per VM on the fleet, and serve it if
   every gate passes.** Take `sr259-cun`'s parameters, change only
   `workersPerVm=2` and `workerCores=8` (image `cun` unchanged), run
   `what-if`, deploy at ingress 0, open a window. Run two concurrent 600 s
   sessions through the service (`fleet-259/vm-two-sessions.sh` method) plus
   one alone; gates per session: lag slope ≤0.001 s/s, final-minute median ≤
   first-minute + 0.25 s, queue p99 ≤1 s, ≥15% headroom. Check how nginx
   spreads two simultaneous connects across the two workers (#82). If all
   pass, record it as the served layout (DECISIONS, STANDING, core
   `AGENTS.md` "one session per 16-core worker VM", OPERATING_WINDOW); if
   not, restore one 16-core worker. Capacity back to 0, hours reported.
2. **#260: see #252's side-by-side lanes live** in the same window: one
   eight-speaker playground session as a test-login user (`live-checks`
   skill), screenshot the lanes, check copy and download.
3. **#217: real-Postgres evidence for the two remaining items.** In the
   scratchpad, run `embedded-postgres` (LESSONS: signed-in dashboard locally)
   with two `pg` connections: a deletion racing an activation (the user lock
   and marker order), and a proxy that drops the COMMIT acknowledgement at the
   driver. Evidence script in the workspace, not in control's offline tier.
   Close #217 if both hold.

**Safe alternate:** if a window cannot be opened, measure 2×8 in-process on
Slurm: two separate processes pinned to disjoint 8-core sets, each running one
session through the real scheduler (`scheduler-259/sched_ab.py` method).

## Pending owner questions

- None open. **Reminder every session (owner, 2026-09-25): #93 is parked**
  until the owner decides how to serve live traffic.
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217:** the fence is relied on; never promote a control deployment
  older than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No further scan
  or store write is authorized.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session.
- **#41 monitor** watches every window; scaling workers in before ingress
  mails "api down". #248 holds the rest of SR-050, parked on cost.
- **Always-on hosting** is planning only
  (`docs/planning/2026-09-27/n3-249/HOSTING_OPTIONS.md`).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
