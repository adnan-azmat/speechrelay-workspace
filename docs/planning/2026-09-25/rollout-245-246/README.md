# #245/#246 rollout and live checks, 2026-09-25 (session 9)

Production, one fleet window **03:22:36–04:31:07Z** (ready 03:25:24Z; 68 min
31 s, about $0.78 at $0.68/h). Both tiers back at 0 instances,
`readiness_probe.py --window closed` passing before (`probe-closed-before.json`)
and after. Image `cuj`, `sha256:3cb29e55…` from dicon_serve `172af1a` (CI run
36089274812), rolled by deployment `sr246-image-3cb` at capacity 0; both
containers on it (`containers.log`). Worker logs: `worker-logs/`.

The scripts here were folded into the workspace `live-checks` skill
(`.agents/skills/live-checks/scripts/live.mjs`, `fleet.sh`) the same day;
use those, not these copies.

| check | result | files |
| --- | --- | --- |
| #246: one limited-user token (300 s) on two sockets 2 s apart | second: `overload`, close 1013, no session, before any audio; first: warned at 300 s, cancelled at 375 s | `pair.log`, `pair.json`, worker `websocket.refused` |
| #245: 3600 s two-speaker clip (`bfcc333d…`) through `api.speechrelay.online`, exempt user | 3501 s streamed, completed, lag flat; second speaker 396–521 words per 5 min from minute 25 (18–60 with `cuh`); pass rule fixed before the run | `soak.json`, `soak.out`, `soak-words.json`, `words_per_5min.py` |
| cross-account at control | the limited user's requests for the exempt user's session (`/api/sessions/<id>`, both downloads, the dashboard page) are byte-identical to an unknown id; the owner's own return 200, 303 to Blob, and a 24 KB page | `cross-owner.log`, `cross-other.log`, `cross-tool.log` |
| #130 signed-out journey | www → Playground → sign-in link → `/signin?callbackUrl=…/playground` → Google (callback stored) → test login → callback → playground with Start microphone → 30.9 s session, two finals | `journey.log`, `journey-*-1440.png` |
| session cookie | host-only `app.speechrelay.online`, HttpOnly, Secure, Lax | `cookies.log` |

`words_per_5min.py` fails the 2026-09-24 arm C soak (`cuh`) in exactly the
buckets where the second speaker went missing (25–50 min), which is how the
pass rule was checked before this run.

A session owner's new recording is reachable by id only after its history has
been listed once (sync-on-view): the first positive-control request returned
404 until `/api/sessions` was loaded (`history-exempt.log`).

One clip, one run: evidence, not a published long-session figure.
