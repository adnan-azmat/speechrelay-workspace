# Handoff

Last updated: **2026-10-04** (UTC; session 30). The session closed four
`speechrelay-control` fixes in its database, deletion and history paths:
#285, #287, #291 and #292.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `c0452e9` | unchanged; CI green |
| speechrelay-control | `b788df5` | pnpm test 577/577, format, lint, typecheck, build; receipt written; CI green |
| speechrelay-play | `4bdba4d` | unchanged; CI green |
| speechrelay-www | `bf8541a` | unchanged; CI green |
| speechrelay-docs | `e581f2a` | unchanged; CI green |
| speechrelay-status | `904dfff` | unchanged; CI green |

**What changed this session (control; each pushed and deployed)**

- **#285 (`bd96cd7`):** `getDb()` keeps one Drizzle client and pg pool per
  process on `globalThis` (a dev reload reuses it), with a pool `error`
  listener that logs only the failure class. Live: production answers
  `/api/health` 200 with schema level 17/17 through the shared client. Neon
  connection counts were not measured.
- **#287 (`47ab57d`):** the account-deletion request uses the bounded retry
  (20 intents, 3 pages, 25 deletes, 10 s); the unbounded helper and
  `ContentBlobClient.listBlobNames` are gone. Fixture evidence only; no live
  account deletion.
- **#291 and #292 (`b788df5`):** history reads and session DELETE settle
  within 20 s even when a body stalls; a stalled DELETE reads "Could not
  confirm the deletion"; a successful older-page retry clears the old alert;
  "Load older sessions" keeps focus (`aria-disabled`); a confirmed deletion
  stays out of a refresh or older page that answers late. Keyboard-only
  fixture at 375/768/1440 px:
  [evidence](planning/2026-10-04/history-291-292/README.md). No live history
  pass was run.
- Control's `tests/history-panel.test.tsx` holds a hook harness that drives
  a client component's real handlers without a DOM library; reuse it for
  #299 rather than writing another.

**The fleet does not carry #281/#282 yet.** Fleet image is still **cuy**
(core source `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45). CI is
the only image publisher (STANDING). A rollout follows the existing
worker-tier permission and the image's own template (core AGENTS); nothing
was built or deployed this session.

## Next session

Size: medium, four tasks, all in `speechrelay-control`, owner-free, no
migration expected (if one appears, stop and ask; STANDING). Read control's
`AGENTS.md` and `docs/TRAPS.md` first. Finish each before the next and push
control once per finished task (each push deploys control). #286 and #294
touch the public unauthenticated routes, so run control's security reviewer;
#305 and #299 are UI changes that need 375/768/1440 px screenshots and
keyboard focus (`speechrelay-ui` skill, `failure-states` and
`copy-clarity`).

1. **#286 (P2): serialize rate-limit decisions for the same bucket and
   address.** A transaction-scoped advisory lock (or equivalent) around the
   count and insert in `src/lib/rate-limit.ts`; prove it on the real
   `embedded-postgres` harness (STANDING, #217), not only PGlite.
2. **#294 (P3): reject null and non-object JSON bodies** in the waitlist and
   playground attempt handlers with their defined 400s. Same routes as #286.
3. **#305 (P2): stop presenting expired or revoked grant quota as remaining
   allowance** in `usage-table.tsx`; any current balance comes from the
   reconciled ledger rule (control TRAPS, #283).
4. **#299 (P2): keep recording context when a transcript or audio download
   fails** (401, 404, 503) on the history rows, the session page and the
   player fallback; keep the direct-to-Blob audio redirect.

**Safe alternate:** play's #295/#296 (`src/lib/transcript.ts`), then #298.
**#313** (visitor statistics) is ready with approved privacy wording and is
not scheduled yet. Remaining ready work: #288, #289, #293, #295, #296,
#298, #300–#304, #307–#313.

## Structural UI/UX work to schedule later

Owner-approved delivery tasks [#314/#315/#316](planning/2026-10-04/structural-ui/README.md)
are ready P3 enhancements: the playground as setup/live/result workspace,
recordings as a primary capture-to-review destination, and a free-product-first
dashboard. #314 owns existing sub-issues #300/#301/#302; #315 owns
#303/#311/#312. Implement each existing criterion once and verify the whole
journey on its parent; do not file or implement duplicates. #316 leaves quota
truth to #305 and commercial/API activation to their existing holds. When
scheduled, prefer #314 → #315 → #316, with shared-path changes sequential.
The four next-session tasks above remain unchanged.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model. This session granted no exposure.
- Payments and the merchant of record (#71) stay decided-later.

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
- Session 29's play fixes and session 30's control fixes have no
  live-session evidence; the next signed-in live pass (live-checks skill) can
  watch a Stop export, a Finish timeout and a history load with the test
  login, and needs no new grant. Never delete production content for it.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
  #305–#312.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
