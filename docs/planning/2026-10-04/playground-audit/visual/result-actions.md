## Observed visual problem

The finished view styles Copy and Download as secondary buttons, then makes Clear transcript and start over the filled primary action. In an unrecorded result the same area explicitly says this is the only copy. The visual priority therefore encourages clearing the work before keeping it. With recording on, View in session history is a small sentence link below the prominent reset action rather than the next destination for the result. This is a layout/action-hierarchy improvement separate from #290's stale export acknowledgement and #297's completeness warnings.

## Intended placement and content

Group the result's keep/read actions immediately with its relevant storage/completeness note. For an unrecorded result, give keeping the transcript the primary position; Copy stays available and clearing stays secondary with an explicit label. For a recorded result, give the history destination a clear place next to export actions, with the existing few-minute availability explanation, without implying the saved copy is already visible. Use at most one primary action in each view. Preserve full exports, restart and current unsaved protection; no new popup or confirmation flow is required by this ticket.

## Owned paths and acceptance

play src/app/playground.tsx, page.module.css; messages.ts only for non-legal interaction copy that actually needs adjustment; focused result/export tests. Inspect unrecorded-unsaved, exported, recorded, no-speech and interrupted outcomes at three widths. A new reader should identify how to keep/read their work before the clear action. Actions remain together, fully labelled and operable with visible keyboard focus; async export feedback does not steal focus or reorder a focused control. Preserve truthful stored-copy timing and all failure/recovery messages. Keep the filled Finish action during capture; this task changes finished-state hierarchy.


## Scope and verification

Visual/content improvement, owner-free, not a newly discovered runtime bug or a new release gate. Priority P3 under the existing queue definitions; status:ready. Audited play `bab5dad387f0fd041c7cc7d872b9153007449072`. [Inspected rendered evidence](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit/screenshots) and [source layout](https://github.com/adnan-azmat/speechrelay-play/blob/bab5dad387f0fd041c7cc7d872b9153007449072/src/app/playground.tsx). These are actual components with local fixture state, not live customer sessions.

Read owning AGENTS, SpeechRelay UI skill and Transcript principles. Plan the idle/live/finished hierarchy briefly, implement with existing type/spacing/color/control tokens, and critique screenshots at 375/768/1440px plus keyboard/focus evidence. Preserve all eight speaker labels plus neutral unknown, provisional/gap/correction feedback, quota and microphone warnings, storage/export truth, pre-start approved consent and privacy/retention wording, legal footer and bounded rendering. Do not rewrite legal copy, hide exceptional speaker states or edit vendored design files. This changes layout/presentation only, not recording, retention, access, backend or model behavior. Coordinate changes to playground.tsx/page.module.css sequentially with #284/#290/#295–#298. Existing functional defects remain separate acceptance, not duplicated here. Run focused rendering/browser tests and normal repository checks before landing.


Applicable SpeechRelay UI references: flow-planning.md, responsive-adaptation.md and screenshot-critique.md; use copy-clarity.md for changed labels and failure-states.md for capture/result/navigation state changes. Read them under `.agents/skills/speechrelay-ui/references/` in the workspace.
