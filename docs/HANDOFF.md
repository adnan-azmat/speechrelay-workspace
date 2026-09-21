# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

- `dicon_serve` `3d495b4` — unchanged this session. Docs-only: two
  owner-decision entries in `docs/DECISIONS.md`. Clean receipt and valid
  manifest; the last full core-environment suite, at `0be951a`, passed 784 tests
  with 13 skips.
- `speechrelay-www` `cc62ac5` — unchanged this session.
- `speechrelay-control` `cfc9ad4` — unchanged this session.
- `speechrelay-play` `e9615e2` — unchanged this session.
- `speechrelay-docs` `87d7ca8` — three commits this session: `7275cb2` (#153,
  #181), `c2cecef` (#121) and `87d7ca8` (the inline-link trap in `AGENTS.md`).
  145 passed (19 files); all five receipt checks pass at `87d7ca8`; CI and the
  Dependency audit green. Deployed, so `docs.speechrelay.online` serves the
  linked waitlist, the home topic links and the grouped nav.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean, their
  doctors green and CI success on their default branches.

## This session

**#153, #181 and #121 are implemented, pushed, deployed and `status:review`** in
`speechrelay-docs`, as three commits that leave the tree green after each.
`7275cb2` added one inline link form to prose — `[label](href)` in the article
renderer, limited to site-relative paths and https URLs, with `//` and `/\`
rejected because a browser reads both as protocol-relative — the shared
`WAITLIST_NOTICE` used by Quickstart, Limits, Pricing and the home availability
paragraph, a home topic map whose entries link every `nav.ts` route except the
home page (checked by a parity test), and first-party links for the playground
and dashboard mentions. `c2cecef` grouped the ten topics in `NAV_GROUPS` and
rendered them from a docs-local client component reading `usePathname()`; the
current-page marker is in the prerendered HTML, so the served page needs no
JavaScript, and the shared chrome was not touched (no re-pin). `87d7ca8`
records the inline-link markup trap and its guard in the repository's
`AGENTS.md`.

- **Falsifications, run before the commits.** An off-origin waitlist target
  failed `content-policy`; a home topic link that disagreed with `nav.ts` failed
  the parity test; `aria-current="step"` failed the marker test; a `DocsNav`
  that ignored `usePathname` failed the wiring test. Two blocking review-lane
  findings — protocol-relative hrefs that the origin test's `https?://` pattern
  never sees, and a wiring test that only proved the list — were fixed and each
  re-falsified.
- **Browser evidence.** With the production build on a local server: header
  200px of 812 at 375px (25%), 170px at 768 (21%), 103px at 1440 (13%); no
  page-level horizontal scroll at any width; a keyboard pass rings all ten nav
  links. Screenshots at 375, 768 and 1440 were examined for `/`, `/quickstart`
  and `/streaming`. Live, `curl docs.speechrelay.online/streaming` carries three
  `aria-current="page"` markers: header Docs, the docs nav Streaming (new), and
  footer Docs.
- **Receipts.** `.speechrelay/state/evidence/87d7ca8….json` in
  `speechrelay-docs`; `pnpm check-bundle` reports 167.7 kB gzipped against the
  180 kB budget on every route.

## Next session

The **docs article presentation cluster**, two related `speechrelay-docs`
issues that share `src/components/article.tsx`, `article.module.css` and the
code-block presentation. Land the code-block copy control once, not twice.

1. **#122 — heading anchors, in-page contents and previous/next links.** Give
   every `h2` a link (an anchor on the heading and/or a contents list above a
   threshold of headings), render previous/next from `NAV_ITEMS` order with the
   ends degrading, make section spacing read as structure, and make code blocks
   distinct and still keyboard-scrollable at 375px. Presentation only — do not
   rewrite prose.
2. **#180 — the Quickstart as a copyable first integration.** A start-here path
   with a complete client example and language-labelled, keyboard-copyable
   blocks whose result is announced; it states the public API is not open and
   links the waitlist and playground (#153 landed that link form). The copy
   action #180 needs is the one #122 says to share.

#158 (document `/health`, `/ready`, `/metrics` and `/v1/metadata`) is the next
candidate after the pair: content-only, no renderer changes.

## Pending owner question

None. No owner input needed for the next session.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
- #172, #108 and #132 are implemented and pushed and remain in review until
  storage is live enough to produce a stored session; #172's full detail view,
  #108's history states, and #132's session-delete and playground-start legs
  each need one.
- #157 is closed. Its issuance-path accessibility pass (one-time token
  announcement, double-issue guard) is a residual to run when API access opens
  under #190.
- #191 and #159 are closed after local, CI, live and browser verification.
- #201 remains in review until a Finish flow is run against a running fleet; do
  not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears; the
  audits run on every push and are green on every SHA in this session.
- #127, #133 and #140 are deployed and `status:review`; they close after the
  owner eyeballs `/streaming`, `/quickstart`, `/errors` and `/limits`.
- #142 and #148 are deployed at play `e9615e2` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `cc62ac5`, docs `c2cecef`, play
  `e9615e2`, control `cfc9ad4` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181 and #121 are deployed at docs `87d7ca8` and `status:review`;
  #121's open review item is a look at the grouped nav and the current-page
  marker at the three widths, with the screenshots and live marker count on the
  issue.
