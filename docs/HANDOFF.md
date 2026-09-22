# Handoff

Last updated: **2026-09-22** (reviewed implementation published with owner authorization)

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`. Live task status belongs only in GitHub.

## Baseline and current working trees

The owner explicitly authorized “go ahead push and publish it”. Reviewed product
changes are committed and pushed; no migrations, cloud resources, storage or API
activation were performed. See the [publication receipt](planning/2026-09-22/implementation/PUBLICATION.md)
for exact commits, clean-SHA checks, CI and public evidence. Earlier local-only
reports remain historical evidence, not current deployment status.

| Repository | HEAD | Published work / verification |
| --- | --- | --- |
| workspace | `6f24664` | Portable UI skill; subsequent publication record commit carries this handoff |
| dicon_serve | `a3b2925` | API final/completed clarification and owner decisions; clean receipt; CI pass |
| speechrelay-www | `d56efda` | #210 pricing; 227 tests/25 files; clean receipt; production deployment |
| speechrelay-docs | `21541a2` | #208/#209 executable helper and navigation; 187 tests/25 files; clean receipt; production deployment |
| speechrelay-play | `419f0cc` | #203–#205 startup/layout/failures; 264 tests/23 files, 53 fixture e2e; clean receipt; production deployment |
| speechrelay-control | `bc3d92f` | #206/#207 recovery/storage copy; 404 tests/48 files; clean receipt; production deployment; #212/#213 design docs |
| speechrelay-status | `0fba1fe` | Unchanged, undeployed; historical 91 tests/10 files, not rerun as changed work |

[Implementation review](planning/2026-09-22/implementation/REVIEW.md) and
[reproduction instructions](planning/2026-09-22/implementation/verification/README.md)
separate local, fixture and live evidence. All four changed sites' five required
checks passed on clean committed trees before publication. Core documentation
was pushed before the docs consumer. No product files changed during publication.

Play final first-load: 595.2 kB raw / 184.7 kB gzip against 200 kB. Docs routes:
173.2–174.3 kB gzip against 180 kB. Www pricing: 172.6 kB against 180 kB. Control's
bundle command has no prerendered dashboard routes, so does not measure those.
Local builds use the documented webpack/WASM path; they are not native-SWC CI
proof. Play retains an existing cleanup-hook lint warning. Control build used
`DATABASE_URL=postgresql://replace-me`. No real environment values were exposed.

## This session

The owner requested twelve **Astra low** lanes, in four groups of three. All
returned. The first used the built-in tool; retained threads hit its lifetime
limit, so eleven isolated local Codex CLI lanes used the same requested model
and effort. No more than three lanes ran together. Baseline hash guards protected
existing and concurrent changes; main integrated and independently reviewed.

- #202: provider-independent UI skill, adapted pinned Impeccable prose with
  license/attribution, existing Transcript identity and authority preserved.
- #203: bounded startup and cancellation, including late microphone cleanup.
- #204/#205: contiguous progress/transcript/results, exports before reset,
  no-speech retry, neutral unknown-connection state, bounded attempt reporting.
  Main editorial review compacts intro after recording, preserves initial sign-in
  and data notice, removes stale terminal “still transcribing” text and repeated
  signed-out visual instructions. Shared illustrative example still needs #214.
- #206/#207: uncertain mutations remain honest, bounded readback preserves focus,
  storage-off settings explain future preferences while legacy cleanup remains.
- #208/#209: actual executable docs helper and authoritative final replacement;
  short caller before full native disclosure; evaluator/developer paths before
  operator reference; keyboard/no-JS mobile topics and explicit current marker.
- #210: free playground first with clear CTA; planned API terms and future
  upgrade subordinate, preserving approved price and availability limitations.
- #211: durable per-issue review packet, nine old issues receive precise remaining
  evidence comments. #151 closed after explicit engineering criterion revision;
  original sub-10 kB raw target remains recorded as unmet. No mass closure.
- #212: six actual-code reproduction tests, exact bounded continuation design,
  main security/data-integrity review; #215 ready, #216 depends on #215.
- #213: ten actual-handler failure reproductions and proposed recovery design.
  Main confirmed delayed playground publication can follow completed deletion.
  No token theft/live exploit claim. Conditional-create/tombstone compatibility,
  COMMIT acknowledgement faults and metadata retention remain unresolved.
  #217/#218 remain blocked engineering follow-ups; no repair code implemented.

Nine implementation tasks and #212's design deliverable are accepted. Publication
finishes their local-only handoff; exact issue status is in the central queue.
#211 and #213 retain incomplete original evidence. Agent completion does not
mean all twelve tasks are complete. Main reviewed screenshots at
375/768/1440 and keyboard/focus evidence, with exact coverage in the packet.
All control views were component fixtures; playground sockets/accounts were fake.
No live account, inference, real storage or destructive action was exercised.

## Next session

Do not reimplement #202–#210 or reapply lane patches. Verify current issue
comments and owned-path history before starting. The publication receipt now
provides deployed-SHA correlation and served-helper equality for #211. Shared
producer changes below must be consecutive and consumers re-pinned once at end.

1. **#213 — finish recovery discovery/review.** Exact missing evidence is in
   control `docs/designs/key-projection-recovery.md` and issue comment. Resolve
   application conditional-create/tombstone and commit-fault contracts before
   promoting P1 #217. No serving change or commercial activation.
2. **#211 — finish bounded acceptance evidence.** Use the per-issue packet;
   correlate public deployment SHAs, cover targeted docs anchors/pagers/waitlist
   links and settled menu states. Preserve explicit live/physical-device gates.
3. **#214 — shared conversation illustration.** Authored repeated turns, explicit
   simultaneous overlap, meaningful copy, names plus consistent speaker colour;
   three-speaker marketing variation without implying free playground >2.
4. **#219 — legal print title/date regression.** Narrow shared print chrome
   selector, no legal text edits. Coordinate with #214; one producer commit then
   all consumer repins, not uncommitted or consumer-only design changes.

Take fewer if large. Safe alternate if backend review is occupied: #211 then
#214/#219. #215 continuation is ready scale work after review, #216 blocked on
its adapter/schema. Do not implement #217/#218 from unapproved design drafts.
No task here authorizes enabling storage, API access or live deletion tests.

Milestone exit: published improvements retain green final-SHA checks and public
route evidence; no false
saved/storage/API promise or unresolved startup/result regression. The shared
example/print follow-ups then reach all consumers with exact matching pins.
Backend recovery implementation starts only from resolved interfaces and explicit
negative/concurrency tests. These are separate milestones, not a feature bundle.

## Pending owner question

No owner input needed for the next session. Routine UI acceptance was explicitly
delegated; stronger copy/experience and a better example are recorded in DECISIONS.
Use existing Transcript colours and typography. A proposed new brand, legal text
or commercial/storage activation would need its own concrete owner decision;
none is required for the engineering steps above. Do not ask settled questions.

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
- #180 publication/served-source prerequisite is now verified by #208. #193 has
  verified print defect #219 plus remaining physical-device/browser criteria.
  Other review residuals live in their issues and acceptance-211.md, not an
  owner-only blanket hold. Routine fixture acceptance does not replace live gates.
- #116/#117/#137/#138/#155/#157/#159/#191 remain previously closed. #155's prior
  throwaway waitlist row remains for the owner; this session submitted no forms.
  #118 remains the playground waitlist destination prerequisite. #196 research-only.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[review packet](planning/2026-09-22/implementation/acceptance-211.md) and
[implementation review](planning/2026-09-22/implementation/REVIEW.md).
Follow-ups #214–#219 are synchronized with full specifications centrally;
local snapshots are evidence, not another live tracker. Public Chromium checks
cover pricing, docs overview/Quickstart and playground at 375/768/1440; all returned
200 with expected new content and no horizontal overflow. Exact served helper
matches tested source; all 11 docs topics support keyboard traversal. Playground
attempt POSTs were blocked for read-only capture; fleet remains unavailable.
Control settings remain fixture-verified, not live-account verified. Firefox/WebKit,
real OAuth, physical phones, Azure and inference remain unverified. Workspace
unit checks: 32 passed. GitHub-probing workspace doctor: OVERALL ok; all six
repository CI checks pass and next issues remain open. See PUBLICATION.md.

Historical pre-audit/concurrent handoffs remain under planning/2026-09-22;
pre-integration-handoff.md preserves their combined text before this rewrite.
No original implementation evidence or release hold was discarded.
