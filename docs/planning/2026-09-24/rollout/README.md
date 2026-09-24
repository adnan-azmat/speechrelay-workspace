# #234: the #233 fix on the fleet, checked live

Session of 2026-09-24. Core commits `bc9846e` (test guard) and `75b1b12`
(digest pin) in `dicon_serve`. Raw traces and worker logs stay on the cluster
under `/home3/adnan/data/TS_ASR/session_tail/live/` and `verify-234/`.

## What happened

1. **Publish.** The first `workflow_dispatch` publish (CI run 35893157483)
   failed inside the image: a test read `docs/DECISIONS.md`, which the image
   does not carry. `bc9846e` gave it the file's existing `requires_repo_docs`
   guard. Run 35894312411 then pushed
   `dicon-serve@sha256:63ab7c43…` (ACR run `cuf`): amd64, 196/196 pins,
   in-image tier 744 passed / 26 skipped / 30 deselected.
2. **Roll.** Deployment `sr234-image-cuf` to `speechrelay-dev`, both tiers at
   capacity 0, with the parameters of the previous fleet deployment
   (`sr99-87-image-cub`, 2026-09-07) and only the image changed. It used the
   template as it stood then (`ef80747^`), because `main` also adds an
   account-wide storage lifecycle policy (`ef80747`) that has never been
   deployed and that #234 did not authorize. A `what-if` first showed no
   creations or deletions and the ingress resources untouched.
   `check_deploy_assets.py`: 60 checks, exit 0.
3. **Live pass.** Both tiers 0 → 1 at 01:33:11Z, back to 0 (confirmed 0
   instances) at 02:18:18Z: **45 min 7 s, about $0.51**. A timer would have
   returned them at 59 minutes.
   - The first three attempts were refused: the playground limit is a
     rolling 24 hours per account (`token/route.ts`), and the previous day's
     five sessions were still inside it. On the owner's instruction the
     account's five playground keys from that window were moved back one day
     in production (`api_keys.created_at` only; grants, charges and the
     lifetime allowance untouched). The production connection string was
     pulled with `vercel env pull` into a private scratch file and deleted
     after the single update.
   - Three sessions through play.speechrelay.online, headless, with the
     recordings as the microphone, each ending in continuous speech. The
     British run was repeated once because the runner captured the page
     before the final arrived (fixed in `live-play.mjs`; the worker had
     completed that session normally).
4. **The new image served them.** Every worker logged `session.completed`
   (`worker-session-lines.jsonl`), a line only this image has:
   `end_of_stream`, finalization 1.26, 1.38 and 1.38 s, no slow consumer.

## Tail check

The page cannot say exactly where in the file a session ended: audio played
before the socket opens is dropped, and frames are sent slightly faster than
wall time. The first estimate from the page trace
(`page-trace-estimate.*`) put each cut too late and so flagged words as lost
that were never sent. It is kept only as a record of that mistake.

The check that counts is `live-vs-decode.json` (Slurm 14073,
`decode-live-windows.py`): decode exactly `audio_seconds` of the recording on
the fixed engine, for start offsets 0.6–2.2 s, keep the offset whose
transcript best matches the live finals, and compare the tails.

| session | offset | cut (file s) | ends | decode tail words | live lacks |
| --- | --- | --- | --- | --- | --- |
| AMI TS3003b | 0.8 | 58.28 | 40 ms before "internet" | 18 | 0 |
| MLC American | 0.7 | 82.38 | inside "nowadays" | 26 | 0 |
| MLC British | 0.8 | 34.28 | 40 ms before "the" | 25 | 0 |

The live finals end with the same words as the fixed engine's decode of the
same audio in all three. Only the American session ended strictly inside a
word; the other two ended in running speech at a word boundary. "think"
(81.92–82.00 in the uncut decode) is absent from the American run both live
and in the same-window decode, so it is how the engine reads that cut, not a
loss on the fleet.

The Slurm job recorded `dirty=1`: the only uncommitted file then under
`scripts/` was `check_deploy_assets.py` (the digest pin, committed as
`75b1b12` minutes later), which the decode does not import.

Not a capacity, accuracy or latency measurement: one client, one session at
a time.
