# #167: the signed-in dashboard under Slow 3G, live

2026-09-24, app.speechrelay.online (control `564594d`, deployed), signed in
from the owner's saved session file, headless Chromium on the login node.
`throttled-dashboard.mjs` starts on `/dashboard/settings`, applies DevTools'
Slow 3G profile (2 s latency, 400 kbit/s), clicks the dashboard's own
Overview link and samples the page every 100 ms. Results: `shots/report.json`.

| width | loading.tsx shown | real page | layout shift | overflow | console errors |
| --- | --- | --- | --- | --- | --- |
| 375 | 220 ms | 2168 ms | 0.0055 | none | none |
| 768 | 218 ms | 2188 ms | 0.0019 | none | none |
| 1440 | 227 ms | 2141 ms | 0.0066 | none | none |

The loading page has the same regions as the page that replaces it (tabs,
heading, scope panel, API keys), so only the contents change. Tab from the
top at every width: skip link, wordmark, site nav or Menu, the dashboard tabs,
then the page's links, each with a solid 3 px ring.

The header's "Dashboard" link comes from the shared chrome and loads the whole
document; it too showed the loading page before the real one.

**Not done live:** forcing `error.tsx`. Doing that on production would need a
real fault in the deployed app. The forced boundary was checked on local
production builds on 2026-09-23 (`../2026-09-23/chrome-acceptance/`).

Seen in passing: at 1440 px the header's **Sign out** button renders as a
grey browser-default button, unlike the chrome's other controls (`shots/1440-loaded.png`).
