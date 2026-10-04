# Docs #307, #308, #310 — evidence (session 34, 2026-10-05)

All of this is local: a production build of speechrelay-docs served by
`next start` on 127.0.0.1:3232, read by Playwright Chromium with every
non-local request aborted. Nothing here is a live or production check.

## #307 browser helper (docs `b182bce`)

`tests/quickstart-client.test.ts` runs the displayed source on Vitest fake
timers. Measured there: a 10.5 s + 1 sample chunk and ten one-second chunks
are sent as messages of at most 32000 bytes, byte-identical to the input,
never more than 2000 ms of audio ahead of elapsed time at any send, last
audio at or after 8000 ms, one `stream.end`. A producer yielding 100 ms every
100 ms is sent at exactly 100, 200, … ms. Four of the new tests fail on the
previous source. Rendered copy: `screenshots/quickstart-helper-375.png`.

## #308 WAV script (docs `b507729`)

`tests/quickstart-wav.test.ts`: seven endings (error before and during
upload, 1006 close, `cancelled`, 1000 without completion, no acceptance in
15 s, no completion in 30 s) each print one line, send nothing further,
exit 1 and leave no timer. As a real Node 24.3.0 process with `WebSocket`
replaced by a scripted server: normal completion exits 0 printing the
final; a ten-second upload dropped after its first message exits 1 within
4 s (the previous script was still running at the 8 s kill). The exact
script under Node's real `WebSocket` against a closed local port printed
`connection closed (1002) before the session completed` and exited 1.
Rendered step: `screenshots/quickstart-steps-375.png`.

## #310 spacing (docs `1ba7cd0`)

`capture.cjs <label>` writes `positions-<label>.json` (tops in CSS px at a
900 px tall viewport) and screenshots. `before` is docs `b182bce`, whose
change sits below these measurements; `after` is `1ba7cd0`.

| page | width | h1 | first heading | first code |
|---|---|---|---|---|
| overview | 375 | 237 → 163 (-74) | 493 → 394 (-99) | – |
| overview | 768 | 237 → 163 (-74) | 441 → 343 (-98) | – |
| overview | 1440 | 155 → 129 (-26) | 385 → 335 (-50) | – |
| quickstart | 375 | 237 → 163 (-74) | 562 → 436 (-126) | 902 → 726 (-176) |
| quickstart | 768 | 237 → 163 (-74) | 511 → 385 (-126) | 774 → 598 (-176) |
| quickstart | 1440 | 155 → 129 (-26) | 480 → 402 (-78) | 795 → 666 (-129) |
| streaming | 375 | 237 → 163 (-74) | 816 → 698 (-118) | 1079 → 911 (-168) |
| streaming | 768 | 237 → 163 (-74) | 790 → 672 (-118) | 1028 → 860 (-168) |
| streaming | 1440 | 155 → 129 (-26) | 734 → 664 (-70) | 997 → 877 (-120) |
| errors | 375 | 237 → 163 (-74) | 723 → 605 (-118) | 986 → 818 (-168) |
| errors | 768 | 237 → 163 (-74) | 657 → 538 (-119) | 894 → 726 (-168) |
| errors | 1440 | 155 → 129 (-26) | 641 → 571 (-70) | 904 → 784 (-120) |

The `1ba7cd0` commit message says the first heading moved "99-175px at
every width"; that figure was not computed. The table above is the
measurement: 98–126 px below 64rem, 50–78 px at 1440.

At 320 px (1280 px at 400% zoom) five pages scrolled sideways before the
change, by up to 85 px (batch), from long inline code; after it none of
the eleven pages overflows at 320, and the four captured pages do not
overflow at 320, 375, 768 or 1440. Every capture: the skip link is
the first tab stop, the topics disclosure opens and closes with Enter and
shows a 3 px solid focus ring, no page errors.

Found and filed, not fixed: #317 (the Streaming lede shows raw backticks;
`screenshots/after-streaming-375-top.png`).
