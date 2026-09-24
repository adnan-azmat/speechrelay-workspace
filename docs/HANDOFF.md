# Handoff

Last updated: **2026-09-24** (#234 rolled and checked live, #229 and #167
closed; #230 is next with the owner's answer recorded)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [#234 rollout](planning/2026-09-24/rollout/README.md),
[#229 docs sidebar](planning/2026-09-24/docs-sidebar-229/README.md),
[#167 live dashboard](planning/2026-09-24/dashboard-167/README.md).
Prior: [#233 long-session tail](planning/2026-09-23/session-tail/README.md).
No migration, storage/API activation or legal change happened. One
owner-approved production data edit reset the owner's playground window
(DECISIONS 2026-09-24). The fleet is back at capacity 0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff, lessons, evidence folders |
| dicon_serve | `99389fe` | #234 test guard, digest pin, AZURE_VALIDATION §30, DECISIONS, traps |
| speechrelay-www | `7c1a5a9` | unchanged; deployed |
| speechrelay-docs | `9c157ce` | #229 sidebar; deployed |
| speechrelay-play | `6164356` | unchanged; deployed |
| speechrelay-control | `564594d` | unchanged; deployed |
| speechrelay-status | `7aab6a8` | unchanged; undeployed |

All four consumers pin www producer `7c1a5a9`. Production Neon has 16 applied
migrations (`0000`–`0015`). Builds here need `next build --webpack`. Runs are
rationed: push each repository once per finished task and the workspace once
per session.

**The fleet runs `cuf`** (`dicon-serve@sha256:63ab7c43…`, from `bc9846e`, with
the #233 fix), deployed as `sr234-image-cuf` on the template as last deployed
(`ef80747^`). `main.bicep` also carries the storage lifecycle policy from
`ef80747`, which has **never been deployed**; applying it is its own change.

## This session

- **#234 closed.** Image published (the first attempt failed on a test
  reading `docs/` inside the image; fixed in `bc9846e`), fleet rolled at
  capacity 0, live pass 01:33:11Z–02:18:18Z (45 min 7 s, about $0.51). Three
  website sessions ending in continuous speech; each live tail matches the
  fixed engine's decode of the same audio (Slurm 14073), and every worker
  logged `session.completed`. The session file was deleted.
- **#229 closed.** Docs topics are a sticky sidebar at ≥64rem and one closed
  disclosure below it; the topic "Pricing" is now "Pricing and quotas".
- **#167 closed.** Live, signed in, Slow 3G: `loading.tsx` at ~220 ms, the page
  at ~2.2 s, no shift, keyboard order checked at 375/768/1440.
- **Filed:** #235, the dashboard header's unstyled Sign out button.
- **Not started:** #230.

## Next session

1. **#230: rewrite the docs for callers, not implementers.** The owner decided
   that operator-only material leaves the public docs (DECISIONS 2026-09-24,
   "Operator material leaves the public docs"). Record before/after word
   counts per page. Get a cold read of the Quickstart from a separate agent
   that has not seen the code. `/retention` wording stays owner-gated.
2. **#235: style the dashboard's Sign out button like the other account
   actions.** It stays a form POST; a shared chrome change goes through www
   first. Signed-in screenshots use the e2e fixture; a live check is not
   required.
3. **#231: playground desktop layout and muted section headings.** UI skill,
   375/768/1440 screenshots signed out and on the signed-in fixture.

## Pending owner questions

No owner input needed for the next session.

## Live holds and prior-session evidence

- **#107 stays held.** Storage is not enabled and `store_content` refuses it.
  #172, #108, #132 and the dashboard half of #143 stay under the same gate.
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
