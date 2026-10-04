# #314 — the playground as Prepare, Live and Result (session 33)

speechrelay-play `355f81e` (children #300, #301, #302). Before: play `5fe130e`.
All evidence here is **fixture evidence**: a local production build on :3100
with the e2e fake socket and stubbed control API. No worker, token, storage or
OAuth path was exercised, and no live production session ran.

## State map

| view | phases | what leads |
| --- | --- | --- |
| Prepare | idle, checking, requesting mic, connecting; refusals with no words (sign in, at capacity, service unavailable, error) | introduction, disclosures, account/allowance gate, Start (one primary), labelled example, help |
| Live | streaming, finishing | one session bar (state, clock, meter, Finish primary, Stop), compact speaker key, conversation; exports "so far" and the delay detail are secondary |
| Result | done, unconfirmed, or any ending that left words | outcome heading (focused), completeness and storage notes, keep actions, conversation, Clear (secondary, last), dashboard link, help folded into "How the playground works" |

The page column stays the card's 47.5rem (owner, 2026-09-24: header, card and
footer share both edges), so wide screens get the same single column rather than
a side panel. The transcript section is the same element from Live to Result.

## Measured

`journey.cjs before|after` drives prepare (signed out, signed in, exhausted) →
live (two speakers, then eight plus unknown with detected/refused statuses) →
Finish → result → Clear, plus recorded, no-speech and stopped results, at
375×812, 768×1024 and 1440×900 with reduced motion. Screenshots:
`screenshots/before/` and `screenshots/after/`; rows in `before.json`/`after.json`.

- Top of the first transcript words in a two-speaker live session:
  375 px 715 → 585, 768 px 555 → 460, 1440 px 556 → 462. At 375 the eight-speaker
  key took eight rows of chips before (words below the first screen) and two to
  five rows of names after.
- No horizontal page scroll at any width (`scrollWidth` = viewport).
- Filled controls per view (e2e `views.spec.ts`): Live `Finish session`;
  unrecorded result `Download transcript`; recorded result none.
- Keyboard after Finish: focus on "Session complete"; Tab → Download → Copy →
  Conversation → Clear transcript and start over → Open dashboard → How the
  playground works; every stop drew the focus ring. Clear returns focus to
  Start microphone. Recorded: Tab from the heading reaches View in session
  history first.
- Reading position: scrolled back 120 px in Live, Finish, completed → the same
  element, `scrollTop` still 120. Forcing the section to remount (`key={view}`)
  fails the test.

## Acceptance, item by item

- Cold visitor knows what to do before Start: met (Prepare screenshots; one
  primary; disclosures before Start, wording unchanged).
- Active visitor primarily sees the conversation: met (first-word figures above;
  `live-eight-375`).
- Finished visitor sees how to keep the result before clearing: met
  (`result-*` screenshots, e2e order in `results.spec.ts`).
- Signed-out / signed-in / exhausted entry, one/two/eight/unknown speakers,
  detected and refused statuses, no-speech, stopped (unconfirmed), recorded and
  unrecorded: captured. Long sessions, overlap lanes, paused window, quota,
  drain, finish timeout and lost input are covered by the existing e2e suite,
  which passes unchanged except for the three order assertions updated for the
  new layout.
- History on/off/unknown before Start: the account check does not report the
  storage setting, so Prepare keeps the approved disclosure ("kept … unless you
  choose a different period or turn storage off in your dashboard"). The setting
  is known only from the token, and Result reports it.
- View changes do not remount capture, reconnect, discard words or issue a
  token: only the render tree changed; lifecycle code is untouched and the
  lifecycle/recovery unit suites pass.

## Gaps

- No live production session has exercised the new views.
- Zoom was not checked separately; the 768 px captures stand in for 200 % at
  1440 px only approximately.
- Speakers that never receive `speaker.update` show "Voice detected", as before
  this change.
