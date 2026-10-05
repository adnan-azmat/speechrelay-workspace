# #323: the signed-in journey on production

Walked on 2026-10-05 (session 40) by `audit.mjs`. Production at
speechrelay-www `19579dd`, speechrelay-play `9ee80ed`, speechrelay-control
`e0211aa`. Signed out, then as the exempt and limited test-login users
(`live-checks` skill). The fleet stayed at zero, so play showed its
"unavailable" Prepare state. No session ran and nothing changed on
production: the delete question was opened and cancelled.

Each page has screenshots at 375, 768 and 1440 px (`NN-<page>-<width>.png`),
plus the open Menu at 375 px. Every screenshot was inspected. `audit.json`
and `audit.log` record, per page, the horizontal overflow, the headings, the
text of `main`, and the Tab order from the top with whether each stop draws
a ring.

## What passed

- No page scrolls sideways at any width (overflow 0 on all 13 pages × 3).
- Each page has one `main`; the skip link comes first in Tab order.
- The Menu opens from the keyboard and Escape closes it with focus back on
  Menu (www, play, control).
- Every Tab stop drew the focus ring, except stops inside Chromium's native
  `<audio>` controls on a recording's page, which draw their own focus.
- Delete asks first: focus moves to "Delete permanently", and Cancel returns
  focus to the button that opened the question.
- 404 pages answer 404 with the branded page on all three origins.
- The limited user's overview says "34 minutes 30 seconds of free playground
  time left, of 60 minutes"; the empty Recordings state offers the
  playground and Settings.
- The only console errors were the 404 responses on the 404 pages.

## Findings (each checked against the code at HEAD, filed centrally)

| issue | repo | finding | next |
| --- | --- | --- | --- |
| #324 | control | Usage's "As of" time used the server's zone, shown as "UTC (UTC)" | **fixed** `01ba42d` |
| #325 | control | A recording's delete button and question said "session" | **fixed** `b2c166a` |
| #326 | control | "then Type DELETE" was capitalised mid-sentence | **fixed** `ec93794` |
| #327 | control | Usage shows wire scope names, raw decimal seconds and every expired grant (13,745 px tall at 375 px) | ready |
| #328 | control | The internal "Playground" project appears as an API project, and Settings has two retention rows named Playground | ready |
| #329 | control | History, retention, sessions and recordings all name one thing | ready |
| #330 | play | The owner-approved consent paragraph tells a signed-in visitor to sign in | owner |
| #331 | cross-repo | Play's example relabels Noor's reply as Mara (a two-speaker leftover from #222) | owner |
| #332 | play | Play's 404 never fills the header's account slot | ready |

Fix evidence for #324–#326, seen live after the push: [fixes/](fixes/README.md).
