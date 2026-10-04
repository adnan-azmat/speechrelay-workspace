# Handoff

Last updated: **2026-10-04** (UTC; session 31). The session closed four
`speechrelay-control` fixes on its public routes, usage page and downloads:
#286, #294, #305 and #299.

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
| speechrelay-control | `46c5d5e` | pnpm test 595/595, lint, typecheck, format, build; receipt written; CI green |
| speechrelay-play | `4bdba4d` | unchanged; CI green |
| speechrelay-www | `bf8541a` | unchanged; CI green |
| speechrelay-docs | `e581f2a` | unchanged; CI green |
| speechrelay-status | `904dfff` | unchanged; CI green |

**What changed this session (control; each pushed, CI green, deployed)**

- **#286 (`648ae7a`):** each rate-limit decision takes a transaction-scoped
  advisory lock on the bucket's salted hash first. On a real two-connection
  Postgres 18.4: before, the final waitlist slot admitted both requests (6
  hits for limit 5) and 12 concurrent calls from zero were all allowed;
  after, one and five, with other addresses and buckets not waiting
  ([evidence](planning/2026-10-04/rate-limit-286/README.md)). Neon itself
  and production concurrency were not measured.
- **#294 (`9730ce3`):** the waitlist and playground attempt routes answer
  400 "Invalid request body" to `null`, arrays, bare values and malformed
  JSON (`readJsonObject` in `src/lib/http.ts`). Live: production answers a
  `null` waitlist POST with that 400. The authenticated key-issuance route
  has the same `null` dereference behind the issuance refusal (noted on
  #294, not changed).
- **#305 (`3395dc2`):** the usage page no longer counts expired or revoked
  keys' unused quota as available; projects say "Available now" from
  active keys only and the total shows consumption only
  ([fixture](planning/2026-10-04/usage-305/README.md)). Seen live as the
  exempt test user.
- **#299 (`46c5d5e`):** history rows, the session page and the player
  fallback use `DownloadLink`: a failed download (401/404/503/stall) is
  explained in place instead of replacing the page with JSON; audio is read
  as the same signed link through `?format=audio&link=1`
  ([fixture](planning/2026-10-04/downloads-299/README.md)). Live: a real
  transcript and WAV downloaded from history with the page unchanged
  ([live](planning/2026-10-04/live-305-299/README.md)); failures were not
  forced live.

**The fleet does not carry #281/#282 yet.** Fleet image is still **cuy**
(core source `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45). CI is
the only image publisher (STANDING). A rollout follows the existing
worker-tier permission and the image's own template (core AGENTS); nothing
was built or deployed this session, and no fleet window was opened.

## Next session

Size: big, three tasks, owner-free, all in the transcript reading surface
(play's `src/lib/transcript.ts` and `src/app/playground.tsx`, then the
transcript CSS in play and control). They come before the structural
redesign #314 → #315 → #316, which says they must not regress. Read play's
and control's `AGENTS.md` and control's `docs/TRAPS.md` first. Finish each
before the next; push play once per finished task and control once for
#298 (each push deploys). Each needs play's fixture e2e and inspected
375/768/1440 px screenshots with keyboard evidence (`speechrelay-ui` skill).

1. **#295 (P2): keep a returning speaker's unfinished word at the current
   conversation position** in `src/lib/transcript.ts`, without rewriting
   the earlier settled turn; exports follow the same order. The issue's
   A → B → A-open-only → A-commit reproduction is the regression test.
2. **#296 (P2): keep the paused reading window past the 1500-word limit**
   (`playground.tsx`, transcript window support only if needed); the anchor
   words must survive, not only `scrollTop`, and exports keep every word.
3. **#298 (P2, cross-repo): wrap long words and URLs in the live and saved
   Conversation views at 375 px** (play `page.module.css`, control
   `dashboard.module.css`); measure the region's own `scrollWidth`, not the
   page's.

**Safe alternate:** #293 (www waitlist submission bound), then #312.
**#313** (visitor statistics) is ready with approved privacy wording and is
not scheduled yet. Remaining ready work: #288, #289, #293, #300–#304,
#307–#316.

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
- Session 29's play fixes and session 30's history fixes still have no
  live-session evidence (a Stop export, a Finish timeout, a stalled history
  load); the next fleet window can watch them with the test login and needs
  no new grant. Never delete production content for it.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture (removal was blocked by the sandbox); it
  stays unstaged and can be deleted by hand.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
  #305–#312.
- [Structural UI delivery](planning/2026-10-04/structural-ui/README.md):
  #314–#316 (owner-approved; implement in that order after #295/#296/#298).
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
