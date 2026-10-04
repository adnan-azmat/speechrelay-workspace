# Structural UI/UX delivery tasks — 2026-10-04

The owner clarified that the next proposals should concern larger UI/UX changes, then approved filing three recommendations: a focused playground workspace, recordings as a main destination, and a dashboard that serves today's free product first. This records that direction and the resulting tasks; no UI implementation, rebrand or deployment was performed.

| Delivery issue | Outcome | Existing sub-work |
| --- | --- | --- |
| [#314](https://github.com/adnan-azmat/speechrelay/issues/314) | Redesign the playground as a focused setup, live conversation and result workspace | #300, #301, #302 |
| [#315](https://github.com/adnan-azmat/speechrelay/issues/315) | Make recordings a primary destination with a coherent capture-to-review journey | #303, #311, #312 |
| [#316](https://github.com/adnan-azmat/speechrelay/issues/316) | Redesign the dashboard overview around today’s free playground and recordings | New overview composition; related #305 |

All three are P3 enhancements, open with status:ready and owning repository labels. #314 and #315 are parent delivery issues with native GitHub sub-issue relationships. Existing children remain intact with their acceptance/evidence and a comment explaining how to deliver them once. #316 owns a different page-level composition; the existing quota-truth correction remains #305. The broader commercial dashboard #34 and API/storage/cost/release holds are unchanged.

## What makes these substantial

The playground task requires a complete preparation → live conversation → result → restart walkthrough with purpose-built state layouts and stable session ownership. The recordings task requires coherent signed-in navigation and a list/detail capture-to-review experience, not just another history link. The dashboard task requires a free-product home with meaningful next actions and honest account context, rather than another button above the same key-led page.

The specifications identify owned paths, boundaries, state matrices, acceptance, responsive/keyboard/focus review and checks. They retain the approved Transcript identity and existing capabilities. They do not add recording search/folders/renaming, local playback capture, an API unlock, a new history service or altered retention. Saved playback remains conditional on available account-owned content; an unindexed result must not look instantly playable.

The source and prior rendered evidence were rechecked against current play 4bdba4d and control b788df5. Earlier screenshots at bab5dad/9651bf7 describe the original composition, not current lifecycle correctness. Subsequent #284/#290/#297/#306 and #291/#292 fixes are explicit regression constraints. No fresh after-redesign screenshots or live navigation proof is claimed during issue filing.

## Organization and continuation

When scheduled, implement #314 → #315 → #316 in related consecutive sessions; preserve the current handoff's rate-limit/JSON/usage/download task order. A child may land independently, or the parent may deliver its children together, but verification is recorded on each and reused. The parent additionally needs the whole-journey review. These are not competing duplicate implementation tickets and child status has not been changed.

Shared navigation files change in www first if extension is needed, followed by one re-pin; local layouts stay local. The recordings task owns app navigation and list/detail composition; the dashboard task owns home content. Coordinate their common control files sequentially. The playground task keeps header changes with the recordings task, avoiding two owners for the same navigation.

Exact final bodies, labels and native child lists were freshly read back into github-verified.json; the hierarchy is also recorded in hierarchy.json. Child-context comments are saved in the corresponding note files. No owner input is needed to start this ready layout work under the existing repository rules. Reuse the README kickoff prompt; its linked records and live issue queue govern continuation.
