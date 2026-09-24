# Handoff

Last updated: **2026-09-24** (#230, #235 and #231 closed; chrome and docs
follow-up from owner feedback; workspace skills added; #237 is next)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session evidence: [#235 sign-out](planning/2026-09-24/signout-235/README.md),
[#231 playground](planning/2026-09-24/playground-231/README.md),
[chrome feedback and docs review](planning/2026-09-24/chrome-feedback/README.md).
#230's word counts and cold read are on the issue.
No migration, storage/API activation, legal change or cloud action happened.
The fleet is at capacity 0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | skills, this handoff, evidence folders |
| dicon_serve | `130a75a` | DECISIONS only (skills tracked; centred layout; Product link; unblocking round) |
| speechrelay-www | `58437d7` | #235 sign-out form; Product link removed; two-row footer; deployed |
| speechrelay-docs | `0f492d1` | #230 rewrite, plain ledes, re-pin; deployed |
| speechrelay-play | `c9355ce` | #231 centred card; chrome at card width; re-pin; a trap in AGENTS.md; deployed |
| speechrelay-control | `7208fb5` | #235 `signOutAction`; re-pin; deployed |
| speechrelay-status | `ccf2c00` | re-pin; undeployed |

All four consumers pin www producer `58437d7`. CI passed on every pushed HEAD.
Production Neon has 16 applied migrations (`0000`–`0015`). Builds here need
`next build --webpack`. Push each repository once per finished task and the
workspace once per session.

**The fleet runs `cuf`** (`dicon-serve@sha256:63ab7c43…`, from `bc9846e`),
deployed as `sr234-image-cuf` on the template as last deployed (`ef80747^`).
`main.bicep` also carries the storage lifecycle policy from `ef80747`, which has
**never been deployed**; applying it is its own change.

## This session

- **#230 closed.** Docs rewritten for callers: main text 4500 → 3259 words
  (the `13635fb` message says 3289; the issue has the measured figure). A tested
  Node.js WAV script opens the Quickstart. A cold read by a separate agent found
  five problems; four were fixed. The stream URL stays "ends in `/v1/stream`"
  because no public host is documented.
- **#235 closed.** The chrome renders control's sign-out POST with the account
  link look (fixture evidence).
- **#231 closed.** The playground card is centred and its headings use the text colour.
- **Owner feedback, done the same session:** the header's Product link is gone,
  the footer is a compact two-row layout, the playground chrome shares the
  card's edges, and the docs ledes are plain sentences. The browser-key route
  was corrected to `/v1/stream` only.
- **Skills (owner request):** `.agents/skills/` now has skill-finder,
  skill-observer, systematic-debugging, verification-before-completion and
  webapp-testing, with pinned sources and licences, and tracked by owner
  decision.
- **Filed:** #236 (API.md lacks the session bounds and key format the docs
  publish), #237 (centre control's pages).

## Next session

The owner lifted #107's hold and wants agents to run signed-in checks
themselves (DECISIONS 2026-09-24, "Unblocking round" and "A test-only login
route"). Build the login first so the storage release needs no owner session
file.

1. **#238: the test-only login route in control.** The agent decides the
   design; no owner approval is needed, but the security-reviewer pass is.
   Constraints are on the issue: secret-gated, one isolated test user,
   refuses cross-site requests, looks like 404 without the secret. Deploy it
   after review. The secret goes in Vercel's environment and in a local file
   outside git; never print it.
2. **#107 with #87: the full storage release.** Read #99, #107 and #87 and
   their DECISIONS entries first. Order: production migrations `0007`–`0012`
   (report each), storage enabled and verified end to end with the #238 test
   user, #87's issuer scopes rolled and checked in a live session (fleet cap
   about 4 h / $3), then live for all playground users. Update play's
   `HOW_IT_WORKS_AUDIO` in the same release. The legal rewrite (#46/#47) is
   the last commit: short and plain, published only after the owner approves
   every word. Large; it may take more than one session.
3. **Re-run the deferred live checks with the test user** while the fleet is
   up: #129, #130, #189, #201.

Then #237, #236, #228, #232, and #52/#53 after the release.

## Pending owner questions

No owner input needed to start. The owner ran the live checklist on
2026-09-24: #164 was closed on the owner's instruction and #170 passed.
#129 and #130 are partly verified and need the fleet up; the owner deferred
#201 and #189. Once #238 exists, agents re-run these checks themselves.
Payments wait for the owner's Stripe or merchant-of-record choice after launch.

## Live holds and prior-session evidence

- **#107 is released from hold** (owner, 2026-09-24) but not yet started: storage is
  still off and `store_content` refuses it. #172, #108, #132 and the dashboard half of #143 wait for it.
  - `GET /api/sessions` does not check `CONTENT_STORAGE_LIVE`. A direct
    production call runs the scan against the configured container. The
    dashboard does not call it while storage is off.
  - Legal edits, CRON_SECRET, monitored-mailbox confirmation, owner-driven
    OAuth and the release receipt keep their rules.
- **#87** stays P0 and blocked on deployed worker verification. API access stays
  closed. The #93 release bar is not silently changed.
- **#201 finishing timeout, #142 long-session client cost, #189 finished-session
  handoff:** ~120 s evidence is on #201 and #142; longer sessions still need
  the running-fleet evidence already specified.
- **#173** (speechrelay-control `3b1ba2e`): its signed-in keyboard pass waits
  on #107.
- A live pass needs a fresh session file from the owner (`signin.mjs`), and
  the account's rolling 24-hour playground window must have room: count the
  sessions the pass needs first (LESSONS).
- **#151, #180, #193, #219:** as recorded in their issues.
- **#155:** its earlier throwaway waitlist row is still there for the owner.
  **#118** stays the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
