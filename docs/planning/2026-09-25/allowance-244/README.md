# #244 and #243 live checks, 2026-09-25 (session 8)

Production, one fleet window **01:45:57–02:06:42Z** (20 min 45 s, about
$0.24 at $0.68/h), both tiers back at 0 and `readiness_probe.py --window
closed` passing afterwards. Ready 3 min 10 s after the scale request; both
worker containers healthy on `cuh` (`sha256:9517c822…`). Control at
speechrelay-control `0f8f001` (#244) on top of `fe7d1b7` (#243).

Script: `allowance.mjs` (steps `login`, `quota`, `history`, `limit`,
`record`). The saved session cookies were deleted after the run.

## #244: the non-exempt test login

- Without the secret, `POST /api/test-login`, `?user=limited` and the handler
  path all answer exactly like an unknown address (200 from Vercel), as before.
- `POST /api/test-login?user=limited` with the secret: 200; the playground
  account reads "Limited test user", `remaining_seconds: 3600` (the lifetime
  allowance), so it is not exempt (`login.log`).

## #93's allowance item, as the limited user (`quota.log`, `quota.json`)

| check | result |
| --- | --- |
| token quota | every `quota.warning` carries `quota_audio_seconds: 300` |
| one token, one socket (A) | warned at 300 s, cancelled at 375 s (`grace_audio_seconds`, 1.25×) |
| used token replayed (A, then B) | refused at the WebSocket upgrade; worker log `websocket.refused`, `code: quota_exhausted` (`worker-logs/worker-19.log`) |
| one token on two sockets at once (B1, B2, 2 s apart) | **both admitted, each ran to 375 s: 750 s from a 300 s grant** |
| charged afterwards | lifetime allowance 3600 → 2475 s (`account-after.log`): all 1125 s were charged |
| daily limit, new request | after five grants in 24 h the sixth token request answers `429 playground_grant_limit`, `Retry-After: 86400` (`limit.log`) |
| daily limit, new tab | the real page, Start pressed: its token request gets 429 and it shows "You have used today's playground sessions", no grant (`limit-1440.png`) |

The concurrent-replay overspend is the admission rule `_enforce_quota`
documents in `dicon_serve/service/app.py` (each admission sees the same
balance), not a regression. It is bounded by the token's 10-minute life, the
host's four sessions and the lifetime allowance, which charges it afterwards.
Filed separately. Three of the five grants were issued and never used; they
are released after their tokens expire (#154), so the limit state lasts until
then, as designed.

## #243: history after a new session

- Limited user (two grants): the three sessions ended 01:56:31–33, the
  worker's upload timer shipped them at 01:56:49, and the **first** history
  request at 01:57:22 returned all three (2.8 s) (`history.log`).
- Exempt #238 user (dozens of grants from earlier passes): a 30 s recorded
  session ended 01:58:36; history polled every 10 s from then. Every response
  was `complete` with nothing new until the upload at 02:02:12
  (`worker-logs/content-ship.log`); the session appeared at 02:02:57, 45 s after
  the upload; the request at 02:02:45 did not have it, which fits the key's
  60 s rescan cooldown (not measured directly). No request was
  `partial` after the first. The 2026-09-24 symptom was six `partial/budget`
  responses in a row (`exempt/record.log`).
- The upload timer runs every **5 minutes** (`dicon-content-ship.timer`), so a
  session reaches history 0–5 minutes after it ends, plus up to 60 s of
  cooldown if history was loaded just before the upload.
