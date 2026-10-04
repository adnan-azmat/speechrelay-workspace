## Observed problem

The actual locally built Playground, using existing socket/audio fixtures, receives speech and then an ended event on its acquired audio track. At 375/768/1440 the track is ended, yet Listening and Finish remain; the AudioContext is running and socket open with no stream.end. Received words remain. The probe stops the synthetic track and explicitly dispatches ended because track.stop() itself emits no ended event. This simulates source loss; no physical unplug/permission revocation or live worker is claimed. See microphone.cjs, microphone-results.json and screenshots/microphone-ended.jpg.

`src/app/playground.tsx` acquisition/capture path installs worklet callbacks but no source-ended listener. Irrecoverable track loss is therefore handled like temporary quiet until user/service termination.

## Intended outcome and owned scope

Detect an ended input during startup/capture, preserve received words and reach a truthful recoverable terminal state using existing bounded finish/cleanup paths. Stop the audio graph and dispose/end the socket appropriately. A new device/session requires a fresh user gesture; no automatic token grant, restart, refund or resume promise. Separate temporary mute/quiet from an ended track. Detach listeners and guard generations so ordinary cleanup and stale callbacks do not become device-failure messages.

Owned: play playground.tsx, existing session/audio lifecycle helpers only as necessary, non-legal messages and focused lifecycle/e2e tests. Coordinate the shared path with #284; do not rewrite that missing flush-ack timeout fix. Reuse #297's completeness classification/export rules. No device picker or capture pause feature.

## Acceptance

Exercise faithful source-ended events before acceptance, during captured speech, while Finish is pending, after normal cleanup and from a stale generation. Check one terminal outcome, kept text, stopped context/tracks, closed/ended socket and cleared handlers/timers within existing bounds. Quiet/temporary mute still work. No auto issuance; retry starts from a fresh gesture. Inspect recovery and focus at three widths; run security review for token/microphone lifecycle. Hardware behavior remains separate evidence if later measured.

## Duplicate check

#164 concerns signal feedback/acquisition errors; #88/#203 cover user cancellation/startup/unmount; #284 concerns a different Finish timeout. The new trigger is loss of an already acquired input, not a repeat of those resource checks.

## Design, verification and boundaries

Owner-free follow-up; use the existing queue priority meanings. This task adds no release gate and does not reopen #93 or commercial/storage activation. Read owning AGENTS, current issue comments, relevant DECISIONS and path history before editing. Preserve Transcript identity, existing privacy/retention/consent wording, truthful access/availability and credential/tenant boundaries. No model, cloud resource, billable action, new dependency or legal publication is required by this scope.

For interface/copy work apply `.agents/skills/speechrelay-ui/SKILL.md`: flow-planning, copy-clarity, responsive-adaptation, failure-states where applicable, and screenshot-critique. Personally inspect affected states at 375/768/1440px, keyboard order/activation and visible focus. Shared design changes originate in www and are re-pinned; do not edit vendored files. Run focused meaningful tests and owning format/lint/type/test/build/hygiene/doctor checks; use the control build placeholder. Playground changes also run the existing fixture e2e. Separate fixture evidence from any required live-account proof, and record deployed versus local state.

Evidence: [additional evaluation](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/additional-evaluation). Audited site HEADs: www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. Root independently checked source, relevant closed/open issue bodies and applicable rendered/probe evidence. No implementation has been performed by filing this follow-up.
