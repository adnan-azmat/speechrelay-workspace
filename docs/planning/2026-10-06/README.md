# Session 41 evidence (2026-10-06)

## #330 and #332, local build (`play-330-332/`)

`capture.cjs` against play's e2e build (origins `*.example.test`, account route
stubbed), at 375/768/1440, signed in and out, home page and `/no-such-page`.
`report.json` holds header and footer text, the sign-in line count, account
requests (1 on every page) and a 12-stop Tab walk at 1440 (every stop drew a
ring). Header text is empty at 375/768 because it folds behind Menu.

## Live on production (`live/`)

`live.mjs` (after `live.mjs login --as exempt` from the live-checks skill),
play at speechrelay-play `31bed19` and www at speechrelay-www `5a1a19e`, no
fleet window (play shows its "unavailable" state):

- **#330:** "Sign in with Google or GitHub to start." is on play's home page
  signed out (1) and absent for the test user (0) at every width; the consent
  paragraph follows word for word.
- **#332:** `/no-such-page` header: "Sign in" signed out; "Test user,
  Recordings, Dashboard, Sign out" signed in (Menu at 375/768, which returns
  focus to Menu on Escape); the footer agrees; one account request per page.
- **#331:** www and play both render question=mara, cafe=jon, river=noor and
  load `/audio/conversation-cafe.mp3`; both serve the same bytes (59804 bytes,
  sha256 prefix `7d4890868f55c53a`); the old playground file answers 404.
  `replay-timing.mjs` sampled the replay with sound on every 100 ms
  (`replay-timing.json`): on both sites Mara speaks 0.7–1.7 s, Jon from
  2.6 s, Noor from 3.2 s, both until 4.5 s, Noor until 5.3 s, matching the
  cue set within the sampling step.

No page scrolled sideways (`scrollWidth` equals the viewport everywhere).
