# Reproducing the compact demo checks

`browser.cjs`: production www build on loopback 3250; checks both modes at three
widths, screenshots, simultaneous word reveal, keyboard playback, fixed bounds,
preference switching, no-JS and print. Uses existing playground Playwright.

`play-configured.cjs`: playground e2e-configured build on loopback 3254; imports
existing fake socket/account fixtures, checks idle/completed/signed-out states
and no-JS with screenshots at three widths. `pnpm test:e2e` ran separately using
the standard config and passed 53 Chromium journeys. No real inference/account
integration is proved by either fixture runner.

`public-final.cjs`: GET/HEAD-only public browser checks of final demo content,
controls and completion on marketing/playground, plus unchanged printable docs.
`publication-probe.py`: reads exact HEAD, remote, CI and Production deployment
status for the five site repositories; status remains undeployed.

Logs have trailing whitespace and terminal carriage returns normalized for git.
`PUBLICATION.md` carries final results and revision mapping.
