# Streaming illustration review

Owner requested an Astra low lane and a fitting design skill. The lane used
SpeechRelay UI flow planning, responsive adaptation and screenshot critique,
within Transcript. Main inspected and integrated only replay component/CSS and
focused tests; no dependency, brand, audio or network additions.

The illustration reveals words in a finite sequence. Mara/Jon overlap shares
one start time; the browser observes identical progressing word opacities and
both speaker signals. Names and rules supplement token colours. Pause/resume
freezes/resumes CSS animations; replay retains keyboard focus. No live region
announces word arrivals. Every word remains once in accessible reading order.
SSR/no-JS/reduced motion and print expose the complete transcript. Marketing
retains three speakers plus the explicit free-playground two-speaker note.

Main inspected complete/overlap screenshots at 375/768/1440 in paper and ink.
The first run exposed caption-label reflow; reserved status/control width and a
narrow stacked caption fixed it. Final built-server checks cover stable geometry,
matching overlap progression, pause after compositor paint, completion, keyboard
activation and Tab return/focus ring, replay, print, no-JS and reduced motion.
Initial dev screenshots caused a test-injected html mode hydration warning;
final evidence was captured on the production build without the dev overlay.

Independent read-only reviewer checked source, main evidence and narrow rendered
captures, reran replay tests (2/2) and typecheck. No blocker; one preference-change
edge was corrected: leaving reduced motion re-observes the figure to make playback
available. Main verified that change against the final build before publication.

Full www suite passed 227/227 after adapting the old raw-HTML sentence assertion
to existing normalized text extraction (words now have spans). No content assertion
was removed. Homepage measured 174.3 kB gzip against the existing 180 kB budget;
no budget changed. Final clean receipts, consumer fixture checks and public
correlation are recorded in PUBLICATION.md. Browser fixtures are not real
microphone, inference, storage or signed-in account proof.
