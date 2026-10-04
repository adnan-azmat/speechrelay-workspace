# #315 — Recordings as a primary destination (session 33)

Children: #303 (reach recordings from the playground), #311 (first-recording
invitation), #312 (effective availability date). Revisions: speechrelay-www
`58f1745` (shared `AccountSignedIn` gains `links`), speechrelay-play and
speechrelay-control re-pinned to it; control and play commits are named in the
issue comment. Before: control `c3ccfc6`, play `355f81e`.

Evidence here is **fixture evidence**. `recordings.cjs` bundles control's real
`DashboardNav`, `HistoryPanel` and `SessionDetail` inside the shared chrome and
serves them on :3237 with fixture rows (no database, storage, sign-in or Azure).
The `before` run used a worktree of control `c3ccfc6`. Play's header link is
covered by its Chromium e2e (`account.spec.ts`). No live production account
walked this journey in this session.

## Route map

| route | before | after |
| --- | --- | --- |
| play header, signed in | name, Dashboard, Sign out | name, **Recordings**, Dashboard, Sign out (signed out: no Recordings) |
| play result, recorded | "View in session history" sentence link below Clear | "Open Recordings" beside Download/Copy, under "It appears in Recordings a few minutes after the session ends." |
| control nav | Overview, Usage, Sessions, Settings; nothing marked on a session page | Overview, **Recordings**, Usage, Settings; Recordings marked on the list (`page`) and on each recording (`true`) |
| `/dashboard/sessions` | h1 Sessions, h2 Session history | h1 Recordings with a lead, h2 All recordings |
| list row | time, Audio, Kept for, five equal links/buttons | time in the output face; Audio, Kept (transcript and audio / transcript only / audio only), Available until (server date) or Kept for when absent; **Open transcript** as the row's one control, then downloads and Delete as a smaller group |
| confirmed empty | "No sessions stored yet." + Check again | "No recordings saved yet.", when a session appears and when it would not (history Off), Open the playground, Check again |
| `/dashboard/sessions/<id>` | Back to session history; Audio, Transcript, Downloads, Details, Delete stacked | Back to recordings **returns to that row** (`#recording-<id>`, marked with a rule); h1 Recording; at 64rem and wider the player and transcript take the main column and "Keep a copy" (availability date + downloads) and Details sit beside them; Delete stays last |

## Measured (after.json, before.json)

- No horizontal scroll at 375/768/1440 on list, empty or detail.
- Current section: before `["Sessions"]` on the list and `[]` on a recording;
  after `["Recordings"]` on both.
- Back link: before `/dashboard/sessions`; after
  `/dashboard/sessions#recording-rec-4`, and at 375 px the row is at the top of
  the viewport (`rowTop` 0). At 768/1440 the whole list fits, so nothing scrolls.
- Keyboard (Tab, recorded in after.json): on the list, nav → Check again →
  the row's time link → Open transcript → Download transcript → Download audio
  → Delete session → the next row, every stop with the focus ring, at all three
  widths. On a recording, nav → Back to recordings → the player (three stops;
  the browser draws the ring on the first only) → the Conversation region →
  each "Play from m:ss, Speaker n" button, Unknown speaker included → the side
  column's Transcript, Transcript data and Audio downloads → Delete session →
  footer: the main column first, then the side column, at 375 and 1440 alike.

## Acceptance, item by item

- Signed-in navigation makes recordings directly discoverable: met (play
  header on every playground state, control nav). Signed-out shows no
  Recordings link (e2e). The label does not promise audio: rows say what was
  kept.
- List leads with identifying facts and an open action, downloads/delete
  secondary: met (screenshots `list-*`).
- Empty/syncing/partial/failed states: only a confirmed empty check shows the
  invitation (`dashboard-requests.test.tsx`); the other notices are unchanged.
- Detail leads with playback and the conversation; availability and exports
  together: met (`detail-*`). Timestamp playback, speaker names/unknown, full
  text, direct-to-storage audio and deletion recovery are unchanged code paths
  and their tests pass.
- Back and another recording keep context: Back returns to the row; native
  Back is the browser's.
- #312: the effective `expires_at` the history query already computes now
  reaches the first page and the detail view; a lowered project retention
  shows the shorter date (loader test: 30-day stored, 7-day project →
  2026-09-14); an older response without it shows the period, never a guessed
  date.

## Live on production (`live.cjs`, `live.json`, `screenshots/live/`)

Read-only, as the exempt test-login user, after control `c831872` and play
`1d2f23f` deployed; no fleet window, no recording made.

- `/dashboard/sessions` at 375/768/1440: h1 Recordings, Recordings is the
  current section, 21 rows, row facts from production data ("Audio 45 seconds,
  Kept Transcript and audio, Available until Oct 30, 2026, 1:45 PM"), no
  horizontal scroll, no console errors.
- Opening the sixth row: h1 Recording, Recordings still current, Keep a copy
  reads "Available until Oct 31, 2026 … Download what you want to keep before
  then." for its recording.
- Back to recordings: URL `/dashboard/sessions#recording-<id>`, the row marked
  and focused and scrolled to the top of the screen at every width. The first
  run (control `5abdab8`) found the row unmarked: Next's client navigation
  never sets `:target`, which the fixture's plain anchors had hidden. Fixed in
  `c831872` and re-checked.
- `play.speechrelay.online` signed in: the header (inside Menu at 375/768)
  has Recordings → `https://app.speechrelay.online/dashboard/sessions`.

## Live capture-to-review walk (`walk.mjs`, `walk/walk.json`, `walk/*.png`)

One fleet window, 17:39:07–17:47:33 UTC on 2026-10-04 (about 0.14 h of both
scale sets, roughly $0.10), closed with both tiers at 0 and the probe
closed. One recorded session as the exempt test user, a 33 s clip (5 s of
silence, then 28 s of the two-speaker `mix_2spk_120s.wav`) as the browser's
microphone, on play `1d2f23f` and control `f3dee2d`:

1. Prepare view; Start microphone.
2. Live view after 18 s: Listening, the clock, Finish; real worker words in
   the first screen at 375 px, two speakers in an overlap stretch.
3. Finish: `session.completed` `end_of_stream`, 2 finals; Result view, focus
   on "Session complete", "A copy is kept in your account. It appears in
   Recordings a few minutes after the session ends.", Open Recordings →
   `https://app.speechrelay.online/dashboard/sessions`.
4. Recordings: the new row (`52829afd…`) appeared 66 s after arriving, "Audio
   29 seconds, Kept Transcript and audio, Available until Nov 4, 2026".
5. Its page: Keep a copy "Available until Nov 4, 2026, 1:44:01 AM … Download
   what you want to keep before then."; 7 conversation items.
6. "Play from 0:04, Speaker 1": the audio played (`paused: false`,
   `currentTime` 6.7 s four seconds later, no media error).
7. Transcript download: `52829afd3c094e8599bae150ba0e60d5.txt`, no failure.
8. Back to recordings: the row marked and focused.

## Gaps

- Not seen live: the history-off result, an empty Recordings list (the test
  user has recordings), and a near-expiry row. They are covered by fixture
  renders and tests only.
- Near-expiry and date-rollover were rendered with fixture dates in one time
  zone (Asia/Kolkata); time zone formatting is the existing `LocalTime`.
- Long labels: start times are the row names and have a fixed shape; the
  64-character-label case belongs to API keys, not recordings.
