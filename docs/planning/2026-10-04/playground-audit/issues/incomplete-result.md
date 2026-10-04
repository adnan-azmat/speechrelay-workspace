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


**Additional confirmed screen defect in the same completeness outcome:** `playground.tsx:937–945` manual Stop without final transcript sets done and Session stopped but leaves endedEarly false; `:1166–1175` chooses the heading Session complete. The browser screenshot unconfirmed-result.jpg simultaneously shows Session complete and the explicit warning that final text was not confirmed. Fix this terminal classification as part of preserving truthful completeness through the screen/copy/file; a manual stop must never announce confirmed completion.

**Root downloaded bytes:** all eight speakers and Unknown speaker are exported, but the on-screen incomplete-session warning is absent. The synthetic downloaded files unconfirmed-export-{375,768,1440}.txt contain only speaker text. Browser was explicitly stopped before any session.completed event. This is separate from #290's stale export acknowledgement.

**Additional acceptance:** manual cancellation, disconnect and finish timeout have consistent unconfirmed/early-end headings and exported qualifiers; normal confirmed finish keeps its confirmed wording. Copy and download use the same outcome, all speech is retained and qualifiers cannot be mistaken for spoken text. Test existing terminal heading and actual clipboard/download bytes, including a streaming snapshot and any late terminal callback after cancellation.

## Verification and execution boundary

Root independently reproduced this on the actual audited components at 375/768/1440 px, inspected screenshots and read the source. [Audit, executable fixtures and receipts](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit). Play SHA `bab5dad387f0fd041c7cc7d872b9153007449072`; control SHA `9651bf7c7128d426165c7fe7d9a6b091d67cf716`. These are local browser fixtures, not production sessions or real-account proof.

Owner-free implementation, `status:ready`, no dependency or new owner decision. Preserve the settled Transcript identity, #142 bounded rendering/full export, #252 overlap grouping, and existing auth/storage architecture. No spending, exposure or activation is authorized by this ticket. Before implementation read owning AGENTS.md, reproduce, fix within the owned paths, run relevant focused tests and repository checks, inspect 375/768/1440 px and keyboard/focus evidence. Do not claim a completed download just because it was initiated. Existing deployment/live gates remain in force.
