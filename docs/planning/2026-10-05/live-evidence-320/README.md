# #320 — live evidence for fixes accepted on fixtures

Session 38, 2026-10-05, production (`play.speechrelay.online` at
speechrelay-play `0b65617`, `app.speechrelay.online` at speechrelay-control
`d9ec540`, fleet image `cuy`, digest `sha256:86aaf37c…`, read with
`fleet.sh images`). Test-login users only. Nothing in production was deleted.

**Fleet window:** scale requested 05:32:29Z, `/ready` 05:35:46Z, closed
05:54:19Z (`fleet-close.log`: both scale sets 0, 0 instances, closed probe
pass). About 0.36 h, roughly $0.25 at the recorded ~$0.68/hr for both scale
sets. Ingress went up and down with the window only.

| # | check | result | evidence |
| --- | --- | --- | --- |
| 1 | Stop and export | **live** | `long.log`, `long-stopped-*.png`, `stop-copied.txt`, `stop-download.txt` |
| 2 | 30 s Finish timeout | **live** (flush acknowledgement dropped in the browser) | `timeout.log`, `timeout-result-*.png`, `timeout-*.txt` |
| 3 | stalled history load | **live** (request held in the browser) | `stall.log`, `stall-*.png` |
| 4a | returning speaker's open word | **not reproducible live** | `open-word.log`, `open_word.py` |
| 4b | session paused past 1500 words | **live** | `long.log`, `long-paused-*.png` |
| 5 | history off | **live** | `off.log`, `off-result-*.png` |
| 6 | empty Recordings | **live** | `empty.log`, `empty-recordings-*.png` |

## What each run showed

1. **Stop** (`session.mjs long`, exempt, session `1c7c4f8f…`). "Stop without
   final transcript" after 9.5 minutes: the title is "Session stopped" with
   "You stopped the session before SpeechRelay sent the final transcript.",
   the unconfirmed sentence, the track `ended` and the page closed the socket
   (1005). Copy and Download give identical text whose first line is "Note
   from SpeechRelay: This session ended before SpeechRelay confirmed the final
   transcript…". The session reached the user's history (`history-stopped.log`).
2. **Finish timeout** (`session.mjs timeout`, exempt, session `c1063393…`).
   The browser dropped the worklet's `{ flush: true }` message, as
   `e2e/finishing.spec.ts` does, so the real worker never received
   `stream.end`. 30.3 s after Finish the page showed "The final transcript did
   not arrive", the track was `ended` and the socket closed; both exports lead
   with the same note line. The session reached history
   (`history-timeout.log`).
3. **Stalled history** (`dashboard.mjs stall`, exempt). The first list is
   rendered on the server, so the browser's own history request is Check
   again. Held unanswered in the browser (it never reached production), it
   ended at 20.03 s with "Could not check session history." and "Could not
   refresh session history. Showing the last loaded list."; all 22 rows
   stayed, focus stayed on Check again, and the next press (Enter) answered
   "Session history checked.".
4. **a. Open word.** The served HEAT4 engine always sends `open_word: ""`
   (`dicon_serve/service/heat_engine.py:286`). None of 903 live partials
   carried one, and none of 1,916 rendered snapshots showed one, so #295's
   behaviour cannot occur on the fleet. It applies to the `dicon` rollback
   engine, which would take a deploy; fixture evidence stands. The legend that
   still promises slanted words is #321.
   **b. Paused past 1500 words.** Scrolled to the top at 120 received words;
   at 1,704 the first shown turn was unchanged, Jump to latest words was
   offered and the trimmed notice was absent. Enter on Jump moved focus to the
   Conversation region at its end and the trimmed notice appeared.
5. **History off** (`session.mjs off`, limited; it had no recordings, so Off
   deleted nothing). Setting read 2592000, set to 0, one 30 s session
   finished normally (`end_of_stream`): the result says "Not saved. Download
   this transcript before you leave — it is the only copy." with no Open
   Recordings link. The setting was restored to 2592000 straight after.
   Seven minutes later history was `complete` with no rows. With 30 days
   restored, a stored copy would have shown.
6. **Empty Recordings** (`dashboard.mjs empty`, limited): "No recordings
   saved yet." with the Settings note, Open the playground and Check again;
   the API read `complete`, no ids.

Scripted browsers are not counted by Web Analytics. Worker logs were saved
outside the repository and are not committed. The test-login state in
`~/.cache/speechrelay-live` holds cookies only (no token file was written).
