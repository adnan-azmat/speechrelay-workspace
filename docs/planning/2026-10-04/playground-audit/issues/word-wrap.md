## Problem and measured evidence

An ordinary long compound word, Donaudampfschifffahrtsgesellschaftskapitän, and a long URL produce horizontal scrolling inside the prose transcript at 375 px. The German word is visibly clipped in the initial position. This affects both the live playground and saved recordings. The page itself stays at 375 px, so a page-overflow-only test misses it.

Actual local browser dimensions: live Conversation clientWidth 291 px versus scrollWidth 436 px; saved Conversation 341 versus 464. At 768/1440 the same fixture fits. See browser-results.json unbroken-output, recordings-results.json stored-unbroken-output and the inspected corresponding screenshots. No claim is made about the model's frequency of emitting long words/URLs; these are valid arbitrary transcript strings.

## Owned paths and invariants

`speechrelay-play/src/app/page.module.css` transcript turn/open-word layout and `speechrelay-control/src/app/dashboard/dashboard.module.css` transcript turn layout; existing rendering/browser tests. Shared design tokens and vendored design files remain untouched unless a supplier change is actually needed. Preserve exact speech strings and exports, speaker labels/marks, overlap layout, keyboard scrolling and readable measure. Do not truncate speech or insert artificial characters into the copied text.

## Acceptance and checks

At 375/768/1440 and browser zoom, a long compound word, unbroken token and long URL remain fully readable without horizontal Conversation scrolling. Test ordinary turns, overlap lanes and unfinished words, live and saved. Full copy/download bytes remain unchanged and no new page overflow appears. Use narrowly scoped wrapping in the existing layouts; verify actual region dimensions and screenshots, not just document.scrollWidth. Run affected transcript/page tests and the play browser journeys, then normal checks in both repos. Coordinate implementations sequentially; no new capability or brand decision is required.

## Verification and execution boundary

Root independently reproduced this on the actual audited components at 375/768/1440 px, inspected screenshots and read the source. [Audit, executable fixtures and receipts](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit). Play SHA `bab5dad387f0fd041c7cc7d872b9153007449072`; control SHA `9651bf7c7128d426165c7fe7d9a6b091d67cf716`. These are local browser fixtures, not production sessions or real-account proof.

Owner-free implementation, `status:ready`, no dependency or new owner decision. Preserve the settled Transcript identity, #142 bounded rendering/full export, #252 overlap grouping, and existing auth/storage architecture. No spending, exposure or activation is authorized by this ticket. Before implementation read owning AGENTS.md, reproduce, fix within the owned paths, run relevant focused tests and repository checks, inspect 375/768/1440 px and keyboard/focus evidence. Do not claim a completed download just because it was initiated. Existing deployment/live gates remain in force.
