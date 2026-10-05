# #304: the recorded example beside the homepage introduction

Closed without a layout change by the owner's choice (session 36,
DECISIONS 2026-10-05). Local production build of speechrelay-www at
`ea1b31e` plus the uncommitted #293 waitlist change (which does not touch the
home page), served on 127.0.0.1:3241 with every off-origin request aborted.
Each option is CSS injected into the current page by `prototype.cjs`; no
source was changed for #304.

## Measured (`screenshots/prototype.json`)

From 768px up, every paper page, the home page included, is one 680px column
(`--layout-page` = `--measure`, 68ch at 16px).

| option | 1440px intro | 1440px example | overlapping lanes |
| --- | --- | --- | --- |
| current stack | 480px wide | 680px wide, below, y 552–850 | 308px each |
| two columns inside the column | 324px | 324px beside | 130px each |
| home page at `--layout-wide` from 64rem | 480px | 709px beside | 323px each |

- At 1440×900 the current example already sits wholly above the fold.
- Inside the column the lanes drop to two or three words per line
  (`inColumn-1440.png`): worse, not better.
- Only a wider home page improves the hero (`wideHome-1440.png`,
  `wideHome-1024.png`). It changes the principle that paper pages share the
  prose column, and it leaves the sections below the hero in the left half of
  a 1280px page.

## Decision

Asked mid-session with these renders, the owner chose to keep the current
stack and close #304. No change was made to the home page.
