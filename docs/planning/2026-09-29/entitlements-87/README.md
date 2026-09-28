# #87 live checks on the served fleet (session 22, 2026-09-28 UTC)

Image `cuq` (`sha256:a9d231dd…`, both workers, `window/images.log`), HEAT4,
two 8-core workers on one VM. Test-login users: exempt (A) and limited (B,
another account and another key). Playground tokens carry
`asr,mode_mt,speakers_8,surface_playground` plus `store_content` only while the
account's retention is on.

- `probe.mjs` → `probe.log`: creation refusals on the WebSocket and POST
  transports, then ownership on attach and resume.
- `worker_counters.sh` → `counters-after.txt`: each worker's entitlement and
  ownership counters after the probe (run on the VM; the fleet credential is
  read from its file, never printed).
- `after-soak.mjs` → `after-soak.log`: the third transport
  (`POST /v1/transcriptions`) and the admin routes, run after the #261 soak.

## Results

| check | transport | observed |
| --- | --- | --- |
| TS create | WebSocket | `error` `validation` "session creation failed", close 4400 |
| TS create | POST `/v1/sessions` | 400 `validation` "heat4 supports mt_asr only" |
| nine speakers | WebSocket | `error` `validation`, close 4400 |
| nine speakers | POST `/v1/sessions` | 422, `expected_num_speakers` must be auto or 1–8 |
| `store_content` from a token without the scope (B, retention set Off for the token, restored to 30 days after) | WebSocket | `error` `forbidden`, close 4400 |
| same | POST `/v1/sessions` | 403 `forbidden` "token is not entitled to content retention" |
| B attaches to A's session S | `/v1/sessions/S/stream` | HTTP 403, empty body: byte-identical to an id nobody created |
| B resumes S (`?last_seq=0`) | same | 101, then `error` "session resume is disabled on this worker", close 4400: identical to an unknown id apart from the echoed id |
| A attaches to S (positive control) | same | 101 |
| TS create | POST `/v1/transcriptions?mode=ts_asr` | 400 `validation` "heat4 supports mt_asr only" (`after-soak.log`) |
| nine speakers | POST `/v1/transcriptions?expected_num_speakers=9` | 400 `validation` "expected_num_speakers must be auto or 1..8" |
| admin routes | GET `/metrics`, GET `/v1/metadata` with a playground token | 403 `forbidden` "token lacks required scope" |

`/v1/transcriptions` takes no storage field, so `store_content` cannot be
asked for there.

Where S was: A held a streaming session on one worker, so nginx's
`least_conn` sent A's POST-created S and every attach to the other worker.
The counters confirm it: worker 8000 created one session (S) and counted one
`session_ownership_rejections`; worker 8001 created the held session. Each
worker counted one `entitlement_rejections` (the two `store_content`
refusals). Both were back to 0 active sessions.

## What this does and does not prove

- On HEAT4 a TS create and nine speakers are refused by the engine check and
  schema validation, which run before the entitlement branch. The mode and
  speaker entitlement branches themselves are reachable only on the `dicon`
  engine; they are covered by core tests, not by this live run.
- Resume is off on the fleet (`DICON_SESSION_RESUME` unset), so the resume
  path refuses everyone the same way before any ownership check. Ownership
  on resume is covered by core tests only.
