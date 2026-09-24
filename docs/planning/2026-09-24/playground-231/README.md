# #231: playground width and section headings

2026-09-24, fixture evidence on a local production build (play's Playwright
web server with the e2e fixtures: `SIGNED_OUT` and `SIGNED_IN` from
`e2e/fixtures.ts`). Driver: `zz-231.spec.ts` (throwaway, not committed in
play). Output: `playground.log`, `shots/`.

- At 1440 px the 760 px card is centred (340 px each side). At 375 and 768 px
  it keeps its 16 px gutters. No horizontal overflow at any width.
- "How it works" and "Two-speaker playground" compute to the text colour, the
  same as the h1. Body copy stays muted.
- Tab order at every width, signed in and signed out: skip link, wordmark,
  site nav or Menu, account actions, the page's first action, the replay
  controls, then the footer. Every stop shows a solid ring.
- Play's full Chromium e2e suite: 56 passed.
