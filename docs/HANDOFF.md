# Handoff

Last updated: **2026-09-24** (fifth session: #240 fixed live, #189 built, the
legal rewrite approved and published; #46, #47, #49 and #107 closed)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: #240, #107, #46/#47 and #189 comments dated 2026-09-24
session 5. Scripts: [storage-107/](planning/2026-09-24/storage-107/)
(`proof.mjs`, `negative.mjs`, `attach-status.mjs`, `pages.mjs`). Legal draft:
[legal-draft/DRAFT.md](planning/2026-09-24/legal-draft/DRAFT.md).

Production changes this session: worker image `cug` (sha256:3963afc2…, from
dicon_serve `e65dac2`) rolled by deployment `sr240-image-cug` (only the image
changed; what-if showed the known platform noise). Fleet up
11:35:39–11:45:47Z (10 min 8 s, about $0.11), back at capacity 0 with 0
instances confirmed. `PLAYGROUND_UNLIMITED_ACCOUNTS` in `speechrelay-app`
production now holds the owner's GitHub account and
`test-login:test-login-user`; production redeployed (`/api/health` level).
Play `bcc9bd0` deployed by push. After the owner's approval: storage
lifecycle now deletes previous blob versions (deployment `sr107-versions`,
dicon_serve `4eba944`), then
the legal rewrite was published (speechrelay-www `e2fda34`)
with the #49 consent lines (control `8469af8`, play `9d1901d`), each checked
live. No migration.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, legal draft, attach script |
| dicon_serve | `2a090b7` | #240 fix, `cug` pin, version-delete rule `4eba944`, DECISIONS |
| speechrelay-www | `e2fda34` | legal rewrite published |
| speechrelay-docs | `5ee7b16` | unchanged |
| speechrelay-play | `9d1901d` | #189 history link, #49 consent sentence |
| speechrelay-control | `8469af8` | #49 sign-in agreement |
| speechrelay-status | `ccf2c00` | unchanged |

dicon_serve also has a local, unpushed branch `research/heat4-serving-20260924`
(HEAT serving prototype, three commits dated 2026-09-24) that this session did
not create; it was left untouched. Its receipt records `governance_tests`
`unknown` from the doctor's 10 s cap; run directly, 17 passed.

Production Neon is level (16 of 16). Builds here need `next build --webpack`.
**The fleet runs `cug`**, which completes the WebSocket closing handshake
before closing TCP; refusals now reach clients on the public URL.

## Next session

1. **The approved short fleet pass** (≤1 h, about $0.70, then 0): #240's
   refused-playground page live (make a refusal happen from play, e.g. a
   request the token forbids), #189's link after a recorded session, and #130's
   OAuth return if the owner is present. Close #240 and #189 if they pass.
2. **#237's review gaps:** render /signout and the dashboard at 1440 on a
   fixture.
3. **#239:** worker accepts any `retention_seconds` up to 90 days; control
   stores the manifest's value.
4. **#52/#53 plan:** the owner wants the soak and capacity measurements run
   after the storage release, which is now done. Write the Slurm and fleet
   plan with its cost for the owner's approval.

Then #228, #236, #232, the 14 s mid-stream stall from #240 if it recurs, and
a sweep deletion on a synthetic expired session if the owner wants it.

## Pending owner questions

No owner input needed for the next session; the fleet pass is approved.
Payments wait for the owner's merchant-of-record choice, which also settles
governing law and any liability cap.

## Live holds and prior-session evidence

- **Storage is released** (#107 closed): proven live, and the published
  policy matches it. Unobserved: a deletion by the sweep, and the removal of
  old blob versions (the agent cannot list them).
- **#87** refusals and ownership are verified live (4400 frames; attach by
  another principal is the same bare 403 as an unknown session). API access
  stays closed.
- **#240** and **#189** are in review, waiting only on the live checks in task 2.
- **#130:** only the OAuth return with the fleet up remains (owner).
- **#201:** normal ending verified live; the stalled path was not reproduced.
- **#142, #151, #173, #180, #193, #219:** as recorded in their issues.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
