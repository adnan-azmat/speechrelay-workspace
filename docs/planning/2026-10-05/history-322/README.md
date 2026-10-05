# #322: a failed Check again says its failure once

speechrelay-control `e0211aa`, **live on production** (`app.speechrelay.online`,
Vercel deployment for that SHA), signed in as the exempt test-login user.
`check-again.mjs` makes the failures in its own browser only (a held request
past the 20 s client deadline, then a 503); nothing failed on the server.

`check-again.log`, after each press (24 recordings on screen throughout):

| press | status region | alert | focus |
| --- | --- | --- | --- |
| 1, held past 20 s | Could not refresh session history. Showing the last loaded list. | none | Check again |
| 2, 503 | the same sentence | none | Check again |
| 3, let through | Session history checked. | none | Check again |

Before the fix (#320, `stall-refresh-failed-*.png` there) press 1 showed
"Could not check session history." above the same alert.

Screens: `held-failed-{375,768,1440}.png` (the failure, focus ring on Check
again), `recovered-{375,768,1440}.png`. The expired sign-in and the failed
"Load older sessions" paths are covered by unit tests only.
