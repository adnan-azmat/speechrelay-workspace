# Handoff

**2026-10-20 targeted experiment:** #338 now includes a follow-up
[Modal startup report](planning/2026-10-20/modal-startup/README.md). Isolated GPU
dense attention cut measured warm-up from 128 s to 4.7–7.2 s. Fresh private
calls took 37–99 s; a verified fresh WebSocket connection took 37.25 s and a
warm repeat 1.27 s. Four full 120 s optimized sessions (one engine, three
WebSocket) matched the original GPU word-sequence hash on this one clip.
WebSocket partial lag was 0.82–0.90 s median and 0.98–1.90 s p99 from Singapore
to US east; not browser, meeting-quality or concurrency acceptance. The new
snapshot attempt returned no readiness before cancellation. Production source,
defaults, deployment and launch remain unchanged. Recommend explicit Prepare,
a five-minute warm tail, and quality/capacity checks before adopting the GPU
variant. Pre-extracted weights and regional routing are unmeasured next steps.
All ten experiment app records are stopped, no experiment containers remain,
and both temporary model volumes are deleted. First-pass posted billing is
$0.39035808; follow-up charges have not appeared. Reports, authorization and
outcomes are local and uncommitted; preserve them. Fresh Oct 20 doctor found
core at `04883c8` with green CI and all five site CIs failing. Existing local
handoff, standing-rule and lesson edits were preserved. The ready tasks below
remain untouched; #93 is parked pending a launch decision.

Last updated: **2026-10-06** (session 42). All three control tasks are
closed and live: #328 (the internal Playground project left out of the
API lists), #329 (one name, "recordings", across the dashboard and
sign-in) and #327 (Usage in words, with ended playground grants folded).
#263 waits for 2026-10-07 UTC. Next session: #334 and #335 (control,
Usage and durations), #336 (docs), then #263.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `b202226` | unchanged since session 40; CI green |
| speechrelay-www | `5a1a19e` | unchanged this session; receipt from session 41; CI green |
| speechrelay-docs | `0878818` | unchanged this session; receipt from session 41; CI green |
| speechrelay-play | `31bed19` | unchanged this session; receipt from session 41; CI green |
| speechrelay-control | `7a53eb0` | format, lint (0 errors), typecheck, 608/608 tests, build; CI green with every step; Vercel production deployment success; RECEIPT |
| speechrelay-status | `dfac649` | unchanged this session; receipt from session 41; CI green; not deployed |

**What changed this session (control pushed once, at `7a53eb0`)**

- **#328 (closed):** speechrelay-control `9292f3c`. `listApiProjects`
  leaves out the project the first playground token creates (slug in
  `src/lib/playground-project.ts`); Settings' rows read "Playground
  recordings" and "API project: Default"; Usage's groups read
  "Playground" and "API project: <name>".
- **#329 (closed):** speechrelay-control `521e1bf`. "Recordings" for what
  is kept and "How long recordings are kept" for the setting, on the
  sign-in page, Overview, Recordings, a recording and Settings; the
  before/after table is on the issue.
- **#327 (closed):** speechrelay-control `7a53eb0`. Usage describes keys
  in words (`scopeDescription`), uses `durationLabel`, folds ended
  playground grants behind one `<details>`, and points remaining time at
  the Overview.
- Evidence: [local render and live check](planning/2026-10-06/control-327-329/README.md).
  Live, as both test users: one project, the two named rows, no scope
  names, no "history" or "retention", Usage 1,149 px at 375 px (13,745
  before), the fold opens and closes from the keyboard, no overflow, no
  console errors.
- Filed: #334, #335, #336. No owner answers; no fleet window, nothing
  built or deployed to Azure. Fleet image is still **cuy** (core
  `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: four tasks (medium). #334 and #335 change the same control files
(`presentation.ts`, `usage-table.tsx`), so do #334 first and push control
once at the end of each task, or once for both if they finish together.
Each follows the `speechrelay-ui` skill: screenshots at 375/768/1440 and
keyboard evidence, live as the test-login users with the `live-checks`
skill (`docs/planning/2026-10-06/control-327-329/live/check.mjs` is a
read-only dashboard pass to adapt). Confirm the Vercel deployment for each
pushed SHA (LESSONS, the Vercel entry). A local render needs a real
Postgres: `control-327-329/local/seed-pg.mjs` and `review.mjs`.

1. **#334 (control): durations name hours.** `durationLabel` names hours
   from 60 minutes (the exempt Usage total reads "1073 minutes 21
   seconds"); list what each caller now reads; Settings' private `label()`
   gives way to `retentionLabel`.
2. **#335 (control): Usage keys as rows.** The rule-separated row pattern
   of the key inventory and Recordings instead of a table (the Quota column
   scrolls at 375 px), and each playground grant named by its issue time,
   not "playground". What is counted does not change (#305).
3. **#336 (docs): the Data retention page names the dashboard's places.**
   "Settings → How long recordings are kept" and "Delete recording"; no
   duration or fact changes; legal pages are out of scope.
4. **#263 (core, read-only): observe the blob-version cleanup, only on or
   after 2026-10-07 (UTC).** List the `content` container with versions and
   record counts only. Confirm that no previous version of a blob deleted
   more than ten days earlier remains. Before that date, leave it blocked
   and say so.

**Safe alternate:** if #263's date has not come, do 1–3 and leave it
blocked. None needs an owner answer. After these, the queue has no ready
issue that is not blocked on the owner (#93, #71, #91, #9); the next
session should say so when choosing tasks.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model (not asked in sessions 41–42). No exposure was
  granted.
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
- The limited test user's recordings setting is 30 days; its overview read
  "34 minutes 30 seconds … left, of 60 minutes" in sessions 40 and 42, and
  its Usage lists 14 ended playground sessions; no grant was used.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture; it stays unstaged and can be deleted by
  hand. Old lane worktrees under `../SpeechRelay-lanes/` (issues 203–213)
  are detached and unused.

## Durable audit records

- [Session 42 evidence](planning/2026-10-06/control-327-329/README.md): #327–#329.
- [Session 41 live evidence](planning/2026-10-06/README.md): #330–#332.
- [Signed-in journey audit](planning/2026-10-05/journey-audit/README.md):
  #324–#332, all closed.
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
