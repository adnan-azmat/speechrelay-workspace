# Handoff

Last updated: **2026-09-23** (approved Café demo finalized)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest UI follow-up: [final Café receipt](planning/2026-09-23/cafe-final/PUBLICATION.md).
Prior shared demo: [compact demo receipt](planning/2026-09-22/compact-demo/PUBLICATION.md).
Recovery and print verification: [session receipt](planning/2026-09-22/recovery-print/PUBLICATION.md).
The previous [follow-through receipt](planning/2026-09-22/follow-through/PUBLICATION.md)
retains earlier legal/menu/recovery evidence. No production migration, cloud
resource, live account mutation, worker, storage/API activation or legal wording
change occurred.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `30468ff` | Owner Café selection, final approval and preview removal; governance receipt |
| speechrelay-www | `3c639a8` | Approved Café demo; temporary preview route removed |
| speechrelay-docs | `2eada31` | Complete printable code/helper and final shared pin |
| speechrelay-play | `a607527` | Café demo with two speakers and synchronized audio |
| speechrelay-control | `c390608` | Recovery discovery conclusion and final shared pin |
| speechrelay-status | `9ffe803` | Final shared pin; still an undeployed scaffold |

All consumers pin committed producer `389609c`. The later www-only commit removes
the preview route; it does not change the shared files. Check completion and deployment
correlation are recorded in the session receipt; never infer live account or
worker behavior from the offline/browser fixtures. Builds here use the documented
webpack/WASM fallback; native CI is checked separately.

## This session

- **#223 complete.** The owner selected Café, approved the final conversation and
  requested deletion of the choice-only `/demo-preview` route. The homepage has
  three speakers; playground retains two. Longer replies have staggered starts
  and finishes with 1.325 seconds of authored overlap. “Together” and the two
  unwanted labels are gone. Audio preloads muted with sound/pause/replay; words
  follow media time. Three-width paper/ink screenshots and timing, keyboard,
  reduced-motion/no-JS/print/failure checks pass. These are authored examples,
  not live ASR evidence. Final local/public checks are in the linked receipt.
  This owner-directed follow-up did not start #221/#215.

- **#213 discovery complete.** Eleven installed-SDK/offline transport cases,
  three actual-handler cases on disposable private-socket PostgreSQL, sixteen
  prior handler faults and 39 existing targeted tests pass. Independent review
  accepts a negative feasibility result: current interfaces cannot establish
  finite accounting/writer quiescence for terminal erasure. Keep #217/#218
  blocked on bounded validated recovery/inventory, durable cleanup and a reviewed
  quiescence protocol. Do not repeat primitive tests or treat prototypes as
  implemented adapters. No repair or recovery activation landed.
- **#219 docs criterion complete and published.** Local print-only CSS wraps long code,
  expands closed helpers and permits pagination. Screen disclosure/copy and
  source bytes remain unchanged. Three-width print/screens, no-JS helper and
  seven-page PDF checked; all four complete code sources present, no out-of-page
  words. Earlier published legal selector correction remains unchanged.
- **#222 compact demo follow-up.** The owner rejected #220 as still too long and
  explanatory. It is replaced with a short question and two simultaneous replies,
  speaker waveforms and one icon control. Demo disclosure and static/accessibility
  fallbacks remain. Three-width paper/ink review accepted; details and publication
  revisions are in the compact-demo receipt. This follow-up does not start the
  next session's backend work.
- **#221 filed ready** for the independently reproduced diagnostic gap: raw
  SDK entity errors can pass salt/digest and attribution into projection logs.
  Actual generated plaintext remained absent from SQL/status/logs in the test.
  This is a fixture finding, not evidence of a real production leak.

## Next session

Recheck current issue comments, owned-path history and checkouts. Two related
control tasks, with diagnostic safety first:

1. **#221 — bound key projection diagnostics.** Replace raw SDK payload logging
   at the context-specific boundary with allowlisted failure classes. Preserve
   useful unrelated diagnostics and HTTP/projection semantics. Port sentinel
   assertions to the deterministic fast tier; inspect linked callers and run
   independent security review. Discovery evidence is in recovery-print.
2. **#215 — persist bounded history synchronization progress.** Use the reviewed
   `docs/designs/history-continuation.md` and the issue's normative snapshot.
   Review the adapter/schema checkpoint before consumers. Preserve #206/#207,
   storage-off behavior, source authorization, tombstones, and separate SQL
   pagination. Generate/replay additive migration locally against populated
   fixtures; that is not permission to apply it in production. Keep #216 blocked
   until the shared adapter/schema is accepted; #107 stays held.

## Pending owner question

No owner input needed for the next session. The Café choice, final conversation
approval and preview removal are recorded in DECISIONS and #223. Both selected
control tasks are ready. Existing legal/live-account/storage/exposure gates remain;
any eventual production migration needs its own concrete reviewed proposal.

The owner requested a read-only view of future UI/UX work:
[remaining UI/UX queue](planning/2026-09-23/cafe-final/UI-QUEUE.md). It separates
new residual work from implemented features awaiting review; it does not activate
storage or the fleet, or change the next-session ordering.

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
  physical-device/browser criteria. #219 restores legal identity and now also
  completes the docs printable-code criterion (long lines and collapsed helper).
  Other review residuals live in their issues and acceptance-211.md, not an
  owner-only blanket hold. Routine fixture acceptance does not replace live gates.
- #116/#117/#137/#138/#155/#157/#159/#191 remain previously closed. #155's prior
  throwaway waitlist row remains for the owner; this session submitted no forms.
  #118 remains the playground waitlist destination prerequisite. #196 research-only.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md),
[follow-through receipt](planning/2026-09-22/follow-through/PUBLICATION.md),
[current receipt](planning/2026-09-22/recovery-print/PUBLICATION.md).
Current issue comments remain authoritative for live residuals.
