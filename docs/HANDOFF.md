# Handoff

Last updated: **2026-10-05** (UTC; session 37). The session delivered #313:
the approved privacy sentence went live first, then cookieless page-view
counting went live on all four sites, verified in Vercel's own data, with
control's session pages recorded shortened. #263 still waits for its date.
No issue was ready, so the owner chose the next session's work: play #319,
the live-evidence pass #320, then #263.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `63619fb` | adds only the DECISIONS entry; receipt written (governance `unknown` from the doctor's 10 s cap under load; 17/17 run directly); CI green |
| speechrelay-control | `d9ec540` | format, lint, typecheck, 601 tests, build; receipt written; CI green; Vercel production deployment created and live |
| speechrelay-play | `04d1a23` | format, lint (one existing warning, #319), typecheck, 328 tests, build, check-bundle; receipt written; CI green; deployed and live |
| speechrelay-www | `19579dd` | `7e8cb21`: format, lint, typecheck, 261 tests, build, check-bundle; `19579dd` is an empty redeploy commit; receipt written; CI green; deployed and live |
| speechrelay-docs | `5f3dd9d` | `c0c01ac`: format, lint, typecheck, 210 tests, build, check-bundle; `5f3dd9d` is an empty redeploy commit; receipt written; CI green; deployed and live |
| speechrelay-status | `21b711e` | unchanged (not re-pinned; it vendors the design system but is not deployed) |

**What changed this session (each pushed)**

- **#313 (closed):** www `acbda6f` published the approved sentence verbatim
  (privacy effective date 2026-10-05; terms and DPA keep 2026-09-24). The
  shared `src/design/site-analytics.tsx` (www `7e8cb21`) loads
  `/_vercel/insights/script.js` from the page's origin; its `beforeSend`
  keeps page views only, drops query strings and fragments, and shortens
  control's `src/lib/analytics.ts` routes. docs `c0c01ac`, play `04d1a23`
  and control `d9ec540` re-pin and render it. The CSP is unchanged. The owner
  enabled Analytics in all four projects from their own terminal. Vercel's
  data shows one test page view per site with country, app's as
  `/dashboard/sessions/[sessionId]`. Evidence:
  [analytics-313](planning/2026-10-05/analytics-313/README.md).
- Owner answers recorded (DECISIONS 2026-10-05, session 37): the policy
  change is not material, and the next session's work.
- Nothing built or deployed to Azure; no fleet window. A live check used the
  exempt test login to view one stored session; its saved state was deleted.
  Fleet image is still **cuy** (core `6d31920`, deployment `sr278-cuy`;
  AZURE_VALIDATION §45).

## Next session

Size: medium, three tasks. Play first, so the live pass also exercises it.
After each front-end push, confirm Vercel created a deployment for the SHA
(LESSONS, the Vercel entry). Push each repository once per task.

1. **#319 (play): clear the `exhaustive-deps` warning at
   `playground.tsx:420`** (`useEffect(() => () => cancelStartup(), [])`)
   without changing teardown. Write the test that fails against a naive fix
   first. Lint clean, all tests, local 375/768/1440 screenshots and keyboard.
2. **#320 (cross-repo, live): one fleet window for live evidence** of the
   fixes accepted on fixtures. These are Stop and export, the 30 s Finish
   timeout, a stalled history load (only if it can be induced harmlessly), a
   returning speaker's open word, a session paused past 1500 words, history
   off, and an empty Recordings list. Use `live-checks` with the test logins,
   capacity back to 0, and hours and cost on the issue. Mark each item live,
   not reproducible live (why), or failed (new issue). Scripted browser
   visits are not counted by Analytics, which is fine.
3. **#263 (core, read-only): observe the blob-version cleanup, only on or
   after 2026-10-07.** List the `content` container with versions and record
   counts only. Confirm no previous version of a blob deleted more than ten
   days earlier remains. Before 2026-10-07, leave it blocked and say so.

**Safe alternate:** if the fleet cannot open, finish #319 and #263 and
leave #320 blocked with the exact reason on the issue.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model. This session granted no exposure.
- Payments and the merchant of record (#71) stay decided-later.
- #280's matched quality gate needs an owner-set pass margin before any run.

## Live holds and prior-session evidence

- #263: observe blob-version cleanup **from 2026-10-07**.
- #264: per-key concurrency across worker VMs cannot be verified on one VM.
- #280: matched quality and all-eight identity evidence wait on the existing
  corpus and margin decision. No benchmark or model work ran here.
- #248: hosted observability stays cost-blocked; #41's free monitor stays.
- #9/#91: subscription and commercial hosting holds are unchanged.
- #217's projection fence stays authoritative; never roll control back before
  its fence deployment.
- No Neon grant is open.
- Visitor statistics are live; Hobby includes 50,000 events a month for the
  team, after which collection pauses. Nobody watches the count yet.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture; it stays unstaged and can be deleted by
  hand. Old lane worktrees under `../SpeechRelay-lanes/` (issues 206–213)
  are detached at control `3b1ba2e` and unused.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
  #305–#312.
- [Structural UI delivery](planning/2026-10-04/structural-ui/README.md):
  #314–#316, delivered in session 33.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
