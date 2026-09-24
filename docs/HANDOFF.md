# Handoff

Last updated: **2026-09-24** (third session: #107 storage release started;
storage is on in production, but uploads fail on the fleet until `384c3b8` is
deployed)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: #107's steps and live result are on the issue (2026-09-24
session-3 comment). The proof script is
[storage-107/proof.mjs](planning/2026-09-24/storage-107/proof.mjs). Earlier
evidence: [#234 rollout](planning/2026-09-24/rollout/README.md),
[#235](planning/2026-09-24/signout-235/README.md),
[#231](planning/2026-09-24/playground-231/README.md).

Production changes this session: control `2ebedec` deployed; the
`CONTENT_STORAGE_LIVE=true` variable is set in `speechrelay-app` (owner: leave
it on); play `896e488` and docs `5ee7b16` deployed; the storage lifecycle
policy is deployed (`sr107-lifecycle`: content expires after 7, 30 or 90 days).
The fleet was up for 19 min 15 s (about $0.22) and is back at capacity 0.
No migration and no legal change.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, proof script, `vercel` allowed |
| dicon_serve | `d92308c` | contract `5c0a762`; upload `/tmp` fix `384c3b8` (**not deployed to VMs**); DECISIONS; trap |
| speechrelay-www | `58437d7` | unchanged |
| speechrelay-docs | `5ee7b16` | retention page matches storage; deployed |
| speechrelay-play | `896e488` | sends `store_content` from the grant; storage copy; deployed |
| speechrelay-control | `2ebedec` | #87 scopes + `store_content` issuance; deployed |
| speechrelay-status | `ccf2c00` | unchanged |

Production Neon is level: `/api/health` reports 16 of 16 migrations
(`0000`–`0015`). Builds here need `next build --webpack`.

**The fleet runs `cuf`** (`dicon-serve@sha256:63ab7c43…`). The last deployment
is `sr107-lifecycle` (template at `d802aef` + contract, image `cuf`). Its
cloud-init still runs the upload containers read-only with no `/tmp`, so
**content and usage uploads fail on any VM booted from it**. Fix: redeploy
at or after `384c3b8`.

## Next session

1. **#107: redeploy, then prove storage end to end.** What-if against
   `sr107-lifecycle`'s parameters (the `sshPublicKey` is
   `~/.ssh/id_ed25519.pub`). Only the VMSS cloud-init may change; if anything
   else changes, stop and report it. Deploy at capacity 0. Then set
   `CRON_SECRET` (random, never printed). Then run one live pass with both
   tiers up (owner-approved, cap ~4 h / $3), using `proof.mjs` steps `login`,
   `record`, `history` with a fifth argument `full`, then `off`, `record` and `on`.
   Prove: blob upload, history row, transcript JSON, audio 303 then 200, 403
   after the 60 s expiry, delete returns 204 then 404, and Off records nothing.
   Also run #87's negative checks live (TS mode, 3 speakers, another account's
   session id) and one sweep run. Worker logs:
   `az vmss run-command` (owner approved read-only use).
2. **In the same pass: #129, #130, #189 and #201 as the test user.** Count
   the pass's sessions against the rolling 24 h window first (5 grants a
   day). This closes #238.
3. **#107 last step: draft the legal rewrite (#46/#47)** once storage is
   proven. Keep it short and plain. The owner approves every word before it
   is published.
4. **#237: centre control's pages** if the release leaves time, or first if
   the redeploy is blocked.

Then #239, #236, #228, #232, and #52/#53 after the release.

## Pending owner questions

No owner input needed for the next session. Approved on 2026-09-24: the
redeploy plus one live pass, and `CRON_SECRET`. A second OAuth account for
#107's cross-account check still needs the owner to drive a sign-in. Ask for
it when the pass is scheduled, or cover cross-account access with the test
user against the owner's session id. Payments wait for the owner's Stripe or
merchant-of-record choice after launch.

## Live holds and prior-session evidence

- **Storage is on in production, but not yet working.** The privacy page still
  says nothing is stored until the legal rewrite lands (owner's choice). The
  fleet is at 0, so no user can record today. A VM booted before `384c3b8` is
  deployed would keep recordings in its spool and lose them at scale-in.
- `GET /api/sessions` now scans the content container for real.
- **#87** stays P0: the positive path was seen live; the negative checks are
  pending. API access stays closed.
- **#201, #142, #189:** longer-session evidence needs the running fleet as
  already specified.
- **#173:** its signed-in keyboard pass can use the test login now.
- **#151, #180, #193, #219:** as recorded in their issues.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
