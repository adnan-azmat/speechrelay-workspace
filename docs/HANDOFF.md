# Handoff

Last updated: **2026-10-04** (UTC; owner-requested production engineering audit).
The production audit produced fourteen owner-free issues, #281–#294. A second
playground/recordings pass with two Sol medium lanes and independent browser
proof added five ready P2 tasks #295–#299 and extended #291 recovery criteria.
A further look/feel/content critique added five ready P3 enhancements #300–#304.
No product fix or deployment was performed in these passes.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

The audit itself changed no product HEAD. The four audited site HEADs remain
unchanged. A separate implementation session has #281/#282/#283 in progress
and control changes at the final snapshot; core has advanced separately.
Preserve that work. The table
below records the preceding audit baseline, not completion of those fixes.

| Repository | Audited HEAD | Result |
| --- | --- | --- |
| workspace | this audit record commit | report, repros, receipts, screenshots and handoff |
| dicon_serve | `3194b96` | 867 fast-tier tests passed, 16 skipped |
| speechrelay-control | `9651bf7` | 563 tests and production build passed |
| speechrelay-play | `bab5dad` | 302 tests; production build and 62 fixture e2e passed |
| speechrelay-www | `bf8541a` | 249 tests and production build passed |
| speechrelay-docs | `e581f2a` | 191 tests and production build passed |
| speechrelay-status | `904dfff` | 92 tests and production build passed |

The initial doctor found the previous next tasks #279/#278/#196 already closed.
Their final comments and source supersede the old handoff. Core AZURE_VALIDATION
§45 records image **cuy**, source `6d31920`, deployment `sr278-cuy`, the ingress
failover and idle-word fixes, and a closed window with capacity 0/0 and probe
closed. This audit performed no fleet query/window; recorded state is not fresh
live proof. Rollback uses the matching image's own template (core AGENTS).

Fresh local UI audit: ten page surfaces at 375/768/1440, coherent layout,
no measured overflow or console errors, visible skip-link focus, keyboard
header disclosure behavior. Control and backend failures use local fixtures;
no live-account or storage mutation. Deterministic added negative tests expose
four UI/helper failures while existing tests pass. Core/control direct probes
reproduce the additional source defects. Concurrency probe models a schedule;
it is not real two-client Postgres proof. Full scope and limits:
[production audit](planning/2026-10-04/production-audit/README.md).

GitHub Actions remains **billing-blocked** for core/control/play (jobs refused
before tests); www/docs/status latest default-branch CI is green. Local checks
are fresh evidence, not CI proof. Vercel deploys were not performed or measured.

## Next session

Size: big, three owner-free engineering tasks. Finish each before starting the
next; core tasks share runtime ownership. Follow the standing push/check rules.
Issue bodies contain exact paths, invariants, reproduction and acceptance.

1. **#281 (core, P1): preserve processed usage when queued audio is discarded.**
   Reproduce cancel/engine-failure accounting with the durable model-free probe.
   Separate consumed work from submitted/discarded work; test cancel, shutdown,
   inference failure, normal finish and quota delta after checkpoint. Keep wire
   submitted totals unchanged. Run focused tests, fast tier and core checks;
   perform security review. No model inference on the login node.
2. **#282 (core, P1): expire completed local recordings before retry shipping.**
   Reproduce an expired complete spool directory being retained and uploaded.
   Enforce manifest retention at exact boundaries; coordinate reaper/shipper,
   protect active recordings/usage, and keep local expiry available during blob
   outage. Run content tests, fast tier and core checks; security review. Offline
   implementation is ready; any production rollout follows existing permission.
3. **#283 (control, P1): preserve lifetime consumption through account deletion.**
   Reproduce retained consumed ledger with deleted grants returning zero.
   Reconcile final consumption before finalization and share durable arithmetic
   between display and grant gate; actual delete/recreate, late usage, exhausted
   and partial allowance, repeated cycles and no double count must be covered.
   Run ledger/deletion/key-fence tests, repository checks and security review.

**Safe alternate:** #284 (play, P1) releases the microphone/audio graph if Finish
never receives worklet flush acknowledgement. It is independent and reproduced
locally. Then #285 pool reuse or #291 bounded dashboard requests. Remaining
#286–#294 are ready engineering tasks; follow issue scope, not speculative
commercial activation. Shared account-deletion files should be edited in
sequence, with #283 before #287 preferred.

## Pending owner questions

No owner input needed for the next engineering session.
Existing requests remain separate and unchanged:

- Owner action: clear GitHub Actions billing/spending limit; jobs cannot start.
  After resolution, one CI run on each affected main HEAD provides missing CI
  evidence. Do not rerun while the same billing rejection persists.
- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model. Existing launch-time storage redundancy and database
  history cost decisions remain there; this audit grants no exposure permission.
- Payments/merchant of record #71 stay decided-later.

## Live holds and prior-session evidence

- #263: observe blob-version cleanup **from 2026-10-07**, not overdue today.
- #264: per-key concurrency across worker VMs cannot be verified on one VM.
- #280: matched quality/all-eight identity evidence remains dependent on the
  existing corpus/margin decision. No benchmark or model work ran here.
- #248: hosted observability remains cost-blocked; #41 window monitor stays.
- #9/#91: subscription/commercial hosting holds unchanged.
- #217 projection fence remains authoritative; do not roll control back before
  its activation/revocation fix. No key-store write was made in this audit.
- No Neon grant is open; the second non-production project is left alone.
- CSP rules from #267 and core rollback/storage traps remain in owning AGENTS.
- Existing untracked September 28 efficiency and September 30 ingress/idle
  artifacts predate this audit and were preserved, never staged.

## Durable audit and verification

[Focused playground follow-up](planning/2026-10-04/playground-audit/README.md):
returning unfinished words, paused reading/focus, incomplete results/exports,
mobile word wrapping, download recovery and older-session retry. Focused play
31/control 49 tests passed; history-retry assertion reproduces a missing guard.
Twenty-seven screenshots inspected; range-correct cold timestamp playback works.
Existing P1 next-task order above remains unchanged by these audits.

[Visual and website experience critique](planning/2026-10-04/playground-audit/visual/README.md):
#300 compact live layout, #301 finished-result focus, #302 save/view emphasis,
#303 direct recordings discovery and #304 wide homepage composition. These
P3 enhancements preserve Transcript identity and contain explicit acceptance
criteria. Screenshots support composition findings; #303 is source/flow review,
not fresh signed-in integration proof. No new release or owner gate was added.

[Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
three Sol medium lanes plus root probes produced eight distinct ready tasks
#305–#312: historical quota truth, ended-input recovery, PCM example pacing,
WAV example cleanup, English support at entry, mobile docs spacing, empty
history onboarding and visible effective recording expiry. Fifteen fresh
local captures were inspected; existing docs-example tests 18 passed. Duplicate
scopes were rejected; no product change, live account or deployment was made.
The separate #281/#282/#283 implementation retains ownership and priority;
check its latest issue comments before taking or changing those tasks.

[Current audit and ready issue inventory](planning/2026-10-04/production-audit/README.md).
[Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
[roadmap](PRODUCT_ROADMAP.md), [original specifications](planning/2026-09-22/README.md).
GitHub issues remain authoritative for live task status. Final workspace checks
and the synchronized issue inventory are saved with this audit. Product check
receipts already match unchanged HEADs; no new product receipt is required.
