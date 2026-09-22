# Handoff

Last updated: **2026-09-22** (follow-through review and shared UI publication)

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`. Live task status belongs only in GitHub.

## Baseline and current working trees

See [follow-through receipt](planning/2026-09-22/follow-through/PUBLICATION.md)
for exact commits, checks, deployment correlation and evidence limits. This
session changed recovery design documentation and the shared conversation/print
presentation. It did not migrate data, enable storage/API access, start workers,
submit public forms or exercise real accounts/deletion.

| Repository | HEAD | Work / verification |
| --- | --- | --- |
| workspace | `9ab409d` | Session start; the follow-through record commit carries this handoff |
| dicon_serve | `a3b2925` | Unchanged; existing clean receipt and current CI checked |
| speechrelay-www | `02d05f6` | Three-person illustration and legal print selector; 227 tests/25 files |
| speechrelay-docs | `96273ef` | Shared producer pin; 187 tests/25 files |
| speechrelay-play | `cdbad97` | Two-person illustration and shared pin; 264 tests/23 files, 53 Chromium fixture journeys |
| speechrelay-control | `a011dd7` | Recovery design evidence and shared pin; 404 tests/48 files |
| speechrelay-status | `4071aad` | Shared pin; 91 tests/10 files; undeployed scaffold |

Consumer design/script pins all name committed www `02d05f6`, with independent
byte comparisons. Local builds use webpack/WASM because of the host glibc;
native-SWC CI is separately checked. Control uses the documented placeholder
DATABASE_URL for offline checks. Live environment values were not exposed.

## This session

- **#213 remains partial.** Control `a873d51` documents 16 actual-handler fault
  cases (including rejected and lost-acknowledgement COMMIT), actual worker
  compatibility for a full inert tombstone, six protocol-model interleavings,
  and a real two-client PostgreSQL lock primitive. The model is not an adapter
  test; the lock primitive is not handler concurrency proof. Independent review
  leaves actual adapter retries, handler races, inventory failures, broader
  no-secret assertions and terminal cleanup/accounting quiescence unresolved.
  #217/#218 remain blocked; no backend repair or implementation approval.
- **#211 completed its bounded evidence sweep.** Public GET/HEAD deployment
  evidence, targeted docs links/anchors/pagers/copy and menus at 375/768/1440
  accepted #153, #181, #121 and #122. Those four issues and #211 are closed.
  #179/#177/#167/#193 retain specific mixed live or coverage criteria; no blanket
  closure. Clipboard tests used a stub and unavailable fallback, not native OS
  clipboard proof. Signed-in control and worker inference remain untested.
- **#214 complete.** Repeated named turns with explicit overlap; marketing has
  three speakers and an explicit two-speaker free-playground note. Playground
  has two speakers. Full static text works without JS or motion, once in reading
  order. Independent rendered review accepted paper/ink and play fixture states.
- **#219 legal fix verified; broader docs criterion remains.** Only explicit
  shared site chrome disappears in print. Privacy/Terms/DPA retain title/date
  once, and legal body text matches published content unchanged. Screen keyboard
  checks and Chromium PDFs pass. Docs titles/prose/lists remain readable, but
  long Quickstart code clips on narrow print views and its helper stays collapsed.
  These existing docs rules were not changed by the selector fix. Keep #219 in
  review until the printable-code criterion is resolved; do not claim full print
  acceptance from legal evidence alone. Physical-phone/AT gates stay with #193.

All source review, commands/results, inspected screenshots and PDFs are in
[follow-through](planning/2026-09-22/follow-through/). Playground fixtures prove
browser behavior only. Public checks do not sign in, submit forms or run inference.
A custom-port e2e attempt failed three origin/clipboard assertions; the unchanged
standard-port Chromium suite passed 53/53. No assertion was weakened to pass.

## Next session

Check each issue's latest comments and owned-path history before editing. Do not
repeat the completed acceptance sweep or reimplement the conversation component.
Take these unfinished tasks first (two tasks because recovery is large):

1. **#213 — finish recovery discovery and interface review.** Read control
   `docs/designs/key-projection-recovery.md` at `a873d51` or later and the
   follow-through independent review. Prove actual adapter retry/conflict behavior,
   actual handler scheduling and inventory faults. Define durable cleanup intent,
   accounting quiescence and conditional terminal removal before #217/#218 can
   become ready. Keep worker compatibility and no-secret negative assertions.
2. **#219 — finish the docs printable-code criterion.** The legal selector fix
   is already published and must not be repeated. Reconcile the original
   pin-only consumer scope with this newly confirmed existing docs limitation;
   use the smallest reviewed docs print change or a clearly recorded criterion
   split with its own ready follow-up. Inspect narrow views and actual PDF code,
   including the complete helper; preserve normal disclosure/copy behavior,
   source bytes, legal wording and shared producer ownership.

Safe alternate: **#215 bounded history continuation**, verified open/ready and
reviewed against `docs/designs/history-continuation.md` at `bc3d92f`. Its adapter/
schema checkpoint needs engineering/security review before consumers. Additive
migration generation/testing is local work, not permission to run it in production.
Keep #216 blocked on that adapter/schema, and preserve #107's storage hold.

## Pending owner question

No owner input needed for the next session. The remaining decisions are ordinary
engineering review and evidence work. Existing brand, legal, live-account,
storage/access and deployment gates remain authoritative. Ask only if a concrete
proposal actually needs a new reserved decision; do not ask settled questions.

## Live holds and prior-session evidence

- #107 remains held. Read-only public health now reports schema expected/applied **15**;
  the prior `0014` note is stale. This session performed no migration. Storage is not enabled
  and `store_content` refuses it. #172/#108/#132 and #143 dashboard half remain
  under the same gate. Legal edits, CRON_SECRET, monitored-mailbox confirmation,
  owner-driven independently signed-in OAuth and release receipt keep their rules.
- #87 remains P0/blocked on deployed worker verification; do not broaden it into
  serving work. API access remains closed. #93 release bar is not silently changed.
- #201 Finish, #142 long-session and #189 finished-session handoff still need the
  already specified live running-fleet evidence. Do not start the fleet for them.
- #173 was implemented/pushed/deployed at control `3b1ba2e`: one key inventory,
  row-local actions, local dates and long-label wrapping; historical 381 tests/47
  files and clean receipt. Explicit signed-in keyboard pass waits on #107.
- #182 was implemented/pushed at status `0fba1fe`, not deployed: explicit
  no-source/unobserved states and separate incident history. Its prior 91-test
  receipt/three-width evidence is preserved; current local keyboard acceptance
  is still separate. Do not substitute pre-#182 audit screenshots.
- #151 was implemented/pushed/deployed at play `f02dbfd`: contemporaneous raw
  route 38,387 → 31,127 bytes, first-load gzip 185.8 → 183.7 kB; historical 232
  tests/43 fixture e2e. Original <10 kB raw failed. #211 explicitly adopted the
  measured purpose-based criterion and closed it; do not repeat the split.
- #180 publication/served-source prerequisite is now verified by #208. #193 retains
  physical-device/browser criteria. #219 restores legal identity; its broader docs
  printable-code criterion remains open (long lines and collapsed helper).
  Other review residuals live in their issues and acceptance-211.md, not an
  owner-only blanket hold. Routine fixture acceptance does not replace live gates.
- #116/#117/#137/#138/#155/#157/#159/#191 remain previously closed. #155's prior
  throwaway waitlist row remains for the owner; this session submitted no forms.
  #118 remains the playground waitlist destination prerequisite. #196 research-only.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[prior publication](planning/2026-09-22/implementation/PUBLICATION.md), and
[current publication](planning/2026-09-22/follow-through/PUBLICATION.md).
Current issue comments are authoritative for live residuals; evidence snapshots
are historical, not another tracker. Final workspace tests: 32 passed. GitHub-probing doctor: OVERALL ok; all six
product checkouts clean and synchronized, valid receipts and green CI. The four
production deployment records match their pushed site SHAs. Exact receipts and
CI/deployment records are in the current publication receipt. Earlier handoffs and original implementation evidence remain
under planning/2026-09-22; no release hold or original evidence was discarded.
