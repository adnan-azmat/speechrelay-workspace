# Handoff

Last updated: **2026-09-25** (seventh session: #239 rolled and closed; #93
launch readiness built and stopped at go/no-go; #241 and #242 fixed live;
the #52/#53 capacity run found #245)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-24 session 7 on #239, #241, #242, #93,
#92, #41, #52 and #53. Evidence:
[launch-93/](planning/2026-09-25/launch-93/) (`REPORT.md`, `RECEIPT.md`,
`accept.mjs`, logs, screenshots), [refusal-241/](planning/2026-09-25/refusal-241/),
[capacity-52-53/](planning/2026-09-25/capacity-52-53/). Owner report:
<https://claude.ai/artifact/N1Tzkb5yNbojowNoTfD4s6>.

Production changes this session:

- Worker image **`cuh`** (`sha256:9517c822…`, from dicon_serve `b10a2cf`),
  deployment `sr239-image-cuh`; both scale sets at capacity 0.
- Fleet windows 16:45:18–17:01:23Z and 17:21:36–17:30:15Z (24 min 44 s,
  about $0.28), 0 instances after each.
- play `b1c86a2` (#241) and control `965b86f` (#242) deployed by push; Neon
  level 16/16; no migration.
- The #238 test user's playground history was erased (acceptance check).

Capacity run (#52/#53, approved): throwaway group `sr-capacity-5253`
17:43–20:29Z, deleted the same day, about $1.7 of worker time; production
stayed at 0. Four two-speaker sessions held flat on three separate
`F16als_v6` machines (p99 2.31–2.45 s); the one-hour soak kept lag and
memory flat but lost most of the second speaker's words from minute 25 to
50 (**#245**).

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, evidence, lessons |
| dicon_serve | `ba59a17` | image pin `41200ab`, runbook and probe, soak `--record-partials`, records |
| speechrelay-www | `e2fda34` | unchanged |
| speechrelay-docs | `5ee7b16` | unchanged |
| speechrelay-play | `b1c86a2` | #241 refusal copy |
| speechrelay-control | `965b86f` | #242 effective retention |
| speechrelay-status | `ccf2c00` | unchanged |

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) was not created by these sessions and was left untouched.

Builds here need `next build --webpack`. Scripted live playground runs: read
LESSONS ("A scripted live playground session wastes grants…") first.

## Next session

**Runs unattended** (owner, 2026-09-25): take the recommended option on
routine choices; anything needing new authority goes to "Pending owner
questions". Never launch or change exposure.

1. **#244: a second, non-exempt test login** (approved, DECISIONS
   2026-09-25). In speechrelay-control, extend the secret-gated #238 route
   with a second isolated user that is **not** on
   `PLAYGROUND_UNLIMITED_ACCOUNTS`; run the repository's security review
   before pushing (pushing deploys). Then, in one fleet window under the
   standing rule, run #93's allowance item live: after the daily limit a new
   tab gets the limit state, not a grant; a token whose quota is used is
   refused by the worker; a replayed token adds no audio beyond its grant.
   Check the token response's quota first (LESSONS). Update #93 and the
   report doc with the result.
2. **#243: history catches up in one check.** Same repository and area:
   measure it live in the #244 window (poll for the new session id), fix so
   one history load shows a new session, with a test seeding several new
   key directories.
3. **#245: find where the second speaker's words go after minute 25.**
   Reproduce offline on Slurm (never the login node) with the byte-identical
   3600 s clip (`make_multitalker_clip.py --speakers 2 --seconds 3600`,
   seed 20260830, `bfcc333d…`), compare diarizer slot activity, ASR rows and
   speaker admission around minute 25, and fix or propose a session cap
   below the failure point. No long-session claim until it is resolved.

Then #236, #232, #228. #130 waits for a session the owner attends.

## Pending owner questions

No owner input needed for the next session. Held for a session the owner
attends: #130's OAuth return, the live cross-account check at control, and
confirming the privacy and contact mailboxes. Decided later by the owner:
the operating model at launch (windows or always on), public exposure and
the launch itself (#93), and an alert channel (#41). Payments still wait for
the merchant-of-record choice.

## Live holds and prior-session evidence

- **#93:** `status:blocked` on #244's live allowance check (next session)
  and the owner's steps (#130, mailboxes, operating model, exposure and
  launch). Engineering is ready for a windowed launch; nothing was exposed.
- **#130:** only the owner's OAuth return with the fleet up remains.
- **#92** is in review (runbook written and exercised; the drain hook before
  scale-in is unverified). **#41** needs an alert channel.
- **#243:** history needs several checks to catch up after new sessions (P3).
- **Storage** (#107 closed): a deletion by the retention sweep is still
  unobserved; the test user's whole-history erasure was requested
  2026-09-24 16:58Z and reads `pending` (it waits out a 24-hour late-upload
  grace, then the daily 03:00Z cron) — check that it reads `complete` after
  the 2026-09-26 03:00Z run.
- **#87** refusals and ownership are verified live at the worker. API access
  stays closed.
- **#201:** normal ending verified live; the stalled path was not reproduced.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
