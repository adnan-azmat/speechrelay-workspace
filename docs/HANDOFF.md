# Handoff

Last updated: **2026-09-24** (fourth session: fleet redeployed with the `/tmp`
fix; storage proven live except transcript content; #240 found; #237 shipped)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: #107's redeploy and live pass are on the issue (2026-09-24
session-4 comment). Scripts: [storage-107/](planning/2026-09-24/storage-107/)
(`proof.mjs`, `negative.mjs`, `pages.mjs`).

Production changes this session: template deployed as `sr107-tmpfs` (only the
`384c3b8` cloud-init change; image `cuf`); control `672d1c6` deployed (#237).
Fleet up 08:58:34–09:38:46Z (40 min 12 s, about $0.46), back at capacity 0
with 0 instances confirmed. No migration, no legal change. `CRON_SECRET` is
set in `speechrelay-app` production (random, never printed) and production was
redeployed (`/api/health` level). One sweep ran through
`vercel crons run` (owner-approved) at 10:28:40Z: HTTP 200. Its log line is
level `error` only for pg's `sslmode` deprecation warning.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, proof scripts |
| dicon_serve | `c3a3ac9` | DECISIONS (test-account exemption, early legal draft) |
| speechrelay-www | `58437d7` | unchanged |
| speechrelay-docs | `5ee7b16` | unchanged |
| speechrelay-play | `896e488` | unchanged |
| speechrelay-control | `672d1c6` | #237 signed-out pages on the card column; deployed |
| speechrelay-status | `ccf2c00` | unchanged |

Production Neon is level (16 of 16). Builds here need `next build --webpack`.
**The fleet runs `cuf` from `sr107-tmpfs`**; content ship, usage ship and reap
all exit 0 on it.

## Next session

1. **#240: handshake refusals and a stream stall on the public path.** The
   worker sends the refusal (nginx: 101, 98 bytes) but the client gets `1006`
   with no frame; one live session stalled at 14 s and idle-timed out. Find
   where the bytes are lost (cloudflared/Cloudflare leg), fix it, add a bounded
   wait in play's startup, and log handshake refusals at the worker. Needs a
   short fleet pass to prove (standing fleet approval, cap ~4 h / $3).
2. **#107 last live checks, in the same pass:** first add the test account to
   `PLAYGROUND_UNLIMITED_ACCOUNTS` (owner-approved; ask the owner to approve
   or run the env write, then redeploy). Then: a transcript read (JSONL
   events) on a completed session, the four #87 refusals showing `forbidden`
   and `4400`, and the cross-principal attach check (two tokens). The sweep ran
   once (200). Proving that it deletes an expired item still needs a synthetic
   expired session, if the owner wants it before launch.
3. **#46/#47: draft the legal rewrite now** (owner, 2026-09-24): short and
   plain, with the consent language, for the owner's review. Do not publish.
4. **#189: "View in session history"** on a finished session in play (the
   gap is recorded on the issue).

Then #237's review gaps (render /signout and the dashboard at 1440 on a
fixture), #130's owner OAuth return with the fleet up, #239, #236, #228,
#232, and #52/#53 after the release.

## Pending owner questions

No owner input needed for the next session. The owner approves the
test-account env write when asked. Payments wait for the owner's Stripe or merchant-of-record choice.

## Live holds and prior-session evidence

- **Storage is on and working in production** for upload, history, audio
  download (60 s SAS), delete and Off. Transcript content and the #87 refusal
  frames are not yet observed live (#240). The privacy page still says nothing
  is stored until the legal rewrite lands (owner's choice).
- **#129 closed** (signed-out gate verified live with the fleet up).
- **#87** stays P0. API access stays closed.
- **#130:** only the OAuth return with the fleet up remains (owner).
- **#201:** normal ending verified live; the stalled path is retested after #240.
- **#142, #151, #173, #180, #193, #219:** as recorded in their issues.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
