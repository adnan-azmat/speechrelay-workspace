# Handoff

Last updated: **2026-09-28** (UTC; twenty-second session. Its local date was
2026-09-29, which names its evidence folder `docs/planning/2026-09-29/`.
#261, #87, #29 and #99 closed; the owner chose the #45 restore drill and a
history UX review for next).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 22 on #261, #87, #29 and #99 (all closed) and on #45
(now `status:ready`). New issues: #263 (blocked to 2026-10-07), #264
(blocked), #265, #266 and #267 (ready).

- **#261 closed.** Two concurrent 3600 s HEAT4 sessions on 2×8 pass every
  gate with the client on a compute node: lag p50 0.69 s, slope +0.00002 s/s,
  no stall over 5 s (AZURE_VALIDATION §39; `docs/planning/2026-09-29/soak-261/`).
  Worker 0 bumps to 1.5–2.4 s at every 5-minute ship run (#265).
- **#87 closed.** Refusals on all three creation transports, cross-account
  attach identical to an unknown id, admin 403, all live on `cuq`
  (`entitlements-87/`).
- **#29 closed.** Issuance serialises per identity on a real Postgres; the
  lock-free mutation overdraws (`ledger-29/`). Cross-VM redemption is #264.
- **#99 closed** on an audit of every acceptance item. The blob-version
  cleanup residual is #263.
- Window 16:56:55Z–18:10:15Z (1 h 13 min, about $0.83), closed ingress
  first, probe closed: pass. Capacity 0/0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, `docs/planning/2026-09-29/` |
| dicon_serve | `e5a7064` | `2336ad6` soak client records session ids; DECISIONS, AZURE_VALIDATION §39, run-command trap |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | unchanged |
| speechrelay-play | `6ed35e8` | unchanged |
| speechrelay-control | `ea53dd6` | unchanged (#29 evidence ran against it) |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core ruff, text hygiene, docs-capacity and
governance tests (31 passed). The full core suite was not rerun (only a script
and docs changed); CI results are in the doctor probe.

## Next session

Size: medium, four tasks. #45 needs the owner's Neon key file; the other
three need nothing from the owner. #265, #266 and #267 share one fleet window
(about $1).

1. **#45: restore drill on a throwaway Neon branch** (owner, 2026-09-28;
   DECISIONS entry of that date). Read the key from
   `~/.config/speechrelay/neon` into `NEON_API_KEY`, never printed; if the
   file is missing, ask the owner and do the others first. One branch of
   production at a past point in time. Time the restore. Read-only checks:
   migration level, row counts, and ledger/grants against one read-only
   `scanKeyInventory`. Write the runbook from what ran, then delete the branch
   and confirm it is gone. Nothing else in Neon.
2. **#265: ship units without the model stack.** Import the pipeline lazily
   in `dicon_serve/cli.py`; measure one ship run's CPU before and after; keep
   `--tmpfs /tmp`. New image through CI publish, worker-tier deploy at ingress
   0 (what-if against `sr82-cuq` first). In the window, `host_sampler.py`
   must show no worker-0 bump at ship times.
3. **#266: worker log capture keeps both containers.** One run-command per
   container, large output fetched in pieces, totals first; prove it in the
   same window by comparing line counts.
4. **#267: production-grade UX review of stored sessions** (owner request).
   Record → history → detail → download → delete → retention, with the
   `speechrelay-ui` and `live-checks` skills, inspected screenshots at
   375/768/1440 px and keyboard/focus checks, one live session in the same
   window, and fixes for routine defects. Brand, legal and consent wording go
   to the owner.

**Safe alternate:** without the Neon key file, do #265, #266 and #267. With no
window possible, do #265's code and local measurement, #266's code, and
#267's plan and fixture-based critique, marked as not live.

## Pending owner questions

- None open. **Reminder every session (owner, 2026-09-25): #93 is parked**
  until the owner decides how to serve live traffic.
- The owner saves the Neon API key to `~/.config/speechrelay/neon` (mode 600)
  before the next session (agreed 2026-09-28).
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217's fence** is relied on: never promote a control deployment older
  than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No store write is
  authorized; #45's grant allows one read-only listing only.
- **Rollback:** `cup` (image before `cuq`) with the same template; the older
  chain is in `dicon_serve/docs/OPERATING_WINDOW.md`.
- **#264:** two sockets on one token on different worker VMs each get a
  session; not possible with one worker VM.
- **#263:** observe the blob-version cleanup from 2026-10-07.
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
