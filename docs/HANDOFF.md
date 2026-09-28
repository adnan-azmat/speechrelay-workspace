# Handoff

Last updated: **2026-09-28** (UTC; twentieth session: #217 fixes and tests,
#218, #255, #257 closed; then, on the owner's goal, #259 closed with two HEAT4
sessions per VM served as 2×8, and #260 seen live).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 20 on #217 (`status:review`), #218, #255, #257,
#259, #260 (closed), #82 (now `status:ready`), #261 (new).

- **Two HEAT4 sessions per VM are served (#259, closed).** Owner goal: "two
  sessions per vm heat4 and n3 (f32 if possible)". Two 8-core workers per
  F16als_v6, one session each, N3 fp32: image `cup` (core `1cdc2ba`),
  deployment `sr259-2x8-cup`, capacity 0; template defaults 2×8 (core
  `247ef37`). Fleet test 11:44–12:08Z (24.0 min, about $0.27, closed): two
  concurrent 600 s eight-speaker sessions through `api`, one per worker, lag
  p50 0.75/0.77 s, p99 1.11/0.89 s, slope ±0.0001 s/s, queue delay ≤0.1 s,
  42–43% headroom; every REVIEW-3 gate passed (AZURE_VALIDATION §37,
  workspace `docs/planning/2026-09-28/fleet-2x8/`). Code cuts were not the
  answer (`engine-259/`: at most 2–3%); the layout was.
- **#252's lanes seen live (#260, closed):** one eight-speaker playground
  session, seven speakers, a side-by-side stretch at 1440/768, stacked at 375
  (`lanes-260/`).
- **Key store (control `ea53dd6`, live):** repair revokes longest-due first
  (#218 closed); a deletion whose store revocation failed is carried on by the
  sweep; token-route failure boundaries tested with no-secret checks. #217
  stays in review for a driver-level COMMIT proxy and two-connection locking.
- **Docs protocol pages give per-engine speaker scopes, counts and modes**
  (core `20a0621`, docs `e581f2a`; #257 closed).
- Owner: N3 stays fp32 (#255 closed).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, #259/#257/#260 receipts |
| dicon_serve | `247ef37` | API.md `20a0621`; DECISIONS `4538284`, `7a39789`; 2×8 `1cdc2ba`, `247ef37` |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | #257 |
| speechrelay-play | `6ed35e8` | unchanged |
| speechrelay-control | `ea53dd6` | #217, #218 |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core 855 passed / 16 skipped, ruff, deploy
assets 62 PASS; control 546 vitest with format, lint, typecheck; docs 191
vitest with format, lint, typecheck, build. CI results at close are in the
doctor probe.

## Next session

Size: big, three tasks. No owner input needed to start them.

1. **#82: let nginx retry a full worker.** With one session per worker, two
   simultaneous Starts can land on one worker and one is refused while the
   other is idle. Refuse at the WebSocket handshake with HTTP 503 when the
   worker's session slot is taken, and add `proxy_next_upstream error timeout
   http_503` with two tries to the ingress config; unit-test both, then prove
   a simultaneous two-connect burst live (both admitted, one per worker).
   Needs a new image and a worker-tier deploy (standing, ingress 0).
2. **#261: soak two concurrent 3600 s sessions on 2×8** in the same window as
   #82's live check if possible (about $0.75 for 65 minutes).
3. **#217: real-Postgres evidence** for the driver-level COMMIT proxy and
   two-connection locking (`embedded-postgres` in the scratchpad, two `pg`
   connections; evidence script in the workspace), then close if both hold.

**Safe alternate:** if no window can be opened, do #82's code and #217, and
leave #261 for the next window.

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
