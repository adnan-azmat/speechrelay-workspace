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

Revisions before this migration's own commits:

- `dicon_serve` `5b45602`
- `speechrelay-www` `06d3023`
- `speechrelay-control` `aa6b3d2`
- `speechrelay-play` `11c3bb4`
- `speechrelay-docs` `600ce40`
- `speechrelay-status` `d7456e0`

Checks at those revisions:

- `dicon_serve` fast tier (`python -m pytest tests -q`): 789 passed, 13 skipped.
  Removing `tests/test_session_prompt.py` (5 tests) leaves 784 passed, 13 skipped.
- `dicon_serve` governance tests (`tests/test_session_doctor.py`,
  `tests/test_check_text_hygiene.py`): 17 passed.
- Open `status:ready` issues in the queue: 54.

## Last session

Created this workspace repository and moved the session workflow here from
`dicon_serve` (design: `docs/specs/2026-09-17-workspace-repo-design.md`). The
same day, audits filed 56 issues (#113–#168) on UI and UX, accessibility,
performance, SEO, security, docs accuracy and the onboarding path. No product
code changed.

## Next session

1. **#124** — upgrade `next` and `eslint-config-next` off 16.3.2 in all five
   front ends (P0: two critical advisories on live sites).
2. **#136** — clear the remaining `vitest` and `js-yaml` audit findings in the
   same five repositories.

Why together: both change `package.json`, lockfiles and checks in the same five
repositories, and #136's `vitest` major bump is safest right after #124 lands.
Safe alternate if either is blocked: #118 (a 404 on the playground's waitlist
link, one redirect in `speechrelay-www`).

## Pending owner questions

1. **#124, #137 — pull requests or push to `main`?** Both issues say "one PR
   per repo", while pushing reviewed commits to `main` is standing permission.
   Recommended: push to `main` after the repository's checks pass, as for all
   other work. Effect: the next session lands #124 and #136 without PRs. Until
   answered, the next session asks before pushing #124.
2. **#137 — audit schedule and Dependabot.** A daily scheduled audit in five
   private repositories uses metered GitHub Actions minutes, and Dependabot is
   a setting only the owner can enable. Recommended: audit on push, pull
   request and weekly; the owner enables Dependabot security updates. Effect:
   #137 becomes a next-session candidate.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108.
- Blocked on the owner: #154 (whether a refused playground session spends a
  free session), #166 (visual identity).

## Grouping notes for choosing later sessions

- Six issues edit `speechrelay-www/src/design/` and its vendored copies: #168,
  #113, #114, #135, #149, #143. Keep them in one session; #168 first.
- #125 and #160 both edit every `next.config.ts`.
- #125's CSP must match what #163 does with the Auth.js sign-in page images.
- #137 waits on the pending owner questions.
