## Observed visual problem

The finished result restores the fictional Mara/Jon/Noor transcript demo, How it works and the speaker-limit onboarding immediately below the real transcript/actions. The unconfirmed-result screenshot shows the real speaker output followed by another conversation with different names. That makes the page longer and weakens the distinction between the user's result and the site's example. It also repeats instructions to sign in/start/finish after those actions already occurred.

Source: page.tsx passes RecordedTranscriptReplay, HowItWorks and SpeakerLimitNotice as staticSections; playground.tsx explanations are hidden only while active && phase !== idle, so they return whenever the session ends. This is distinct from #297's correctness of an incomplete outcome.

## Intended placement and content

Keep the demonstration and introductory instructions in the pre-start experience. When real results exist, show the session outcome/length, real transcript, relevant completeness/storage notes, export controls and next-session/history navigation. Omit the fictional replay from this finished-result surface. Keep optional help reachable without placing beginner onboarding in the normal result reading path. The footer/legal links and already-approved disclosures remain available; no legal wording change. Preserve an appropriate explanation/retry path when a session fails before any speech.

## Owned paths and acceptance

play src/app/page.tsx, playground.tsx and static-sections.tsx only if needed; existing result/render/e2e tests. Required widths: idle still has its sample/help; active capture still focuses on output; normal finished, interrupted, unrecorded and stored results do not present the fictional conversation as another result. No-speech/refusal states retain useful next steps. Restart restores the appropriate introductory view. Inspect reading order and keyboard access, and preserve server-rendered introductory content/SEO rather than duplicating it into a new client component.


## Scope and verification

Visual/content improvement, owner-free, not a newly discovered runtime bug or a new release gate. Priority P3 under the existing queue definitions; status:ready. Audited play `bab5dad387f0fd041c7cc7d872b9153007449072`. [Inspected rendered evidence](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit/screenshots) and [source layout](https://github.com/adnan-azmat/speechrelay-play/blob/bab5dad387f0fd041c7cc7d872b9153007449072/src/app/playground.tsx). These are actual components with local fixture state, not live customer sessions.

Read owning AGENTS, SpeechRelay UI skill and Transcript principles. Plan the idle/live/finished hierarchy briefly, implement with existing type/spacing/color/control tokens, and critique screenshots at 375/768/1440px plus keyboard/focus evidence. Preserve all eight speaker labels plus neutral unknown, provisional/gap/correction feedback, quota and microphone warnings, storage/export truth, pre-start approved consent and privacy/retention wording, legal footer and bounded rendering. Do not rewrite legal copy, hide exceptional speaker states or edit vendored design files. This changes layout/presentation only, not recording, retention, access, backend or model behavior. Coordinate changes to playground.tsx/page.module.css sequentially with #284/#290/#295–#298. Existing functional defects remain separate acceptance, not duplicated here. Run focused rendering/browser tests and normal repository checks before landing.


Applicable SpeechRelay UI references: flow-planning.md, responsive-adaptation.md and screenshot-critique.md; use copy-clarity.md for changed labels and failure-states.md for capture/result/navigation state changes. Read them under `.agents/skills/speechrelay-ui/references/` in the workspace.
