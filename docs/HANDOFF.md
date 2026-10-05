# Handoff

Last updated: **2026-10-06** (session 41). All four handoff tasks that could
run are closed and live: #333 (Next 16.3.6, the advisory fixes and the one
owner-approved ignore; the Dependency audit is green in all five front
ends), #330 (play's sign-in line), #332 (play's 404 header) and #331 (one
three-speaker example on www and play). #263 waits for 2026-10-07. Next
session: the three control findings #327–#329, then #263.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `b202226` | unchanged this session; receipt from session 40; CI green |
| speechrelay-www | `5a1a19e` | format, lint, typecheck, test, build, check-bundle; CI green; Vercel production deployment success; receipt written, all checks pass |
| speechrelay-docs | `0878818` | the same checks; CI green; deployment success; receipt written, all checks pass |
| speechrelay-play | `31bed19` | the same checks and e2e 82/82; CI green; deployment success; receipt written, all checks pass |
| speechrelay-control | `813e064` | the same checks; `tests/integration.test.ts` (untouched) timed out at 5 s under load and passed 16/16 alone with a 60 s budget; CI green with every step; deployment success; the receipt records `test: fail`, written at load 27; CI is authoritative (STANDING) |
| speechrelay-status | `dfac649` | the same checks (it has no `check-bundle`); CI green; not deployed; receipt written, all checks pass |

**What changed this session (each pushed)**

- **#333 (closed):** `next` and `eslint-config-next` 16.3.6, `brace-expansion`
  overrides, and GHSA-vfj7-8cjw-p6xm in `pnpm.auditConfig.ignoreGhsas` with
  its reason in `audit.yml`. Dependency audit and CI green on every SHA;
  four deployments success. Commits:
  - speechrelay-www `835b616`
  - speechrelay-docs `6c2be36`
  - speechrelay-play `cb85215`
  - speechrelay-control `22df432`
  - speechrelay-status `a95462c`
- **#330, #332 (closed):** speechrelay-play `b6c05db` (the sign-in line is
  its own line, hidden when signed in) and `a39dd9b` (the 404 page makes
  the account read). Seen live signed out and as the exempt user at
  375/768/1440: [evidence](planning/2026-10-06/README.md).
- **#331 (closed):** speechrelay-www `5a1a19e` removes the replay's
  playground variant (it also played a two-voice recording); one recording,
  `conversation-cafe.mp3`. Live: both sites show Mara, Jon and Noor, serve
  identical audio, and the replay's turns follow it identically. Re-pinned
  once in:
  - speechrelay-play `31bed19`
  - speechrelay-docs `0878818`
  - speechrelay-control `813e064`
  - speechrelay-status `dfac649`
- No owner answers this session; no fleet window, nothing built or deployed
  to Azure. Fleet image is still **cuy** (core `6d31920`, deployment
  `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: four tasks (medium). #327, #328 and #329 are speechrelay-control
dashboard work on the overview, Settings, Recordings and Usage pages, so
take them together and push control once per task. Each follows the
`speechrelay-ui` skill: screenshots at 375/768/1440 and keyboard evidence,
checked live as the test-login users with the `live-checks` skill. After
each push, confirm the Vercel deployment for the SHA (LESSONS, the Vercel
entry).

1. **#328 (control): the internal Playground project.** Keep the project
   the first playground token creates out of the API project switcher and
   the API retention list, or name it for what it is; label the retention
   rows "Playground recordings" and "API project: Default". Nothing about
   retention or keys changes server-side. Check the usage page's grouping
   in the same change.
2. **#329 (control): one name for kept recordings.** One noun
   ("recordings") and one name for the setting across the sign-in page,
   overview, Recordings and Settings; the issue gets a before/after table
   of every changed string. Legal pages and play's owner-approved consent
   paragraph are out of scope.
3. **#327 (control): Usage in words.** No wire scope names, durations
   through `durationLabel`, expired playground grants folded into one
   summary with a keyboard-operable disclosure, remaining time pointed at
   the Overview. What is counted does not change (#305).
4. **#263 (core, read-only): observe the blob-version cleanup, only on or
   after 2026-10-07 (UTC).** List the `content` container with versions and
   record counts only. Confirm that no previous version of a blob deleted
   more than ten days earlier remains. Before that date, leave it blocked
   and say so.

**Safe alternate:** if #263's date has not come, do 1–3 and leave it
blocked. If the control work runs long, finish and push the tasks in order
and carry the rest; none needs an owner answer.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model (kept parked again in session 40; not asked in
  session 41). No exposure was granted.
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
- The limited test user's history setting is 30 days; its overview read
  "34 minutes 30 seconds … left, of 60 minutes" in session 40, which used
  no grant.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture; it stays unstaged and can be deleted by
  hand. Old lane worktrees under `../SpeechRelay-lanes/` (issues 203–213)
  are detached and unused.

## Durable audit records

- [Session 41 live evidence](planning/2026-10-06/README.md): #330–#332.
- [Signed-in journey audit](planning/2026-10-05/journey-audit/README.md):
  #324–#332; #327–#329 are still open.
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
