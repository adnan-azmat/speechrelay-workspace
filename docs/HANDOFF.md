# Handoff

Last updated: **2026-10-05** (UTC; session 38). #319 cleared play's lint
warning without changing teardown (live on `0b65617`), and #320 turned the
fixture-only fixes into live evidence in one 22-minute fleet window: six of
seven items live, the returning open word not reproducible on HEAT4 (filed
#321). #263 still waits for its date. The owner kept #280 parked and chose a
short next session of three small tasks.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `c5455d8` | adds only the DECISIONS entry; receipt written (governance and hygiene pass); CI green |
| speechrelay-control | `d9ec540` | unchanged this session; CI green |
| speechrelay-play | `0b65617` | format, lint (no problems), typecheck, 328 tests, build, check-bundle, 80/80 Chromium e2e; receipt written (5/5); CI green; Vercel production deployment created and live |
| speechrelay-www | `19579dd` | unchanged; CI green |
| speechrelay-docs | `5f3dd9d` | unchanged; CI green |
| speechrelay-status | `21b711e` | unchanged (not deployed) |

**What changed this session (each pushed)**

- **#319 (closed):** speechrelay-play `0b65617` holds the first render's
  `cancelStartup` in `useState` and lists it as the unmount effect's
  dependency; a new e2e (`keeps the socket and microphone open while a
  session re-renders`) failed first against the naive `[cancelStartup]` fix.
  Screens and keyboard: [hooks-319](planning/2026-10-05/hooks-319/).
- **#320 (closed):** one window, 05:32:29Z–05:54:19Z (about 0.36 h, roughly
  $0.25), image `cuy`, capacity back to 0, closed probe pass. Live: Stop and
  export, the 30 s Finish timeout, a stalled Check again (held in the
  browser, 20.03 s), a paused window past 1500 words, history Off (limited
  user, setting restored to 30 days), an empty Recordings list. Not
  reproducible live: a returning speaker's open word, because HEAT4 never
  sends one. Evidence:
  [live-evidence-320](planning/2026-10-05/live-evidence-320/README.md).
- Filed #321 (play legend promises open words HEAT4 never shows) and #322
  (control states a failed Check again twice).
- Owner answers recorded (DECISIONS 2026-10-05, session 38): #280 stays
  parked; next session is #321, #322, #263.
- Nothing built or deployed to Azure. Fleet image is still **cuy** (core
  `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: small, three tasks (the owner accepted fewer than five because nothing
else is ready). After each front-end push, confirm Vercel created a
deployment for the SHA (LESSONS, the Vercel entry). Push each repository once
per task.

1. **#321 (play): show the open-word legend only when an open word has been
   shown.** HEAT4 sends none, so the legend must not appear on the served
   engine; the `dicon` rollback keeps it. Test both cases; lint, tests, build,
   e2e, 375/768/1440 screenshots and keyboard.
2. **#322 (control): one failure sentence for a failed Check again**, keeping
   "Showing the last loaded list." and announcing the outcome once; focus
   stays on Check again. Test, checks, screenshots and keyboard.
3. **#263 (core, read-only): observe the blob-version cleanup, only on or
   after 2026-10-07.** List the `content` container with versions and record
   counts only. Confirm no previous version of a blob deleted more than ten
   days earlier remains. Before 2026-10-07, leave it blocked and say so.

**Safe alternate:** if the date has not come, finish #321 and #322 and leave
#263 blocked on the date.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model. This session granted no exposure.
- Payments and the merchant of record (#71) stay decided-later.
- #280 is parked by the owner (no quality claim planned); ask about its
  margin only if a quality claim is wanted.

## Live holds and prior-session evidence

- #263: observe blob-version cleanup **from 2026-10-07**.
- #264: per-key concurrency across worker VMs cannot be verified on one VM.
- #280: parked by the owner; no benchmark or model work ran here.
- #248: hosted observability stays cost-blocked; #41's free monitor stays.
- #9/#91: subscription and commercial hosting holds are unchanged.
- #217's projection fence stays authoritative; never roll control back before
  its fence deployment.
- No Neon grant is open.
- Visitor statistics are live; Hobby includes 50,000 events a month for the
  team, after which collection pauses. Nobody watches the count yet.
- The limited test user's history setting is back at 30 days (2592000) after
  #320; its allowance read 1800 s remaining afterwards (a 300 s grant
  reserved until reconciled).
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture; it stays unstaged and can be deleted by
  hand. Old lane worktrees under `../SpeechRelay-lanes/` (issues 203–213)
  are detached and unused.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
  #305–#312.
- [Live evidence pass](planning/2026-10-05/live-evidence-320/README.md):
  #320, the live state of fixes accepted on fixtures.
- [Structural UI delivery](planning/2026-10-04/structural-ui/README.md):
  #314–#316, delivered in session 33.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
