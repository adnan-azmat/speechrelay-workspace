**Source:** `speechrelay-play/src/lib/transcript.ts:427,436-456` recalculates the
latest 1500 words on every partial. `src/app/playground.tsx:454-457` only avoids
assigning scrollTop when following is false; `:1013-1014` still replaces the
displayed tail. `:1355-1368` keys blocks by their positions.

**Reproduction:** send one ordinary speaker turn with committed words w0 through
w1499, scroll the Conversation region to its beginning, then send a partial
with stable prefix 1500 and appended words w1500, w1501, w1502. Actual module
output begins with w3, w4, w5, w6, w7. Before it began with w0 through w4.
At the beginning of the scroll area the reading anchor is removed regardless
of the unchanged scrollTop. Repeat with short alternating turns beyond the
limit to expose whole-block eviction. Current browser coverage only checks
scrollTop for about 420 words and cannot prove retained reading content.

**Outcome:** rereading stays on the same words while capture continues. Keep a
bounded paused snapshot or an equivalent bounded anchor/window; resume the
latest bounded tail when the reader chooses Jump to latest. Do not solve this
by rendering an unbounded session or changing export fidelity.

**Owned scope:** `src/app/playground.tsx`, pure transcript window support only
if needed, `e2e/transcript.spec.ts`, focused transcript tests if needed.

**Acceptance/tests:** scripted browser session over 1500 words; pause at the
first and a middle visible anchor, append enough new text to cross the cutoff,
and assert the actual anchor words and on-screen position survive (not only
scrollTop). Exercise single long turn and ordinary alternating turns; keyboard
scroll and Jump to latest must work. DOM stays bounded, copy/download contain
every committed word, finalization does not discard the paused context.
Inspect 375/768/1440px and focus evidence. Run focused Vitest/Playwright, then
the normal repository checks. Browser reproduction remains root's gate.



**Root browser evidence:** at every required width, scroll to the beginning of a 1500-word transcript and keep Jump to latest visible. Append three words. scrollTop remains zero but the visible first word changes from word0 to word3. Full download still includes word0 through word1502. Preserve the actual reading content, not merely the numerical scroll position. browser-results.json paused-window-eviction and long-export.

## Verification and execution boundary

Root independently reproduced this on the actual audited components at 375/768/1440 px, inspected screenshots and read the source. [Audit, executable fixtures and receipts](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit). Play SHA `bab5dad387f0fd041c7cc7d872b9153007449072`; control SHA `9651bf7c7128d426165c7fe7d9a6b091d67cf716`. These are local browser fixtures, not production sessions or real-account proof.

Owner-free implementation, `status:ready`, no dependency or new owner decision. Preserve the settled Transcript identity, #142 bounded rendering/full export, #252 overlap grouping, and existing auth/storage architecture. No spending, exposure or activation is authorized by this ticket. Before implementation read owning AGENTS.md, reproduce, fix within the owned paths, run relevant focused tests and repository checks, inspect 375/768/1440 px and keyboard/focus evidence. Do not claim a completed download just because it was initiated. Existing deployment/live gates remain in force.


## Keyboard navigation in the same reading flow

Root activated Jump to latest words with Enter at all three widths. It scrolled to the end correctly, then disappeared and left document.activeElement as BODY. `playground.tsx:1031–1036` scrolls and hides the control without moving focus to Conversation. Extend acceptance: after keyboard activation, focus returns to the focusable Conversation region (with visible focus), so the reader can continue navigating the words rather than restart at page chrome. Preserve pointer behavior and no automatic focus theft on incoming transcript events. See browser-results.json jump-keyboard-focus.
