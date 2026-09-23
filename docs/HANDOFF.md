# Handoff

Last updated: **2026-09-23** (#166, #185 and #179 accepted and closed; #167
blocked on live dashboard checks; a bounded live pass found #233)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [chrome and identity acceptance](planning/2026-09-23/chrome-acceptance/README.md).
Prior: [design-system acceptance](planning/2026-09-23/design-acceptance/README.md).
No migration, storage/API activation, legal change or live-account mutation
happened. The fleet was up for one bounded, owner-approved pass (below) and is
back at capacity 0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and the evidence folder |
| dicon_serve | `5309a36` | DECISIONS and AZURE_VALIDATION §28 only |
| speechrelay-www | `7c1a5a9` | #185 footer fix in `src/design/`; deployed |
| speechrelay-docs | `4c9eed8` | Re-pinned to the www producer; deployed |
| speechrelay-play | `6164356` | Re-pinned; footer access follows the account; deployed |
| speechrelay-control | `564594d` | Re-pinned; signed-in footer offers Dashboard; deployed |
| speechrelay-status | `7aab6a8` | Re-pinned; undeployed |

All four consumers pin www producer `7c1a5a9`. Production Neon has 16 applied
migrations (`0000`–`0015`). Builds here need `next build --webpack` (the
host has no native SWC). Runs are rationed: push each repository once per
finished task and the workspace once per session.

## This session

- **#166 closed.** Every criterion was verified; no token changed.
- **#185 closed after two fixes.** The footer now stays at the bottom of
  short pages. It ends its routes with Sign in (Dashboard where the site knows
  the visitor is signed in) and links the DPA on every site.
- **#179 closed.** The menu passes Enter, Escape and focus return on all five
  sites. The owner confirmed the signed-in UI live.
- **#167 is `status:blocked` + `needs-owner`.** It needs the dashboard's own
  error and loading pages, and the Slow 3G navigation to the dashboard, both
  signed in and live. Everything else is verified.
- **Live pass:** 10:14:59Z–12:15:32Z, about $1.37 (AZURE_VALIDATION §28). The
  owner's ~110 s session showed growing lag and lost the last words at Finish:
  **#233**, filed P1. The worker logs were lost at scale-in.
- **Filed from exploration:**
  - #229: docs topics into a sidebar; one label, Pricing, has two targets.
  - #230: rewrite the docs for callers, not implementers.
  - #231: the play desktop layout leaves half the page empty, and its headings
    look disabled.
  - #232: status has the stock 404.

## Next session

Why fewer: #233 is one large investigation in `dicon_serve` with Slurm runs;
the docs pair #229 then #230 is the session after it.

1. **#233: long sessions lag and lose the last words.** Build the offline
   reproduction the issue specifies: a real ~120 s two-speaker WAV streamed
   over the WebSocket at 1× on Slurm, never on the login node. Measure partial
   lag per 10 s, merged partials and RTF, and compare the last 10 s against an
   offline decode.
   - Settle hypotheses A (no right-context padding on the final flush),
     B (diarizer tail frames) and C (per-session growth) with numbers.
   - Fix A with a regression test if it holds.
   - Make worker logs survive scale-in, or document capturing them first.
   - The owner did not notice whether the client reported dropped audio;
     the reproduction must settle it.
   - No fleet is needed for this. A later live check of the fix needs the
     same bounded approval as this session's.

## Pending owner questions

No owner input needed for the next session. #167's remaining checks need the
owner's signed-in run at the next live pass. Raising the ingress tier again
needs its own approval (DECISIONS 2026-09-23); the approval was for one pass.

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
  handoff:** these still need the running-fleet evidence already specified.
  #233 overlaps #201 and #142; read them together.
- **#173** (speechrelay-control `3b1ba2e`): its signed-in keyboard pass waits
  on #107.
- **#151, #180, #193, #219:** as recorded in their issues.
- **#155:** its earlier throwaway waitlist row is still there for the owner.
  **#118** stays the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
