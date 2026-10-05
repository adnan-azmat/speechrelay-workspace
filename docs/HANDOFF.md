# Handoff

Last updated: **2026-10-05** (UTC; session 39). #321 hid play's open-word
legend until an open word appears (HEAT4 never sends one), and #322 made a
failed Check again say its failure once, verified live. #263 still waits for
its date. The owner chose an audit of the signed-in journey next (#323) and
kept #93 parked.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `2a07779` | adds only the DECISIONS entry; receipt written (governance and hygiene pass) |
| speechrelay-control | `e0211aa` | format, lint, typecheck, 604 tests, build; receipt written (5/5); CI green; Vercel production deployment live |
| speechrelay-play | `9ee80ed` | format, lint, typecheck, 328 tests, build, check-bundle, 80/80 Chromium e2e; receipt written (5/5); CI green; Vercel production deployment live |
| speechrelay-www | `19579dd` | unchanged; CI green |
| speechrelay-docs | `5f3dd9d` | unchanged; CI green |
| speechrelay-status | `21b711e` | unchanged (not deployed) |

**What changed this session (each pushed)**

- **#321 (closed):** speechrelay-play `9ee80ed` shows the legend for
  slanted words only once an open word has been shown in the session (kept
  in the `stream` state, no new hook); HEAT4 sends none, so it never shows
  there. Fixture evidence, screens and keyboard:
  [legend-321](planning/2026-10-05/legend-321/README.md).
- **#322 (closed):** speechrelay-control `e0211aa` puts a failed Check
  again's one sentence in the status and drops the repeating alert; an
  expired sign-in is left to the alert. Seen live as the exempt test user
  (failures made in the browser only):
  [history-322](planning/2026-10-05/history-322/README.md).
- Filed #323 (the signed-in journey audit) on the owner's choice.
- Owner answers recorded (DECISIONS 2026-10-05, session 39).
- No fleet window, nothing built or deployed to Azure. Fleet image is still
  **cuy** (core `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: three tasks; the audit is medium work. After each front-end push,
confirm Vercel created a deployment for the SHA (LESSONS, the Vercel entry).
Push each repository once per task.

1. **#323: audit the signed-in journey on production.** As both test-login
   users (`live-checks` skill), at 375/768/1440 px with keyboard: www →
   play sign-in → Prepare → control Overview, Recordings, a recording's
   page, Usage, Settings, and the shared chrome. Check each finding against
   HEAD, file each real one as its own issue, and keep the evidence under
   `docs/planning/<date>/journey-audit/`. No fleet window unless a finding
   needs one (standing fleet rule).
2. **Fix the two or three smallest findings from #323** under their own
   issues, with tests, checks, screenshots and keyboard. Brand, legal,
   storage/access and exposure findings go to the owner instead.
3. **#263 (core, read-only): observe the blob-version cleanup, only on or
   after 2026-10-07.** List the `content` container with versions and record
   counts only. Confirm no previous version of a blob deleted more than ten
   days earlier remains. Before 2026-10-07, leave it blocked and say so.

**Safe alternate:** if the date has not come, do #323 and its fixes and
leave #263 blocked on the date.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model (kept parked again in session 39). This session
  granted no exposure.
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
  reserved until reconciled). Session 39 used only the exempt user.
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
- Signed-in journey audit: #323 (next session).
- [Structural UI delivery](planning/2026-10-04/structural-ui/README.md):
  #314–#316, delivered in session 33.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
