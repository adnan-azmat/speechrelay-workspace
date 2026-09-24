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
| dicon_serve | `5ba4fa3` | DECISIONS only (skills tracked; centred layout; Product link; unblocking round) |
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

The owner lifted #107's hold after this session (DECISIONS 2026-09-24,
"Unblocking round"), so the storage release comes first.

1. **#107 with #87: the full storage release.** Read #99, #107, #87 and their
   DECISIONS entries first. Order: production migrations `0007`–`0012` (report
   each), storage enabled and verified end to end on the owner's account, the
   #87 issuer scopes rolled and checked in a live session (needs a fresh
   session file; fleet cap about 4 h / $3), then live for all playground users.
   The legal rewrite (#46/#47) is the last commit: draft it short and plain,
   and publish only after the owner approves every word. Update play's
   `HOW_IT_WORKS_AUDIO` in the same release. Large: this may take the whole
   session.
2. **#238: write the test-only login design** (owner decision 2026-09-24).
   Write the design only: secret handling, test-user isolation, and the
   refusal and cross-site behaviour. Ask the owner to approve it at the end of
   the session. Do not implement or deploy it before approval and the security
   review.
3. **#237: centre control's pages like the other sites.**

Then #236, #228 (build-time script hashes), #232, and #52/#53 after the release.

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
