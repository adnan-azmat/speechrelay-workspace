Three options are published at https://www.speechrelay.online/demo-preview:

- Clean: https://www.speechrelay.online/demo-preview#clean
- Café: https://www.speechrelay.online/demo-preview#cafe
- Riverside: https://www.speechrelay.online/demo-preview#river

www `54e7732` is pushed with green exact-revision CI and successful Production deployment. Each self-hosted synthetic clip preloads muted, with sound, pause and replay. Words follow media time; the two replies overlap. The two unwanted visible labels are absent from these previews. Homepage/shared design and all four consumer pins remain unchanged pending the owner's selection.

Verification: 230 tests, format/lint/types/build, clean-SHA receipt and bundle gate pass. Browser checks cover 375/768/1440 paper/ink, inspected captures, keyboard/focus, decoded signal, timing, pause/replay/mute, single audible player, reduced-motion/no-JS/print. Controlled failure fixtures verify pending-play cancellation, missing audio and retry. Public HTTPS browser playback passes for all three clips with no outside requests. This is authored synthetic media, not live inference or a physical listening test. Evidence: workspace `docs/planning/2026-09-23/audio-demo/`.

Pending owner choice: Which option should replace the homepage example: Clean, Café or Riverside? Recommend Clean because the simultaneous voices are easiest to judge without ambience. Selection is required by the owner's explicit request to choose among online previews. No answer has been received; do not infer one.

Next: record the choice, finalize producer-first with the two-speaker playground limit, and re-pin consumers once. If unanswered, take ready #221 then #215. No legal, storage, access or serving gate changes.
