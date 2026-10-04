# Transcript reading surface: #295, #296, #298 (session 32, 2026-10-04)

Local fixture evidence, not live production sessions. Play runs its own
fake WebSocket (`e2e/fixtures.ts`) on a production build served at
127.0.0.1:3100; control's saved view is `SessionDetail` bundled with esbuild
and stored turns written by hand.

| script | what it shows |
| --- | --- |
| `evidence.cjs open-word` | #295: A, B, then A's open-only word, before and after commit; order on screen and in the download; Tab to the Conversation region and Home |
| `evidence.cjs paused-window` | #296: 1500 words, paused at w0, 30 more words, anchor offset; Enter on Jump to latest |
| `evidence.cjs long-words` | #298 live: long compound, URL and 80-character token in a turn, an overlap stretch and an unfinished word |
| `saved.cjs <outdir>` | #298 saved: the same words in control's session page |

Results are in `results-*.json`, screenshots in `screenshots/` (all inspected).

## Measurements

- **#295** (play `27d48fc`): at 375/768/1440 the turns read Speaker 1 "First
  earlier answer", Speaker 2 "Second later reply", Speaker 1 "CURRENTRETURN";
  after commit the word stays in the third turn. The download follows the
  same order. Tab reaches the region with a 3px solid focus ring.
- **#296** (play `bed5c5f`): w0 at 43 px from the region top before and after
  the append, first word still w0, latest word not shown while paused; after
  Enter on Jump to latest the focused element is the Conversation region,
  scrolled to the end, first shown word w30. The download holds w0 and w1529.
- **#298 live** (play `5fe130e`): region client/scroll width 291/291 (375),
  655/655 (768), 660/660 (1440); page width equals the viewport. The old
  stylesheet gave scrollWidth 835 inside 291 on the e2e test.
- **#298 saved** (control, this session): before the fix 341/915, 710/915,
  710/915 (`results-saved-long-words-before.json`; the 80-character token
  overflowed at every width); after 341/341, 710/710, 710/710.
