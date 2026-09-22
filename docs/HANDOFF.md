# Handoff

Last updated: **2026-09-23** (three audio previews awaiting owner selection)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest UI follow-up: [audio preview receipt](planning/2026-09-23/audio-demo/PUBLICATION.md).
Prior shared demo: [compact demo receipt](planning/2026-09-22/compact-demo/PUBLICATION.md).
Recovery and print verification: [session receipt](planning/2026-09-22/recovery-print/PUBLICATION.md).
The previous [follow-through receipt](planning/2026-09-22/follow-through/PUBLICATION.md)
retains earlier legal/menu/recovery evidence. No production migration, cloud
resource, live account mutation, worker, storage/API activation or legal wording
change occurred.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `39b9e8b` | Owner synthetic-audio and three-preview direction; governance receipt |
| speechrelay-www | `54e7732` | Three muted audio previews; homepage remains the prior compact demo |
| speechrelay-docs | `5863987` | Complete printable code/helper and shared pin |
| speechrelay-play | `4522e17` | Compact two-speaker demo via shared pin |
| speechrelay-control | `569ff07` | Recovery discovery conclusion and shared pin |
| speechrelay-status | `88975d0` | Shared pin; still an undeployed scaffold |

All consumers pin committed producer `7d49a20`. Check completion and deployment
correlation are recorded in the session receipt; never infer live account or
worker behavior from the offline/browser fixtures. Builds here use the documented
webpack/WASM fallback; native CI is checked separately.

## This session

- **#223 previews ready for selection.** Clean, Café and Riverside live on the
  separate noindex `/demo-preview` page. Each preloads a self-hosted synthetic
  clip, starts muted and has sound/pause/replay controls. Words follow media time;
  two replies overlap. The two unwanted labels are absent in these previews.
  Homepage/shared design and consumer pins remain unchanged until owner selection.
  Three-width paper/ink browser evidence, keyboard focus, reduced motion, no-JS,
  print, decoding, timing, cancellation and audio retry pass. These are authored
  examples, not live ASR evidence. The prior recovery/print outcomes below remain
  complete; this owner-directed follow-up did not start #221/#215.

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

Recheck current issue comments, owned-path history and checkouts. Finish the demo
if the owner has selected an option; otherwise take the two ready control tasks.

1. **#223 — finalize the selected audio demo.** Await Clean/Café/Riverside choice.
   Record the answer in DECISIONS and the issue. Integrate producer-first, remove
   the two visible labels, retain muted preload/sound/replay and accessible static
   fallbacks, preserve the playground's two-speaker limit, and re-pin consumers
   once after verification. Do not treat silence as a choice.
2. **#221 — bound key projection diagnostics.** Replace raw SDK payload logging
   at the context-specific boundary with allowlisted failure classes. Preserve
   useful unrelated diagnostics and HTTP/projection semantics. Port sentinel
   assertions to the deterministic fast tier; inspect linked callers and run
   independent security review. Discovery evidence is in recovery-print.
3. **#215 — persist bounded history synchronization progress.** Use the reviewed
   `docs/designs/history-continuation.md` and the issue's normative snapshot.
   Review the adapter/schema checkpoint before consumers. Preserve #206/#207,
   storage-off behavior, source authorization, tombstones, and separate SQL
   pagination. Generate/replay additive migration locally against populated
   fixtures; that is not permission to apply it in production. Keep #216 blocked
   until the shared adapter/schema is accepted; #107 stays held.

## Pending owner question

**#223:** Which demo should replace the homepage example: [Clean](https://www.speechrelay.online/demo-preview#clean),
[Café](https://www.speechrelay.online/demo-preview#cafe), or
[Riverside](https://www.speechrelay.online/demo-preview#river)? Recommend **Clean**
because the simultaneous voices are easiest to judge without ambience. The chosen
option will be finalized in the shared illustration and the consumers re-pinned.
The owner explicitly requested this selection step. No choice has been received.
If unanswered, keep #223 blocked/needs-owner and take #221, then #215.
Synthetic voices, preloading, initial mute and replay are already answered and
recorded; do not ask again. Existing legal/live-account/storage/exposure gates
remain unchanged. Any eventual production migration needs its own concrete proposal.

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
