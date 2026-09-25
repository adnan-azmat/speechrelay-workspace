# Handoff

Last updated: **2026-09-25** (twelfth session: #247 and #228 closed live, the
review sweep closed nine issues and #35, and the sign-in text is centred; #99's
sweep read waits for the 03:00Z cron)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25 session 12 on #247, #228, #99, #35
and the review-sweep issues. Evidence under `docs/planning/2026-09-25/`:
[drain-copy-247/](planning/2026-09-25/drain-copy-247/) (fixture shots and
`live/`), [csp-228/](planning/2026-09-25/csp-228/) (probe scripts, live
session), [review-sweep/](planning/2026-09-25/review-sweep/),
[signin-centre/](planning/2026-09-25/signin-centre/).

Production changes this session:

- Two fleet windows, both closed with capacity 0 and the closed-state probe
  passing: 13:14:04–13:24:50Z (#247 drain re-check; workers scaled in under
  a live session, so the #41 monitor mailed "api down"/"recovered") and
  15:33:11–15:40Z (#228 playground session start). About 18 minutes, about
  $0.20, image `cuj`.
- All four sites redeployed. The strict script CSP is enforced (hashes on www,
  docs, play; nonce on control). **Regression, fixed:** from about 14:54 to
  15:05Z the enforced `connect-src 'self'` blocked the www waitlist post to the
  app. Whether anyone tried to join in that window was not checked; the page
  itself kept rendering.
- Test users: the exempt user gained two recorded sessions (about 95 s
  drained, about 25 s). The limited user is untouched: **retention still Off**
  (since 2026-09-25 08:10:55Z), lifetime allowance 2100 s.
- Actions: speechrelay-www was pushed seven times while production showed the
  CSP step not taking effect; CI ran on each. Budget pushes more carefully
  (see LESSONS on Vercel adapters).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, evidence |
| dicon_serve | `827484f` | DECISIONS (session 12 answers) |
| speechrelay-www | `0ce841e` | #228 CSP adapter, waitlist `connect-src` |
| speechrelay-docs | `cede4dc` | #228, English-only on Limits (#35) |
| speechrelay-play | `5bb56eb` | #247 drain copy `91f645c`, #228 |
| speechrelay-control | `093303e` | sign-in centred `ffd240b`, #228 nonce |
| speechrelay-status | `904dfff` | unchanged |

CI is green on every HEAD above. Receipts written at these HEADs:
speechrelay-www, -docs and -play `ok`; dicon_serve `governance_tests: pass`;
speechrelay-control `093303e` stays `stale`: at load 17 its vitest run times
out at the 5 s default; with `--testTimeout=60000` all 495 pass, and CI on that
SHA is green.

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) was not created by these sessions and was left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25).

## Next session

Runs unattended; nothing below needs the owner. Size: big, so three tasks.
**No issue in the queue is `status:ready`**; these three are the agent-doable
work left.

1. **#99: the first sweep deletion and the erasure (after 2026-09-26
   03:00Z).** As the limited user (retention Off), list history: its sessions
   (`7aa0bad8…`, `c1ea8b7d…`, `713febe5…`, and `297549f7…` if listed) should be
   gone, and a GET of each should 404. Read the exempt user's whole-history
   erasure (`GET /api/account/content-erasure`, `pending` on 2026-09-25) for
   `complete`. Then set the limited user back to 30 days. Blob removal follows
   its own 24 h grace; say which parts were observed. If the sweep deleted
   nothing, debug from the cron's logs before changing code.
2. **#217/#218: allowlisted diagnostics for the key store.** The last comment
   on both (control `f5d83c4`) records that Azure SDK entity error payloads
   reach the logs. Make every key-store error log an allowlisted shape: status,
   code, operation and key id only, never entity bodies or request data. Add
   tests that feed real SDK error objects (the installed SDK's transport
   fakes) and fail on the old code. Security reviewer pass. Offline only: no
   store writes, no migration.
3. **#218: the read-only paged Table inventory adapter.** The first step of
   #218's bounded scope: an application-only adapter over the key Table with
   continuation, entry, byte and time bounds and cancellation, which never
   materialises the whole table. It classifies records; it never adopts,
   deletes or rewrites one. Offline tests against the SDK's fakes only. Its
   design notes go on #218; no deploy, no live inventory run.

Then, if time remains: re-read #82, #81 and #248 for any change that makes
them ready.

## Pending owner questions

None open. **Reminder every session (owner, 2026-09-25): #93 is parked** until
the owner decides how to serve live traffic; carry a one-line reminder in the
closing questions (answered "Still parked" on 2026-09-25, session 12).
Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner. Nothing
  exposed.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#41 monitor** watches every window: opening is silent; scaling workers in
  before ingress mails "api down". Redeploy with the token in
  `~/.config/speechrelay/cf/workers` (`dicon_serve/deploy/monitor/README.md`).
  #248 holds the rest of SR-050 (metrics, logs, tracing), parked on cost.
- **Storage:** a deletion by the retention sweep is still unobserved (task 1).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy (written in each repo's
  AGENTS.md or `docs/TRAPS.md`).
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
