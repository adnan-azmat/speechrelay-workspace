# #229: the docs topics in a sidebar

speechrelay-docs `9c157ce`, pushed and deployed 2026-09-24 (CI green). The
screenshots and `shots/report.json` come from a local production build
(`next start`) of that commit, made with `capture.mjs`. After the deploy, a
fetch of docs.speechrelay.online/streaming returned the new markup.

- At 1024 px and wider the topics are a sticky sidebar under a left rule
  beside the 68ch article, with the current page in ink. After scrolling
  2500 px the sidebar stays 24 px from the top. The header holds only the
  site nav and Sign in, and the wordmark lines up with the sidebar.
- At 375 and 768 px they are one "Documentation topics — <current>"
  disclosure above the page title, closed on load. Enter opens it; Escape
  closes it and returns focus to it.
- The pricing topic is now "Pricing and quotas", so no visible label above
  the article leads to two places. A layout test enforces that, and it fails
  on the old label.
- No horizontal overflow at 375, 768, 1024 or 1440. Tab order: skip link,
  site nav (or Menu), topics, article, each with a solid focus ring.

Screenshots inspected: `1440-streaming`, `1440-streaming-scrolled`,
`1024-pricing`, `768-pricing`, `375-streaming`, `375-topics-open`.
