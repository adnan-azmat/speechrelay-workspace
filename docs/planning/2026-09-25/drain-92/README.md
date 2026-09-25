# #92 residual: what the playground shows during a drain, 2026-09-25 (session 11)

Same window as `../soak-53/`, after the soak. A real browser signed in as the
exempt test user (saved storage state) started a playground session on
`play.speechrelay.online` with a 305 s clip (5 s silence + 300 s of
`mix_2spk_3600s.wav`). Once it was streaming, the worker tier was scaled to 0
with ingress up (`drain-scale.log`: requested 12:03:40.7Z, returned
12:05:10.3Z).

| time (Z) | frame | page |
| --- | --- | --- |
| 12:03:30 | `session.accepted`, `session.state` streaming | Listening, words arriving |
| 12:04:02 | `drain.notice` (22 s after the request) | **unchanged**: "Listening. Talk, and the transcript appears below." (`drain-notice-*.png`) |
| 12:04:49 | `session.completed` `reason: "cancelled"`, close 1001 | **"Session complete · Final transcript received."**, transcript cut mid-sentence (`closed-*.png`) |

Defect filed as #247: no warning on `drain.notice`, and a service-cancelled
session is presented as complete. No `not_ready` error frame arrived this
time (session 10's API client saw `not_ready` and 1013 after the completion).
`drain.mjs` reruns the check.
