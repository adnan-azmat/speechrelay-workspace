---
name: live-checks
description: Use for any live check on production SpeechRelay — a signed-in playground session, the sign-in return, history, cross-account refusal, quota and allowance, a worker rollout or a soak. The agent runs these itself with the two test-login users and a fleet window; it does not ask the owner to click through them.
---

# Live checks

**The owner does not run checks an agent can run** (owner, 2026-09-25:
"these kinda checks, do yourself, no need to concern me"). Before asking the
owner for any live step, check whether the tools below can drive it. Only a
third-party screen no test account can pass (Google's or GitHub's own sign-in
page) is out of reach, and even there drive everything up to that page and
from its stored callback onwards, as `journey` does.

## Tools

`scripts/live.mjs` (Node, uses play's Playwright) and `scripts/fleet.sh`.
Run `node live.mjs` with no step, or read its header, for the step list.

| need | command |
| --- | --- |
| open / close a window | `fleet.sh open`, then `fleet.sh timer 95` in the background; `fleet.sh logs <dir>` and `fleet.sh close` at the end |
| which image is running | `fleet.sh images` |
| sign in a test user | `live.mjs login --as exempt` (no limits, #238) or `--as limited` (300 s grants, 3600 s lifetime, five grants a day, #244) |
| a recorded session | `live.mjs record <clip> [seconds] --as exempt --out <dir>` |
| history / sync-on-view | `live.mjs history [session-id]`: a session's row exists only after its owner lists history |
| another account cannot read it | `live.mjs cross <id> --as exempt` (positive control), then `--as limited`: every path must be `identical` to an unknown id |
| one token, two sockets (#246) | `live.mjs pair <clip> --as limited` |
| the signed-out journey to a session (#130) | `live.mjs journey <clip-with-5-s-lead-silence>` |
| a long soak through production | `live.mjs token-file`, then `DICON_BEARER="$(cat ~/.cache/speechrelay-live/token)" python dicon_serve/scripts/soak_concurrent.py <wav> --sessions 1 --min-seconds 3600 --record-partials --json <out>`. **`--min-seconds` sets how much audio is streamed** (default 120, it truncates the clip): 3000 on a 3600 s clip streamed 3000 s (2026-09-25). One exempt token may open several sockets (no quota, so no #246 slot). Score with `docs/planning/2026-09-25/soak-53/words_per_5min.py` |
| where a stored turn's words start (#271) | `python docs/planning/2026-09-30/turns-271/make_clip.py <out.wav>` (two speakers taking turns, known word onsets), `record` it, `fetch.mjs <id> <dir> <wav>`, then `onsets.py` |
| the session page: seek from a turn, re-sign after 75 s, keyboard (#272) | `node docs/planning/2026-09-30/play-272/live/page.mjs <id> <dir> --seek` |
| when each speaker's last word is published (#274) | `record` also writes `<out>/partials-<kind>.json` (every published word with `audio_end_s`); on the #271 clip, `python docs/planning/2026-09-30/held-274/lastwords.py <clip.json> <partials>` |
| what a VM does during its shutdown (#275) | `docs/planning/2026-09-30/flush-275/worker-probe.sh` by run-command on the worker, `ingress-poll.sh <worker-ip>` on the ingress, read `journalctl -u grace-poll` there. It holds the shutdown up to 15 min on purpose: the scale-in then takes that long |
| when each word of a soak was published, and split words (#276) | `--record-partials` also saves `partial_words`; `python docs/planning/2026-09-30/soak-276/word_lag.py <soak.json> <clip.json>` (forced alignments; a lone short word matched late is usually a false match, read it) |
| a worker restart or local hash mismatch (#277) | `docs/planning/2026-09-30/drill-277/run.sh crash\|hash\|journal` (run-command, no session open), with `public-ready.sh` polling the public path; see its README |
| a session the client abandons mid-stream (#273) | `node docs/planning/2026-09-30/cancel-273/cancel.mjs <clip> <seconds> <dir>` |
| what the playground shows for a drain (#92, #247) | `node docs/planning/2026-09-25/drain-92/drain.mjs <clip-with-5-s-lead-silence> <out>` after `login`; when it writes `<out>/streaming`, `az vmss scale -g speechrelay-dev -n dicon-workers --new-capacity 0 -o none` with ingress up, then `fleet.sh close` |

Clips: `/home3/adnan/data/TS_ASR/long_session_245/clip/` (`mix_2spk_120s.wav`,
`mix_2spk_3600s.wav`; hashes in their `.json` sidecars). Build short clips in
the scratchpad and `test -s` them first.

## Rules

- The standing fleet rule applies: capacity back to 0, hours reported, and
  the window's cost in the issue. Deploys, ingress changes and anything not in
  `dicon_serve/docs/DECISIONS.md` keep their owner gates; this skill grants
  none.
- Session cookies and tokens stay in `~/.cache/speechrelay-live` (mode 700);
  never commit or print them. Delete the folder after a pass if it held a
  token.
- The limited user's grants are scarce (five a day, lifetime 3600 s). Spend
  them only on what needs a quota; use the exempt user otherwise.
- Commit the logs and screenshots a check produced under the workspace's
  `docs/planning/<date>/<task>/` as evidence, and inspect every screenshot.
- Read LESSONS "A scripted live playground session wastes grants…" before a
  browser run.
- **A close no longer waits for the ship timer** (#275, image `cux`): the
  spool ships at shutdown. On `cuv` or older (a rollback), wait for a recorded
  session to reach history before closing a window or scaling in.
- **A test login replaces that user's previous session** (2026-09-25): after
  `journey` or any browser step that signs in, the cookie saved for API steps
  answers 401. Run `login` again, or load the saved state into the browser
  (`storageState`) instead of signing in there. The cookie also expires one
  hour after `login`.
- Anything run under `az` prints IDs unless told not to: keep `-o none` or a
  `--query` on every command whose output lands in a committed log (the
  first `fleet.sh close` wrote the scale-set JSON, subscription IDs included,
  into a log that had to be cut before commit).
- **The #41 monitor watches every window.** Opening a window is silent (`api`
  530 → 200 are both healthy). Scaling the workers in while ingress is up (a
  drain check) makes `/ready` fail, so the owner gets "api down" and, after
  the close, "api recovered"; say so in the issue. `fleet.sh close` takes
  ingress first and sends nothing.
- Session 10's checks beyond these steps (origin refusals, grant release,
  a stalled finish, a watched drain, the dashboard review) are in
  `docs/planning/2026-09-25/review-session-10/` (`checks.mjs`, `review.mjs`).
