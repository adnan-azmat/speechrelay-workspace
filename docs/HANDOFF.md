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

Revisions at the end of the session, each with CI green and a local check
receipt written on that commit:

- `dicon_serve` `bcd70e0` — text hygiene pass; the receipt records governance
  tests `unknown` (the doctor's 10 s cap under load), and the two governance
  test files run directly: 17 passed. The fast tier was not rerun this session;
  its last count is 784 passed, 13 skipped at `dicon_serve` `ddd81f2`, and
  later commits changed only `docs/DECISIONS.md`.
- `speechrelay-www` `de7a2f4` — format, lint, typecheck, test (102), build pass.
- `speechrelay-control` `1d4c8fa` — same five checks pass (test 272).
- `speechrelay-play` `3137ba8` — same five checks pass (test 154); CI
  e2e-chromium green.
- `speechrelay-docs` `a5ac7c3` — same five checks pass (test 111).
- `speechrelay-status` `fc55ceb` — same five checks pass (test 79).
- All five front ends: `next` 16.3.5, `vitest` 4.1.11, `pnpm audit` reports no
  known vulnerabilities, and the "Dependency audit" workflow passes on `main`.
- Vercel production deployments succeeded for www, control, play and docs at
  the SHAs above; the four hosts return 200.
- Workspace tests (`python -m pytest tests -q`): 29 passed; the workspace
  doctor with `--probe-github` reports overall ok.
- Open `status:ready` issues in the queue: 52.

## Last session

Cleared every dependency advisory in the five front ends and gated CI on them.
#124 (next 16.3.2 → 16.3.5, two critical advisories) and #136 (vitest 4.1.11,
js-yaml 4.3.2 in control) are closed. #137 is in `status:review`: an audit
workflow on push, pull request and weekly fails on high or critical, proven by a
throwaway branch in `speechrelay-status` whose run failed on 2 critical
findings; Dependabot is configured and, with the owner's grant, enabled. Filed
#169 because pnpm-written lockfiles fail `format:check`.

## Next session

1. **#169** — add `pnpm-lock.yaml` to `.prettierignore` in the five front ends
   and commit each lockfile once in pnpm's own format, with no resolved version
   changing. Land it before the first Dependabot security PR.
2. **#131** — de-index the control plane: `noindex, nofollow` in the root
   layout metadata and a `robots.txt` that disallows everything.
3. **#145** — `robots.txt` and `sitemap.xml` for www (six routes) and docs (ten
   routes, from `src/lib/nav.ts`), and play's `robots.txt` allowing `/` only
   with no sitemap (owner, 2026-09-17). Use `https://www.speechrelay.online` as
   the www host, since #126 has not landed.
4. **#128** — a unique, page-first `<title>` on every route of www, docs and
   control, docs titles derived from `DocPage.title`, with a duplicate-title
   test per repository.

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs. No Dependabot PR
can be observed while the audit is clean; the issue comment says so.

Why together: #169 finishes the dependency work in the same five repositories;
#131, #145 and #128 are one user-facing area (how search engines and tabs see
the sites), touch only app routes and metadata, and none edits `src/design/`.
Pushes to www, docs, play and control deploy; verify each with `curl` on the
live host. Safe alternate if one is blocked: #118 (a 404 on the playground's
waitlist link, one redirect in `speechrelay-www`).

## Pending owner questions

None. Answered 2026-09-17 and recorded in `dicon_serve/docs/DECISIONS.md`
("The agent enables Dependabot; the playground's landing page is indexable"):

- #137: the orchestrator enables Dependabot alerts and security updates via the
  API; done in all five repositories.
- #145: play lets crawlers index `/` only, with no sitemap.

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
- #134 and #141 overlap #128 (page titles); check what #128 left before taking
  them.
- #125 and #160 both edit every `next.config.ts`.
- #125's CSP must match what #163 does with the Auth.js sign-in page images.
