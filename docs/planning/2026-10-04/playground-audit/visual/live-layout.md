## Observed visual problem

The 375px eight-speaker working view keeps the large promotional heading, a separate Finish/Stop row, a separate session strip, Session details, Transcript heading, eight vertically stacked label/status rows, and the open-word legend before the actual words. In the inspected nine-identities screenshot the transcript begins near the bottom of the viewport. The same repeated labels are easier to scan on desktop; mobile should adapt the hierarchy rather than simply stack everything. The fixture shows eight candidate slots; actual admitted/suppressed variants must also be checked during implementation.

Source: page.tsx promotional h1; page.module.css working-state h1 and card padding, .controls, .sessionStrip, .speakerKey; playground.tsx working controls and results key.

## Intended placement and content

Keep the full introductory heading before Start. During capture use a compact session heading, elapsed/mic state and Finish as one coherent controls area; Stop without final transcript remains a clearly secondary action. Keep observed delay in the existing expandable details. Make the speaker key compact enough to scan at eight slots: retain names/shapes, de-emphasize repeated normal-status chrome, and keep candidate/suppressed warnings explicit. The transcript should become the main reading region without adding decorative cards or changing its agreed overlap lanes.

## Owned paths and acceptance

play src/app/page.tsx, playground.tsx and page.module.css; focused existing rendering/e2e tests. Compare one, two, eight and unknown-speaker states at required widths and zoom, including silence, quota/drain and Finish-pending states. Show real words in the initial working viewport for representative content without hiding labels, reducing readable text size or moving controls out of keyboard reach. Preserve one primary action and visible focus. Record before/after screenshots and verify that all eight real speaker.update variants render truthfully. Do not turn this into a sticky-toolbar feature unless the rendered evidence requires it.


## Scope and verification

Visual/content improvement, owner-free, not a newly discovered runtime bug or a new release gate. Priority P3 under the existing queue definitions; status:ready. Audited play `bab5dad387f0fd041c7cc7d872b9153007449072`. [Inspected rendered evidence](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit/screenshots) and [source layout](https://github.com/adnan-azmat/speechrelay-play/blob/bab5dad387f0fd041c7cc7d872b9153007449072/src/app/playground.tsx). These are actual components with local fixture state, not live customer sessions.

Read owning AGENTS, SpeechRelay UI skill and Transcript principles. Plan the idle/live/finished hierarchy briefly, implement with existing type/spacing/color/control tokens, and critique screenshots at 375/768/1440px plus keyboard/focus evidence. Preserve all eight speaker labels plus neutral unknown, provisional/gap/correction feedback, quota and microphone warnings, storage/export truth, pre-start approved consent and privacy/retention wording, legal footer and bounded rendering. Do not rewrite legal copy, hide exceptional speaker states or edit vendored design files. This changes layout/presentation only, not recording, retention, access, backend or model behavior. Coordinate changes to playground.tsx/page.module.css sequentially with #284/#290/#295–#298. Existing functional defects remain separate acceptance, not duplicated here. Run focused rendering/browser tests and normal repository checks before landing.


Applicable SpeechRelay UI references: flow-planning.md, responsive-adaptation.md and screenshot-critique.md; use copy-clarity.md for changed labels and failure-states.md for capture/result/navigation state changes. Read them under `.agents/skills/speechrelay-ui/references/` in the workspace.
