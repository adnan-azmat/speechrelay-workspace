# Fleet pass, 2026-09-24 session 6 (#240, #189)

Both tiers up 14:22:18–14:37:16Z (14 min 58 s, about $0.17), then capacity 0
with 0 instances; public `/ready` returned 530 afterwards. Worker image `cug`.
One client, short clips: no capacity, latency or accuracy claim.

`pass.mjs` drives play.speechrelay.online as the #238 test user (sign in first
with `../storage-107/proof.mjs <dir> x login`; the cookie lasts about an hour).

- **refuse (#240):** the real page, with `expected_num_speakers` rewritten to 3,
  got `error` `forbidden` (retryable false), then close 4400, 5.6 s after
  Start. The page left the starting state and showed "Unable to continue"
  (`refused-1440.png`). It did not hang. The copy is wrong: "ended before its
  final transcript arrived … (Code 0.)" with Try again, because play maps every
  string error code except `overload`/`not_ready` to 0.
- **record (#189):** a recorded session (25.07 s, 2 finals, `37d0fdcd…`) shows
  "View in session history" linking to `app…/dashboard/sessions`; following it
  opened the signed-in Sessions page (`recorded-1440.png`, `history-1440.png`).
- `worker-logs/`: three `session.completed` `end_of_stream` lines. The capture
  filter omits `websocket.refused`, so the refusal is client-side evidence only.

Two earlier record runs spent sessions without useful audio: the page drops
audio played before its socket opens, so a clip needs about 5 s of leading
silence; and a run whose clip build failed sent no audio at all.
