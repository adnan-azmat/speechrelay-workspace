# Handoff

Last updated: **2026-09-23** (#221 closed; #215 checkpoint 1 and migration 0015)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [diagnostics and continuation receipt](planning/2026-09-23/diagnostics-continuation/PUBLICATION.md).
Prior: [final Café receipt](planning/2026-09-23/cafe-final/PUBLICATION.md),
[recovery and print receipt](planning/2026-09-22/recovery-print/PUBLICATION.md).
The only production change this session was the owner-authorized additive
migration `0015`. No cloud resource, storage/API activation, legal change or
live-account mutation occurred.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff and durable evidence |
| dicon_serve | `35bdc8f` | DECISIONS: migration 0015 authorized and applied |
| speechrelay-control | `efbf289` | #221 at `b8bfaae`; #215 checkpoint 1 at `39bffce`; traps |
| speechrelay-www | `3c639a8` | Unchanged |
| speechrelay-docs | `2eada31` | Unchanged |
| speechrelay-play | `a607527` | Unchanged |
| speechrelay-status | `9ffe803` | Unchanged; still an undeployed scaffold |

Production Neon has 16 applied migrations (`0000`–`0015`). All consumers still
pin www producer `389609c`. Builds here use the webpack/WASM fallback; CI is
authoritative.

## This session

- **#221 closed** (speechrelay-control `b8bfaae`). The token route's
  projection-failure log is the step plus a constant `classifyFailure` class and
  a checked status. It carries no error text, entity or SQL parameters. The
  sentinel tests cover an installed-SDK 400, a plain object, a nested cause and
  wrapped SQL; re-adding `describeError` fails all four. Security review
  accepted, with both notes applied. CI, the audit and the Vercel deploy
  succeeded.
- **#215 checkpoint 1 landed** (speechrelay-control `39bffce`).
  - Migration `0015` and the one-page `ContentBlobPageClient` adapter; the
    bounded, If-Match `readText`; exact Azure SDK pins.
  - Review accepted with notes, and three fail-closed gaps were fixed: the
    empty-marker EOF, missing headers and non-canonical encoding.
  - The owner authorized `0015`. It was applied to production before the push
    and verified: 16 entries, 13 constraints, 4 indexes, rows unchanged,
    health `ahead` → 200.
  - Nothing uses the new code yet. #215 stays `status:in-progress` with its
    next steps in the checkpoint comment.
- **#216** stays blocked. The schema/adapter half of its prerequisite is done;
  it still needs #215's shared scan-progress module.

## Next session

Recheck #215's latest comment, speechrelay-control history and checkouts. Both
tasks finish #215; do them in order and keep storage off:

1. **#215 checkpoint 2 — consumers first.** `dashboard/types.ts`, the data
   loader, `src/app/dashboard/requests.ts` and `history-panel.tsx` accept the old
   payload and the new `sync_progress` (absent means unconfirmed). Add the
   issue's partial/complete/retry copy and Check again control, and preserve
   #206/#207. Inventory external `/api/sessions` consumers. Use the SpeechRelay UI
   skill, with 375/768/1440 and keyboard/focus evidence for loading, partial,
   complete-empty, failure, expired-auth and storage-off.
2. **#215 checkpoint 3 — the producer.** A shared scan-progress module:
   claims/leases, fenced commits, retries, owner-row locks, bounded deletion
   retry and cleanup, exactly per the design's scheduling and decision sections.
   Session-sync adopts `ContentBlobPageClient` (its fakes gain the page methods),
   and `GET /api/sessions` adds `sync_progress` with the legacy `sync` mapping.
   Port the #212 harness and write acceptance tests 1–9. Run the independent
   reviewer and security review. No further migration is needed. If this is too
   large for one session, land it in reviewed steps and keep #216 blocked until
   the module is accepted.

## Pending owner question

No owner input needed for the next session. Migration `0015` is authorized and
applied (DECISIONS 2026-09-23). The UI copy for #215 is already fixed by the
issue and design. Existing legal, storage, live-account and exposure gates are
unchanged; any further migration needs its own ask.

The read-only [remaining UI/UX queue](planning/2026-09-23/cafe-final/UI-QUEUE.md)
from the previous session is still current.

## Live holds and prior-session evidence


- #107 remains held. Production schema is at `0015` (16 applied); the migration
  enabled nothing. Storage is not enabled
  and `store_content` refuses it. #172/#108/#132 and #143 dashboard half remain
  under the same gate. Legal edits, CRON_SECRET, monitored-mailbox confirmation,
  owner-driven independently signed-in OAuth and release receipt keep their rules.
- #87 remains P0/blocked on deployed worker verification; do not broaden it into
  serving work. API access remains closed. #93 release bar is not silently changed.
- #201 Finish, #142 long-session and #189 finished-session handoff still need the
  already specified live running-fleet evidence. Do not start the fleet for them.
- #173 was implemented/pushed/deployed at control `3b1ba2e`: one key inventory,
  row-local actions, local dates and long-label wrapping; historical 381 tests/47
  files and clean receipt. Explicit signed-in keyboard pass waits on #107.
- #182 was implemented/pushed at status `0fba1fe`, not deployed: explicit
  no-source/unobserved states and separate incident history. Its prior 91-test
  receipt/three-width evidence is preserved; current local keyboard acceptance
  is still separate. Do not substitute pre-#182 audit screenshots.
- #151 was implemented/pushed/deployed at play `f02dbfd`: contemporaneous raw
  route 38,387 → 31,127 bytes, first-load gzip 185.8 → 183.7 kB; historical 232
  tests/43 fixture e2e. Original <10 kB raw failed. #211 explicitly adopted the
  measured purpose-based criterion and closed it; do not repeat the split.
- #180 publication/served-source prerequisite is now verified by #208. #193 retains
  physical-device/browser criteria. #219 restores legal identity and now also
  completes the docs printable-code criterion (long lines and collapsed helper).
  Other review residuals live in their issues and acceptance-211.md, not an
  owner-only blanket hold. Routine fixture acceptance does not replace live gates.
- #116/#117/#137/#138/#155/#157/#159/#191 remain previously closed. #155's prior
  throwaway waitlist row remains for the owner; this session submitted no forms.
  #118 remains the playground waitlist destination prerequisite. #196 research-only.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md),
[follow-through receipt](planning/2026-09-22/follow-through/PUBLICATION.md),
[current receipt](planning/2026-09-22/recovery-print/PUBLICATION.md).
Current issue comments remain authoritative for live residuals.
