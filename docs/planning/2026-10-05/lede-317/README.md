# #317: docs ledes render inline code

Local production build of speechrelay-docs (`pnpm build`, `next start` on
127.0.0.1:3232, every off-origin request aborted). Fixture evidence only; the
live page is checked after the push.

- Change: `src/components/article.tsx` renders `page.lede` through the same
  `rich()` as body text. Only `/streaming`'s lede carried backticks.
- Test: `tests/article.test.tsx` "page ledes (#317)" renders every page and
  fails if a lede contains a backtick; it failed on the old line and passes now.
- `capture.cjs` -> `screenshots/lede.json` and `streaming-{375,768,1440}-top.png`:
  at each width the lede reads "...receive on /v1/stream, in the order...",
  no backtick, `/v1/stream` in IBM Plex Mono on the same inset as body code,
  no horizontal scroll, no page error. Inspected by eye: the lede's code
  matches the body's "Connect to `/v1/stream`" at all three widths.
- Keyboard: the first four Tab stops are unchanged chrome (skip link, mark,
  Menu or Pricing, topics) with a solid outline; the change adds no focusable
  element.
