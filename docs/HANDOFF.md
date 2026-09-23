# Handoff

Last updated: **2026-09-23** (docs issues #127, #133, #140 and #158 closed after a rendered read; #227 landed)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [docs rendered read](planning/2026-09-23/docs-review/README.md) and
[#227 allowance line](planning/2026-09-23/allowance-227/README.md).
Prior: [playground UI acceptance](planning/2026-09-23/ui-acceptance/README.md).
No migration, cloud resource, storage/API activation, legal change or
live-account mutation happened this session.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `9b19001` | Actions-rationing decision; CI green |
| speechrelay-control | `c7dc2a2` | Workflow rationing; CI and audit green; deployed |
| speechrelay-www | `9968f20` | Workflow rationing; CI and audit green; deployed |
| speechrelay-docs | `b6529d4` | Workflow rationing; CI and audit green; deployed |
| speechrelay-play | `e0b2697` | #227 allowance line capitalised; CI green; deployed |
| speechrelay-status | `c9d7866` | Workflow rationing; CI and audit green; undeployed |

Production Neon has 16 applied migrations (`0000`–`0015`). All consumers still
pin www producer `389609c`. Builds here use the webpack/WASM fallback.

**GitHub Actions runs again** (owner moved to GitHub Pro). CI and the
Dependency audit are green on every repository's `main` HEAD below, which
covers every SHA pushed on local checks during the block. Runs are now rationed
(DECISIONS 2026-09-23, "GitHub Actions runs are rationed"): push each
repository once per finished task and the workspace once per session.

## This session

- **#127, #133, #140, #158** (docs `b6529d4`, unchanged) closed. Each was
  checked on a local production build at 375, 768 and 1440 px: 0 px overflow
  and a solid focus outline on every Tab stop. The facts match
  `dicon_serve/docs/API.md` and the contract: all 18 error codes appear, and
  `ApplicationHealthState` is not published.
- **#227** closed. Play `e0b2697` starts every allowance line with a capital
  letter, and the tests now pin the exact wording. The full local suite passed
  (265 tests). A 375 px fixture screenshot shows the change.

## Next session

Accept three cross-site configuration issues that are in `status:review`. No
issue is `status:ready`. Checking them needs only read-only `curl -sI` against
the deployed sites, plus local builds. Keep storage off and do not start the
fleet.

1. **#125 and #160: security and cache headers.** Both come from the same
   `next.config.ts` `headers()` rule in www, docs, play and control. Using
   `curl -sI`, check each deployed host for HSTS, nosniff, frame-deny, the
   referrer and permissions policies (play allows `microphone=(self)`), the
   enforced and report-only CSP, and the cache control: public with
   `max-age=300` on the three static sites, `private, no-store` on control,
   and immutable `/_next/static`. Close each issue whose acceptance holds. Do
   not move the report-only CSP to enforcing without an owner decision.
2. **#162: first-load JavaScript budget.** Run `pnpm build && pnpm check-bundle`
   in each front end, record the gzipped kB per route against each committed
   budget, and redo the falsification on docs. Close the issue if its
   acceptance holds.
3. **#152: share cards and icons.** It was already verified live. Re-check the
   icon and `og:` responses with `curl`, inspect one rendered share image, and
   close it.

## Pending owner question

No owner input needed for the next session. Existing legal, storage, live-account and exposure gates are
unchanged, and any migration needs its own ask.

## Live holds and prior-session evidence

- **#107 stays held.** Storage is not enabled and `store_content` refuses it.
  #172, #108, #132 and the dashboard half of #143 stay under the same gate.
  - `GET /api/sessions` does not check `CONTENT_STORAGE_LIVE`, as before. A
    direct API call in production therefore runs the new scan against the
    configured container and writes progress rows. The dashboard does not call
    it while storage is off.
  - Legal edits, CRON_SECRET, monitored-mailbox confirmation, owner-driven
    independently signed-in OAuth and the release receipt keep their rules.
- **#87** stays P0 and blocked on deployed worker verification; do not broaden
  it into serving work. API access stays closed. The #93 release bar is not
  silently changed.
- **#201 Finish, #142 long-session and #189 finished-session handoff** still
  need the live running-fleet evidence already specified. Do not start the
  fleet for them.
- **#173** (speechrelay-control `3b1ba2e`): implemented and deployed. Its
  explicit signed-in keyboard pass waits on #107.
- **#151** (speechrelay-play `f02dbfd`): closed under the criterion #211
  adopted. Do not repeat the split.
- **#180, #193 and #219:** as recorded in their issues and in acceptance-211.md.
  Routine fixture acceptance does not replace live gates.
- **Previously closed:** #116, #117, #137, #138, #155, #157, #159 and #191.
  - #155's earlier throwaway waitlist row is still there for the owner to
    handle.
  - #118 stays the prerequisite for the playground waitlist destination.
  - #196 is research-only.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md),
[current receipt](planning/2026-09-23/history-progress/PUBLICATION.md).
Current issue comments remain authoritative for live residuals.
