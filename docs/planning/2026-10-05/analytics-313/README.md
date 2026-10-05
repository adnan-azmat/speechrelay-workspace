# #313: cookieless visitor statistics on the four sites

Live evidence from production, 2026-10-05 (session 37). Each counted visit
below is a test visit made by this session.

## What shipped

| step | repository | commit | what |
| --- | --- | --- | --- |
| 1 | speechrelay-www | `acbda6f` | approved privacy sentence, verbatim, under "What we collect"; privacy effective date 2026-10-05 |
| 2 | speechrelay-www | `7e8cb21` | `src/design/site-analytics.tsx` (shared) in the root layout; rules and content-policy guard |
| 2 | speechrelay-docs | `c0c01ac` | re-pin to `7e8cb21`, layout, rules, guard |
| 2 | www / docs | `19579dd` / `5f3dd9d` | empty commits: Vercel adds `/_vercel/insights/*` only at the first deployment after Analytics is enabled |
| 3 | speechrelay-play | `04d1a23` | re-pin to `19579dd`, layout, rules, guard |
| 3 | speechrelay-control | `d9ec540` | re-pin, layout with `IDENTIFIER_ROUTES`, `tests/analytics.test.ts`, rule |

`site-analytics.tsx` injects `/_vercel/insights/script.js` from the page's own
origin in production builds and registers a `beforeSend` that keeps page
views only, drops the query string and fragment, and shortens each listed
identifier route. `@vercel/analytics` was not used: in development it loads
`https://va.vercel-scripts.com/…`, and its `route` field (`dp`) reaches the
beacon without passing `beforeSend`. The strict CSP needed no change.

## Switch-on

Hobby allowance read from <https://vercel.com/docs/analytics/limits-and-pricing>
on 2026-10-05: 50,000 events a month for the team, unlimited projects; past
it collection pauses and nothing is charged. The team plan read from the API
is `hobby`. The agent's `vercel project web-analytics enable` was refused by
its permission layer, and the CLI needs an interactive confirmation that `!`
commands cannot give, so the owner ran the four commands in their own
terminal; each printed `"enabled": true`, and each project then showed
`webAnalytics.enabledAt`.

## Evidence

- `vercel-visits-<project>.json`: Vercel's Web Analytics API
  (`/v1/query/web-analytics/visits/aggregate`, by path and country) after the
  visits: www `/privacy` SG 1, docs `/` SG 1, play `/` SG 1, app
  `/dashboard/sessions/[sessionId]` SG 1.
- `visit-www-docs/`, `visit-app-play/` (`capture.cjs` with `VISIT=1`,
  `app-visit.cjs`): the beacon bodies. `…/privacy?utm_source=probe#what-we-collect`
  was sent as `https://www.speechrelay.online/privacy`; the exempt test login's
  `/dashboard/sessions/<id>?from=probe#audio` as
  `https://app.speechrelay.online/dashboard/sessions/[sessionId]`. Script and
  beacon same-origin, no cookie, no localStorage key, no CSP violation, no
  console error. The production script sends nothing when
  `navigator.webdriver` is set or the user agent says Headless, so these
  visits hide both; the ordinary captures send no beacon.
- `live-www-docs/` (`capture.cjs`): 375/768/1440 px of www `/`, `/privacy`
  and docs `/` after the switch-on, compared pixel by pixel with captures of
  the same pages taken before step 2: home and docs identical at all widths;
  `/privacy` differs only by the `:target` outline on "What we collect", which
  the after URL's fragment selects. No off-origin request, no CSP violation.
- `live-play-app/`: play `/` and app `/signin` at three widths, inspected; no
  "before" capture was taken of these two. Play's off-origin requests are its
  existing three calls to the app's `/api/playground/*`.
- Served policies read with `curl` after all four deployments: the www, docs
  and play meta policies and app's nonce header carry the same directives and
  origins as before.
- Unit tests: www `tests/site-analytics.test.ts` (query, fragment, identifier
  shortening, page views only); control `tests/analytics.test.ts` (every
  dynamic page route listed, checked by swapping the list; a session URL
  recorded shortened); a content-policy or analytics test in each repository
  refuses an analytics package import (a probe import failed it), `next/script`,
  and any other module that adds a script.
- Security pass (play, control, by the repositories' reviewer checklists): the
  page URL is the only page data sent; the route field is never set; the
  referrer is sent once and only from another host; the beacon carries the
  app's session cookie to Vercel, which already serves every request to that
  host; auth, queries, key contract, proxy matcher and CSP unchanged.
