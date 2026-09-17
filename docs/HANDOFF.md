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

Revisions at the end of the session, each with CI green and a passing local
check receipt written on that commit:

- `dicon_serve` `ad9f4c6` — governance tests and text hygiene pass. Fast tier
  784 passed, 13 skipped at `dicon_serve` `ddd81f2` (789 at `dicon_serve`
  `5b45602` minus the 5 moved prompt tests); the later commit changed only
  `docs/DECISIONS.md`.
- `speechrelay-www` `9ebaefe` — format, lint, typecheck, test, build pass.
- `speechrelay-control` `e671d2e` — same five checks pass.
- `speechrelay-play` `fc63673` — same five checks pass.
- `speechrelay-docs` `955cfcf` — same five checks pass.
- `speechrelay-status` `e119579` — same five checks pass.
- Workspace tests (`python -m pytest tests -q`): 29 passed.
- Open `status:ready` issues in the queue: 54.

## Last session

Created this workspace repository and moved the session workflow here from
`dicon_serve` (design: `docs/specs/2026-09-17-workspace-repo-design.md`). The
same day, audits filed 56 issues (#113–#168) on UI and UX, accessibility,
performance, SEO, security, docs accuracy and the onboarding path. No product
code changed. Read-only dry runs with Claude, Codex and opencode confirmed the
paste prompt leads to the tasks below. A final pass added Claude Code deny rules
for `.env` files to the workspace and to `speechrelay-play`, which had none.

## Next session

1. **#124** — upgrade `next` and `eslint-config-next` off 16.3.2 in all five
   front ends (P0: two critical advisories on live sites).
2. **#136** — clear the remaining `vitest` and `js-yaml` audit findings in the
   same five repositories.
3. **#137** — gate CI on `pnpm audit --audit-level=high` on push, pull request
   and weekly in the same five repositories, plus a Dependabot config.

Why together: all three change dependency pins, lockfiles and CI in the same
five repositories, in this order — the gate in #137 only passes once #124 and
#136 have cleared the findings. Push each repository's reviewed commits to
`main` (owner, 2026-09-17). Safe alternate if one is blocked: #118 (a 404 on the
playground's waitlist link, one redirect in `speechrelay-www`).

## Pending owner questions

None. Answered 2026-09-17 and recorded in `dicon_serve/docs/DECISIONS.md`
("Dependency fixes push to `main`; the advisory audit runs weekly"):

- #124 and #136 land by pushing reviewed commits to `main`, not PRs.
- #137 audits on push, pull request and weekly; #137's acceptance text now says
  weekly.

Owner action still open: enable Dependabot security updates in the five
front-end repositories (#137's workflow half can land first).

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108.
- Blocked on the owner: #154 (whether a refused playground session spends a
  free session), #166 (visual identity).

## Grouping notes for choosing later sessions

- Six issues edit `speechrelay-www/src/design/` and its vendored copies: #168,
  #113, #114, #135, #149, #143. Run them in two consecutive sessions, #168
  first, with nothing else touching those files in between, and re-pin the
  consumers once at the end.
- #125 and #160 both edit every `next.config.ts`.
- #125's CSP must match what #163 does with the Auth.js sign-in page images.
