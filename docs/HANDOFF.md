# Handoff

Last updated: **2026-10-05** (UTC; session 40). #323 walked the signed-in
journey on production and filed #324–#332. The three smallest findings
(#324, #325, #326) are fixed and verified live. The weekly Dependency
audit went red in all five front ends on a critical Next.js advisory that
does not reach our code (#333, next session's first task). The owner approved moving
play's sign-in line out of the consent paragraph (#330) and showing three
speakers in play's example (#331), and the audit ignoring one lint-only
advisory that has no fix (#333). #263 still waits for its date.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `b202226` | adds only two DECISIONS commits (`d203d30`, `b202226`); receipt written (governance and hygiene pass; runs at the 10 s cap under load first recorded governance `unknown`, then passed on a rerun) |
| speechrelay-control | `ec93794` | format, lint, typecheck, 605 tests, build before the push; CI green with every step; Vercel production deployment live. The receipt records `test: fail`: twice at load 31–34, `tests/integration.test.ts` (untouched) hit its 5 s limit, and alone with a 60 s budget it passes 16/16. CI is authoritative (STANDING). The weekly Dependency audit failed (#333) |
| speechrelay-play | `9ee80ed` | unchanged; CI green; the weekly Dependency audit failed (#333) |
| speechrelay-www | `19579dd` | unchanged; CI green; the weekly Dependency audit failed (#333) |
| speechrelay-docs | `5f3dd9d` | unchanged; CI green; the weekly Dependency audit failed (#333) |
| speechrelay-status | `21b711e` | unchanged (not deployed); the weekly Dependency audit failed (#333) |

**What changed this session (each pushed)**

- **#323 (closed):** the audit on production, signed out and as both
  test-login users, at 375/768/1440 with keyboard, no fleet window:
  [journey-audit](planning/2026-10-05/journey-audit/README.md). No sideways
  scroll anywhere, the Menu and Delete focus behaved correctly, and every Tab
  stop drew a ring. Nine findings filed.
- **#324, #325, #326 (closed):** speechrelay-control `01ba42d` shows
  Usage's "As of" time in the reader's zone and names the zone once.
  speechrelay-control `b2c166a` says "Delete recording" and "this
  recording's audio" (the API is unchanged), and speechrelay-control
  `ec93794` lower-cases "then type DELETE". Seen live:
  [fixes](planning/2026-10-05/journey-audit/fixes/README.md).
- Owner answers recorded (DECISIONS 2026-10-05, session 40).
- No fleet window, nothing built or deployed to Azure. Fleet image is still
  **cuy** (core `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: five tasks. #333 comes first because it is a security update; the
other four concern the playground page. After each front-end push, confirm
that Vercel created a deployment for the SHA (LESSONS, the Vercel entry).
Push each repository once per task. Tasks 2–4 follow the `speechrelay-ui`
skill: screenshots at 375/768/1440 and keyboard evidence.

1. **#333 (all five front ends, P1): Next 16.3.6 and the advisory fixes.**
   The weekly Dependency audit went red on `main` in all five on
   2026-10-05. The critical next/og RCE (GHSA-vcvr-r3jv-pc5j) does not
   reach our code (no `ImageResponse`; the share cards are static PNG
   files), but it is the deployed framework. Pin `next` and
   `eslint-config-next` to 16.3.6, override `brace-expansion` to its patched
   lines, and add only GHSA-vfj7-8cjw-p6xm (`braces`, no fix, lint tooling
   only) to `pnpm.auditConfig.ignoreGhsas` with its reason (owner,
   DECISIONS 2026-10-05). Run every check. Push www, docs, play and control
   (each push deploys) and status. Confirm each deployment and a green
   audit.
2. **#330 (play): move "Sign in with Google or GitHub to start." out of the
   consent paragraph** (owner, DECISIONS 2026-10-05). Show it only while
   nobody is signed in, including the signed-out server render before Start
   (#129). The rest of the paragraph stays word for word. Update
   `tests/content-policy.test.tsx` to the new structure. Check it live as
   the exempt user and signed out.
3. **#332 (play): fill the 404 page's header account slot.** Start the one
   account read the playground uses through the existing store, so the
   header and footer agree, with one request per page (LESSONS: two
   components fetching one endpoint).
4. **#331 (speechrelay-www, then all four consumers): play's example shows
   Mara, Jon and Noor.** Drop the `playground` variant's remap in
   `src/design/transcript-replay.tsx`, then `vendor-pin.mjs rehash` and
   re-pin speechrelay-play, speechrelay-docs, speechrelay-control and
   speechrelay-status once. Check www and play renders, and the replay's
   audio and timing in both.
5. **#263 (core, read-only): observe the blob-version cleanup, only on or
   after 2026-10-07.** List the `content` container with versions and record
   counts only. Confirm that no previous version of a blob deleted more
   than ten days earlier remains. Before 2026-10-07, leave it blocked and
   say so.

**Safe alternate:** if the date has not come, do 1–4 and leave #263
blocked. If #333 takes longer than expected, carry #331 to the next
session, after #333's pins have landed in the consumers. The control findings #327, #328 and #329 (Usage wording, the
internal Playground project, one name for kept recordings) are ready for
the session after; they share Settings and the overview, so take them
together.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model (kept parked again in session 40). This session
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
- The limited test user's history setting is 30 days; its overview read
  "34 minutes 30 seconds … left, of 60 minutes" in session 40, which used
  no grant.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture; it stays unstaged and can be deleted by
  hand. Old lane worktrees under `../SpeechRelay-lanes/` (issues 203–213)
  are detached and unused.

## Durable audit records

- [Signed-in journey audit](planning/2026-10-05/journey-audit/README.md):
  #324–#332.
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
