# #237: /signout and the dashboard, live

2026-09-24 session 6, app.speechrelay.online (control `8469af8`, deployed,
which contains `672d1c6`), signed in as the #238 test user. `live.mjs` loads
each page at 375/768/1440, measures the main and footer columns, tabs through
every stop and never submits Sign out. Output: `live.log`, `shots/`.

| page | 375 | 768 | 1440 |
| --- | --- | --- | --- |
| /signout | 16–359 | 16–752 | 340–1100 |
| /dashboard | 16–359 | 16–752 | 80–1360 |

Main and footer share edges at every width; the screenshots show the header
on the same edges. No horizontal overflow and no console errors. Each tab stop
(5–15 per page) shows a focus ring. The dashboard keeps the wide column its
tables need, centred.
