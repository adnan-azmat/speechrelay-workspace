# Handoff

Last updated: **2026-09-24** (second session: #238 test-only login built,
reviewed, deployed and verified live; the storage release is next)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: #238's design, review findings and live probes are on the
issue. Earlier evidence: [#235 sign-out](planning/2026-09-24/signout-235/README.md),
[#231 playground](planning/2026-09-24/playground-231/README.md),
[chrome feedback and docs review](planning/2026-09-24/chrome-feedback/README.md).
#230's word counts and cold read are on the issue.
No migration, storage/API activation, legal change or cloud action happened.
The only production change: control `02210e1` deployed, and the
`TEST_LOGIN_SECRET` variable set in `speechrelay-app`. The fleet is at capacity 0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | skills, this handoff, evidence folders |
| dicon_serve | `d802aef` | DECISIONS only (test login live; permission requests) |
| speechrelay-www | `58437d7` | #235 sign-out form; Product link removed; two-row footer; deployed |
| speechrelay-docs | `0f492d1` | #230 rewrite, plain ledes, re-pin; deployed |
| speechrelay-play | `c9355ce` | #231 centred card; chrome at card width; re-pin; a trap in AGENTS.md; deployed |
| speechrelay-control | `02210e1` | #238 test-only login and proxy; two traps; deployed, CI green. Local receipt records `test: fail` twice at load ~28 (the integration-timeout trap); a direct `pnpm test` passed 483/483. Re-write the receipt when the node is quieter |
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

- **#238 is live, now `status:review`.** `POST /api/test-login` with the bearer
  secret signs in the isolated test user for one hour. How to use it, the design
  and the probes are on the issue. The secret is in
  `~/.config/speechrelay/test-login-secret` (mode 600); never print it. Its last
  acceptance item is the live playground checklist below.
- The security review found a 30-day session slide (fixed, with a test), a
  missing refusal log (fixed) and a 404 on the rate limit (now 429).
- The storage release (#107/#87) was not started this session.

## Next session

1. **#107 with #87: the full storage release.** Read #99, #107 and #87 and
   their DECISIONS entries first. **Check the migration table first:** this
   handoff has recorded production Neon at `0000`–`0015`, which would mean
   `0007`–`0012` are already applied. Verify with a read-only query, and put
   the result on #107 before assuming a migration step. Then: storage enabled
   and verified end to end with the #238 test user (plus a second account
   where #107 asks for two), #87's issuer scopes rolled out and checked in a
   live session (fleet cap about 4 h / $3), then live for all playground users.
   Update play's `HOW_IT_WORKS_AUDIO` in the same release. The legal rewrite
   (#46/#47) is the last commit: short and plain, published only after the
   owner approves every word. Large; it may take more than one session.
2. **With the fleet up, run the deferred live checks as the test user:**
   #129, #130, #189, #201. Log in with Playwright's request context (the
   `Origin` header must be the control origin), and count the playground
   sessions against the test user's allowance first. This closes #238.
3. **#237: centre control's pages.** The owner saw on 2026-09-24 that the
   dashboard and sign-in pages are still wide. It follows the centred-layout
   decision and uses the speechrelay-ui skill. Do it when the release leaves
   time, or first if the release is blocked. The test login now makes a signed-in
   dashboard screenshot possible.

Then #236, #228, #232, and #52/#53 after the release.

## Pending owner questions

No owner input needed to start. The owner asked for `vercel` and the #238 edits to
run without asking; agents may not change their own permissions, so the rule
lines were given to the owner to add. Until then `vercel` asks. The owner ran the live checklist on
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
- A live pass signs in through #238's test login; the test user's rolling
  24-hour playground window must have room: count the sessions the pass needs
  first (LESSONS).
- **#151, #180, #193, #219:** as recorded in their issues.
- **#155:** its earlier throwaway waitlist row is still there for the owner.
  **#118** stays the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
