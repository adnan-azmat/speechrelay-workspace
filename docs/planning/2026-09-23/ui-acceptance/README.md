# Playground UI acceptance: #197, #174, #176, #188

Fixture evidence, not a live proof. Taken 2026-09-23 against speechrelay-play
`1f37475`, a local production build (webpack/WASM fallback) and the e2e fake
socket and stubbed API routes. `acceptance.spec.ts` is the throwaway spec that
drove it; it was run from `speechrelay-play/e2e/` and removed afterwards.

| State | Result |
| --- | --- |
| #197 unused / part-used / spent | 1800 s and 420 s show "about N minutes of free playground time left" with Start; spent (0 s) hides Start and shows the exhausted sentence once. A signed-out visitor sees no figure. |
| #174 checking | Status reads "Checking that you are signed in…", Start disabled, Cancel start focusable. |
| #176 | Streaming exports read "…so far"; empty completion shows "No speech was transcribed" with microphone advice; close 1011 shows plain copy with "(Code 1011.)" as a footnote. |
| #188 | Strip shows state and 01:05 after a fast-forward; "Session details" opens with Enter; Finish freezes "Session length: 01:05". Reduced motion: 0 running animations. |

Every state: 0 px horizontal overflow at 375, 768 and 1440 px. Every Tab stop
has a visible 3 px solid outline, and the order follows the page.

Copy nit seen, not an acceptance failure: the allowance line starts lower-case
("about 7 minutes of free playground time left").
