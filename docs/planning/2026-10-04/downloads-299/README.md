# #299: a failed download keeps the page (session 31)

Before (audit, control `9651bf7`): following "Download transcript" to a JSON
401 replaced Session history with the raw API JSON at every width
(`../playground-audit/recordings-results.json`, `download-401`).

`render.cjs` builds the audit's recordings fixture from the real
`HistoryPanel` and `SessionDetail` (control working tree before #299's
commit), passing `/download` requests through to the network;
`capture.cjs <fixture> shots <port>` serves it, answers the download route
with Playwright routes, presses each link with the keyboard (focus, Enter),
and writes `shots/*.png` and `shots/results.json`.

| case (each at 375/768/1440 px) | observed |
| --- | --- |
| history, transcript 401 | page stays on `/dashboard/sessions/`; alert "Your sign-in has ended, so nothing was downloaded. Sign in again to come back here." with `/signin?callbackUrl=%2Fdashboard%2Fsessions`; focus stays on the link (solid outline) |
| history, audio 503, Enter pressed twice while the request is held | one request; `aria-disabled="true"` while busy; alert "The download could not be prepared. Nothing was downloaded; try again." |
| history, successes | transcript saved as `fixture-session.txt` with the route's bytes; audio asked with `link=1`, then saved from the signed https URL as `fixture-session.wav`; no alert, page unchanged |
| session page, JSONL 404 | alert "This recording is no longer available…" after the link's own description; focus stays on the link |
| session page, audio link stalled (1440 only) | settles as "could not be prepared" after 20.1 s (the dashboard's 20 s bound) |
| player fallback, audio 404 | the player's "could not be loaded" alert offers "download the audio", which answers "no longer available" in place |
| page errors | none |

Fixture evidence only: no production download was failed. Successful audio
remains a 60-second single-blob signed link, now read as JSON by the page
(`?format=audio&link=1`) and still never proxied; the player keeps the 303.
Remaining: the player fallback's message is a `role="alert"` inside the
player's own alert paragraph, so a screen reader may announce the paragraph
again; no screen reader was run.
