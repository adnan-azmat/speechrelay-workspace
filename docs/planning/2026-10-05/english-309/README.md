# #309 English-only statement — evidence (session 34, 2026-10-05)

Local production builds only: www on :3240, and play built with the e2e
test origins on :3100, driven through play's e2e fake socket and stubbed
account API. Fixture evidence; no worker, token or real sign-in.

`capture.cjs` writes `results.json` and screenshots at 375/768/1440.

- www home and pricing (speechrelay-www `ea1b31e`): "English speech only."
  is in the note directly under "Try the free playground" at every width
  (the note is 50–107 px below the button's top), no overflow, the button
  takes a solid 3px focus ring from the keyboard.
- play Prepare (speechrelay-play `d0c05a4`): "Speech is transcribed in
  English only." ends the intro, at y295–301; Start microphone (signed in)
  is at y506–696 and the in-page sign-in button (signed out) at y548–763
  at 375 and 768. At 1440 signed out the script matched the header's Sign
  in link first, so that row's order says nothing; the screenshot shows
  the note above the in-page button. The consent paragraph is unchanged
  and still asserted word for word by `tests/content-policy.test.tsx`.
- play's intro is hidden in Live and Result by the existing
  `data-session-view` rules; Chromium e2e 79/79 on the same build.
