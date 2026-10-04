# Playground transcript audit — 2026-10-04

Read-only product audit at play `bab5dad387f0fd041c7cc7d872b9153007449072`.
Read the play AGENTS.md, UI skill, its flow/failure references, design principles,
and the recorded overlap decision. The repository doctor reports clean main
and five passing checks at this SHA. These findings were reproduced against
the actual pure transcript module with Node's TypeScript transform; they are
not live worker or visual proof. Root owns browser confirmation and filing.

Deduplication: read the complete open central queue. In particular, #284 already
covers Finish cleanup; #290 covers exporting early and then losing the leave
warning. Neither proposed finding below duplicates #281–294. Preserve #142's
bounded visible tail and complete exports, #252's overlap lanes and their
defined export order, and #267's recorded-history journey.

## P2 — Preserve the paused reading window when the tail reaches its limit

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

## P2 — Place a returning speaker's open word at the current conversation point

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

## P2 — Keep the incomplete-session warning in copy and download

**Source:** `src/app/playground.tsx:149-169` accepts only transcript and quota
warning; `:1012` passes only those two. On a disconnect, manual cancellation or
Finish timeout, `:1383-1385` renders `TRANSCRIPT_UNCONFIRMED` outside those data.
`src/lib/messages.ts:197-198` says “This session ended before SpeechRelay
confirmed the final transcript. The text shown may not include everything
that was said.” The exported text has
no equivalent qualification when all currently visible words are committed.

**Reproduction for browser confirmation:** unrecorded accepted session; commit
“alpha transcript words” with open_word empty and no gap; send a 1006 close,
or Finish followed by cancellation or timeout. The UI displays the incomplete
warning. Download/copy then yields only speaker label and those three words.
A recipient reading the file cannot tell it ended before confirmation. The
same warning also needs honest wording when exporting during active capture.

**Prior scope:** #201 is closed and explicitly required every ending to answer
whether this is all the text and offer a way to keep it. #165 is closed and
requires useful full exports. Neither addressed exporting the session-level
confirmation qualifier. Existing terminal tests call serializeTranscript with
only the two existing arguments; results browser tests cover open-word/gap
notes, not the distinction between a complete and interrupted export. This
does not duplicate #290, which owns whether a later change restores the leave
warning.

**Owned scope:** `src/app/playground.tsx` serialization/callers,
`src/lib/messages.ts` only if wording needs reuse, focused terminal/export
tests, and `e2e/results.spec.ts`.

**Acceptance/tests:** normal confirmed completion preserves transcript output
without claiming missing text; disconnected, cancelled and timed-out exports
carry a clearly separated SpeechRelay note stating incompleteness. Active
exports identify that they contain the transcript so far. Copy and download
match, preserve every speaker/unknown word and open-word/gap/correction notes,
and do not misattribute the qualifier to speech. Include browser download
contents and clipboard capture for each ending; root browser confirmation is
still pending. Run focused tests and normal checks; inspected viewport/focus
evidence is needed only if on-screen controls or text change.

## Kept out of new tasks

The 1500-word display cap itself, overlap grouping thresholds, per-speaker
lanes, provisional-word styling, complete full-session exports, and the separate
Unknown speaker transcript turn are accepted behavior. No scale, security,
history-activation or heuristic redesign task is proposed. No live connection,
production account action, product edit, commit or GitHub mutation was made.
