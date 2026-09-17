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

- `dicon_serve` `64b85a4` — only `docs/DECISIONS.md` changed this session. Fast
  tier last counted 784 passed, 13 skipped at `ddd81f2`; later commits changed
  only `docs/DECISIONS.md`.
- `speechrelay-www` `2e94e35` — format, lint, typecheck, test (108), build pass.
- `speechrelay-control` `460c8f3` — unchanged; same five checks passed (test
  275).
- `speechrelay-play` `77fbf09` — only `.env.example` changed; same five checks
  pass (receipt at `77fbf09`; test 154 last counted at `d0a5096`).
- `speechrelay-docs` `9aa2e1d` — same five checks pass (test 117).
- `speechrelay-status` `7c64d14` — unchanged; same five checks passed (test 79).
- Check receipts written on www `2e94e35`, play `77fbf09` and docs `9aa2e1d`
  record all five checks as pass. The `dicon_serve` `64b85a4` receipt records
  text hygiene pass and governance tests `unknown` (the doctor's 10 s cap); the
  two governance test files run directly: 17 passed.
- Live, verified with `curl`: every docs route has its own title, description
  and exactly one canonical link to its own URL (10 distinct descriptions);
  every www route has its own title and description (6 distinct);
  `www.speechrelay.online/api-waitlist` answers 308 to `/waitlist` (200).
- Workspace tests (`python -m pytest tests -q`): 29 passed; the workspace
  doctor with `--probe-github` reports overall ok.
- Open `status:ready` issues in the queue: 47.

## Last session

Finished the head metadata and routing work. Closed #141 (docs descriptions,
`metadataBase` and canonical links, from `description` fields in the content
modules), #134 (www descriptions in `src/lib/descriptions.ts`) and #118 (a
permanent `/api-waitlist` redirect in www, and `.env.example` in play). The
owner found the playground confusing (no sign-in, no explanation); #129, #130,
#163, #138 and #147 already covered parts, and #170 was filed for the rest.
The owner decided #154 (refused sessions are free) and how signed-in flows are
checked; both are in `dicon_serve/docs/DECISIONS.md` ("A refused playground
session is free; the owner checks signed-in flows live").

## Next session

The playground front door, so a visitor knows they must sign in and what
happens next. All three edit `speechrelay-play/src/app/playground.tsx`; do them
in this order and share one signed-in check.

1. **#129** — state the sign-in requirement (Google or GitHub) before any
   button press and offer sign-in ahead of "Start microphone". The signed-in
   check is a read-only `speechrelay-control` route under
   `src/app/api/playground/` that issues no token, writes nothing and reuses the
   CORS and origin handling in `src/lib/playground.ts`. Run the security
   reviewer on it.
2. **#170** — a short "how it works" on the playground and account presence
   (signed in, sign out, dashboard link) from the same check. Show a provider or
   display name, never an email. Allowance stays in words (per account, finite);
   no number.
3. **#130** — return the visitor to the playground after sign-in, with the
   return target on an explicit allowlist and the session cookie still
   host-only.

Verification (owner decision): check signed-out states live and signed-in
states with play's e2e fixtures. Then give the owner a short signed-in
click-through script and close each issue on their result. Pushes to play and
control deploy; control migrations must not be needed (production Neon stops at
`0006`, held with #107). If a task needs one, stop and ask.

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs; before then leave it
in review.

Safe alternate if one is blocked: #150 (docs say the playground needs a
sign-in; qualitative wording only, no numeric allowance). #154 is now ready and
follows this group, since it edits the same retry paths and the token route.

## Pending owner questions

None.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137.
- Blocked on the owner: #166 (visual identity).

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
- #129, #170, #130 and #154 share `speechrelay-play/src/app/playground.tsx`; #163
  and #138 share control's signed-out `src/app/page.tsx` with #130.
