# Handoff

Last updated: **2026-09-17**

## Maintenance contract

**Every session must leave this file true** — not merely updated. At the end of
every session:

1. Rewrite the baseline and next-session sections from what you measured, not
   from what this file said when you started. Every SHA and test count here is
   one you ran yourself, dated, at a SHA you name.
2. Replace facts; never append "Update:" beneath an old one. Keep this file
   under 300 lines.
3. Owner decisions go to `dicon_serve/docs/DECISIONS.md`; this file points at
   the record and is not the record. Standing rules go to `docs/STANDING.md`,
   cross-repository lessons to `docs/LESSONS.md`, repository traps to that
   repository's `AGENTS.md`.
4. Reality wins: if this file disagrees with the code, an issue or `git log`,
   the file is the bug. Fix it.

## Baseline — measured 2026-09-17

Revisions at the end of the session, each with CI green:

- `dicon_serve` `bcd70e0` — unchanged this session. Its receipt records
  governance tests `unknown` (the doctor's 10 s cap under load); the two
  governance test files run directly: 17 passed. Fast tier last counted 784
  passed, 13 skipped at `dicon_serve` `ddd81f2`; later commits changed only
  `docs/DECISIONS.md`.
- `speechrelay-www` `c34aa4a` — format, lint, typecheck, test (105), build pass.
- `speechrelay-control` `460c8f3` — same five checks pass (test 275).
- `speechrelay-play` `d0a5096` — same five checks pass (test 154).
- `speechrelay-docs` `31ecf60` — same five checks pass (test 114).
- `speechrelay-status` `7c64d14` — same five checks pass (test 79).
- Check receipts written on those five front-end SHAs record format, lint,
  typecheck, test and build as pass.
- All five front ends: `pnpm-lock.yaml` is kept in pnpm's own style and is in
  `.prettierignore` (#169); the "Dependency audit" workflow passes on `main`.
- Live, verified with `curl`: www and docs serve `robots.txt` and a
  `sitemap.xml` whose every `<loc>` returns 200; play's `robots.txt` allows
  `/` only and it has no sitemap; control is `noindex, nofollow` with
  `Disallow: /`; every route of www, docs and control has a unique title.
- Workspace tests (`python -m pytest tests -q`): 29 passed; the workspace
  doctor with `--probe-github` reports overall ok.
- Open `status:ready` issues in the queue: 48.

## Last session

Finished how search engines and browser tabs see the sites, and the
dependency work. Closed #169 (lockfiles in pnpm's style, ignored by Prettier,
parsed before and after to prove no version changed), #131 (control
de-indexed), #145 (robots.txt and sitemaps; play's `Allow: /$`) and #128
(page-first titles from `pageTitle()`, no `title.template`, a duplicate-title
test in www, docs and control). #137 stays in `status:review` until its first
scheduled run.

## Next session

1. **#141** — per-page `description` for the ten docs routes, summarising only
   what each page says, plus `metadataBase` and `alternates.canonical`. Titles
   are done (#128): keep `pageTitle()` and do not add a `title.template`. A
   description may restate a documented limit verbatim, never a new number.
2. **#134** — per-page `description` for the six www routes, paraphrasing
   on-page copy only; www's content policy forbids any digit in home metadata.
   Titles are done; the canonical tag belongs to #126, not here.
3. **#118** — a permanent `/api-waitlist` → `/waitlist` redirect in
   `speechrelay-www/next.config.ts` with a test that fails without it; verify
   on the live host with `curl -L`.

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs; if the session runs
before then, leave it in review. No Dependabot PR can be observed while the
audit is clean; the issue says so.

Why together: all three are head metadata or routing in www and docs, continue
the area #128/#131/#145 finished, and none edits `src/design/`. Pushes to www
and docs deploy; verify each with `curl` on the live host. Safe alternate if
one is blocked: #153 (docs mention the waitlist three times and never link to
it; docs content only).

## Pending owner questions

None.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137.
- Blocked on the owner: #154 (whether a refused playground session spends a
  free session), #166 (visual identity).

## Grouping notes for choosing later sessions

- Six issues edit `speechrelay-www/src/design/` and its vendored copies: #168,
  #113, #114, #135, #149, #143. Run them in two consecutive sessions, #168
  first, with nothing else touching those files in between, and re-pin the
  consumers once at the end. #126 (canonical host) also edits `src/design/`
  (`sites.ts`, `site-chrome.tsx`), so it belongs with that group.
- #152 (share cards and icons) adds assets to `src/design/`, so it belongs with
  the design group; its `og:url` should follow #126's canonical host.
- #125 and #160 both edit every `next.config.ts`.
- #125's CSP must match what #163 does with the Auth.js sign-in page images.
