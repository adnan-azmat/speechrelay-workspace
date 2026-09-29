# #268 and #270: stored sessions keep the conversation (session 24)

Worker (core `69c0ed4`, `b5f14e8`): the recorder writes one `transcript.turn`
line per turn when a session ends, built from the partials by play's own
rule. Control (`93ee96d`): the session page and the text download read those
turns and group them into "Speaking at the same time" lanes with play's
`groupTurns` rule. Play (`7eafd82`): its contract test replays the pinned
source events through `applyPartial`/`applyFinal` and must reach the stored
turns. Skills: `speechrelay-ui`, `live-checks`.

Evidence by kind:

- `local/`: a local control build over a seeded real Postgres
  (`seed-pg.mjs`, `review.mjs`, `keyboard.mjs`, logs, `shots/`). **Fixture
  evidence.** Three sessions: new turn lines with an overlap stretch and an
  unknown speaker, HEAT4 finals only (as stored before #268), and older
  timed finals. No horizontal overflow at 375/768/1440; lanes stack at 375
  and sit side by side from 768; no wire ids; no console errors. Tab order
  follows the visual order with the 3 px ring and reaches the Conversation
  region, which then scrolls with the arrow keys and End (0 → 80 → 521 px;
  the first probe read before the smooth scroll moved, `review.log`).
- `live/`: production after the rollout, exempt test user, in the window
  recorded in `../window-268/`. **Live evidence.**
  - `play-session.mjs`: one 75 s playground session (a two-speaker mix with
    overlap, 5 s lead silence) in a real browser; `play.txt` is the
    playground's own download, `frames.jsonl` every worker frame.
  - `dashboard.mjs`: the stored session `e64f…b1b5` has 2 finals and 32
    turn lines (`stored.jsonl`); control's download (`control.txt`) with
    its start times removed is **byte-identical** to `play.txt` (1435
    characters, five overlap stretches). The page: 11 blocks, 5 lane
    groups, no overflow at 375/768/1440, no wire ids, no console errors;
    keyboard reaches the region and End scrolls it.
  - `old-session.mjs`: session `4347…5430`, stored before #268 with finals
    only, still renders as one block per speaker without times.

Not covered: a screen reader was not run. A session cancelled mid-stream
(no finals) storing its turns is proven offline (core `tests/test_turns.py`),
not live.

Seen and fixed afterwards: when the first block is an overlap stretch, its
top rule sat just inside the region's border (a double line at the top,
`live/detail-transcript-1440.png`). Fixed in control `56b5eac` and checked on
production: `live/after-56b5eac/`.
