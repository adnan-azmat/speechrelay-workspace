**Source:** `src/lib/transcript.ts:180-185` makes no turn for an empty append;
`:219` therefore loses the position of an open-word-only partial. `:402-415`
attaches that word to the speaker's previous committed turn. The same blocks
feed copy/download through `src/app/playground.tsx:149-169`.

**Measured reproduction:** speaker_0 revision 1 at audio_end_s 1 commits
“Earlier answer.”; speaker_1 revision 1 at 5 commits “Later reply.”; speaker_0
revision 2 at 9 has stable prefix 2, appended [], open_word “Return”. Output is
“Speaker 1 / Earlier answer. Return” followed by “Speaker 2 / Later reply.”
The currently arriving word appears in an old passage above the later reply.
Then revision 3 at 10 with stable prefix 2, appended [“Returning”], open_word
“again” creates a new third turn, and the open word jumps from the old passage
to that third turn. Times are deliberately farther apart than the accepted
overlap heuristic; this is an ordinary returning speaker, not overlap policy.

**Outcome:** show the returning speaker's provisional word where that speaker
is speaking now, without rewriting the earlier settled turn. Preserve the
provisional word's location when it commits. Unknown speaker should obey the
same ordering and keep its own label. Both exports should follow the same
defined current conversation order and retain the provisional-word note.

**Owned scope:** `src/lib/transcript.ts`, tests/transcript.test.ts, and
e2e/transcript.spec.ts or transcript-semantics.spec.ts; UI rendering/export only
if necessary. Avoid changing overlap thresholds or inventing word timestamps.

**Acceptance/tests:** pure regression for A committed → B committed → A
open-only → A commit, replacement and clearing of the open word, and repeated
open-only updates without duplicate turns. Browser repro at 375/768/1440px,
including following at the tail and keyboard reading of prior turns. Assert
ordered copy/download before and after commitment; unknown and numbered slots
retain all words. Existing overlap fixtures and long-session tests continue
passing. Browser reproduction remains root's gate.



**Root browser evidence:** at audio positions 1 / 5 / 9, the actual rendered turns are Speaker 1 “First earlier answer CURRENTRETURN” followed by Speaker 2 “Second later reply”. CURRENTRETURN belongs to the returning first speaker at position 9, yet appears before the position-5 reply. No overlap is involved. browser-results.json case open-word-order; screenshots/open-word-order.jpg. Include before/after-commit export order in the regression.

## Verification and execution boundary

Root independently reproduced this on the actual audited components at 375/768/1440 px, inspected screenshots and read the source. [Audit, executable fixtures and receipts](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit). Play SHA `bab5dad387f0fd041c7cc7d872b9153007449072`; control SHA `9651bf7c7128d426165c7fe7d9a6b091d67cf716`. These are local browser fixtures, not production sessions or real-account proof.

Owner-free implementation, `status:ready`, no dependency or new owner decision. Preserve the settled Transcript identity, #142 bounded rendering/full export, #252 overlap grouping, and existing auth/storage architecture. No spending, exposure or activation is authorized by this ticket. Before implementation read owning AGENTS.md, reproduce, fix within the owned paths, run relevant focused tests and repository checks, inspect 375/768/1440 px and keyboard/focus evidence. Do not claim a completed download just because it was initiated. Existing deployment/live gates remain in force.
