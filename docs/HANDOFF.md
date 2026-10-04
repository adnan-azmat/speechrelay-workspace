# Handoff

Last updated: **2026-10-04** (UTC; session 32). The session closed the three
transcript reading-surface fixes: #295, #296 and #298 (play and control).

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
| speechrelay-control | `c3ccfc6` | pnpm test 595/595, lint, typecheck, format, build; receipt written; CI green |
| speechrelay-play | `5fe130e` | pnpm test 326/326, lint, typecheck, format; Chromium e2e 75/75; receipt written; CI green |
| speechrelay-www | `bf8541a` | unchanged; CI green |
| speechrelay-docs | `e581f2a` | unchanged; CI green |
| speechrelay-status | `904dfff` | unchanged; CI green |

**What changed this session (each pushed and deployed by Vercel)**

- **#295 (speechrelay-play `27d48fc`, CI green):** a speaker who comes back after
  someone else spoke shows their unfinished word after that reply, on an
  empty turn that their next committed words fill in place; screen, copy
  and download agree. Unit and export regressions fail on the old module.
- **#296 (speechrelay-play `bed5c5f`, CI green):** past the 1500-word window, a
  reader who scrolled back keeps the words they are reading at the same
  on-screen offset while new words arrive (the window runs forward from
  where it began); Jump to latest focuses the Conversation region. Browser
  regressions (one long turn, alternating turns) fail on the old source.
- **#298 (speechrelay-play `5fe130e`, speechrelay-control `c3ccfc6`, CI green):** turn text
  takes `overflow-wrap: anywhere` in the live and saved views. Measured
  region widths: play 835 inside 291 px before, equal after at 375/768/1440;
  control 915 inside 341/710 before at every width, equal after.
- Fixture evidence and screenshots for all three:
  [transcript-reading](planning/2026-10-04/transcript-reading/README.md).
  No live production session exercised them.

**The fleet does not carry #281/#282 yet.** Fleet image is still **cuy**
(core source `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45). CI is
the only image publisher (STANDING). A rollout follows the existing
worker-tier permission and the image's own template (core AGENTS); nothing
was built or deployed this session, and no fleet window was opened.

## Next session

Size: big, three tasks, owner-free (the owner approved filing them on
2026-10-04 and they delegate routine visual acceptance). Do them in order;
each is a parent delivery issue whose children's acceptance stays
authoritative. Read play's and control's `AGENTS.md`, control's
`docs/TRAPS.md`, the design principles and the `speechrelay-ui` skill with
its flow-planning, copy-clarity, responsive-adaptation, failure-states and
screenshot-critique references. Start each with a state/route map and a
local rendered layout. Keep #295/#296/#298 intact (STANDING "transcript
reading surface"; play's e2e covers them). Push each repository once per
finished task (each push deploys). Each needs inspected 375/768/1440 px
screenshots and keyboard/focus evidence.

1. **#314 (P3, play): the playground as Prepare, Live and Result views** of
   the existing session flow, delivering children #300, #301, #302. Owned:
   play `page.tsx`, `playground.tsx`, `page.module.css`,
   `static-sections.tsx`; no protocol, backend or header change. Mind the
   hook-order trap in play's AGENTS.
2. **#315 (P3, cross-repo): Recordings as a primary destination** across
   play and control (children #303, #311, #312), with list and detail as
   one review workspace.
3. **#316 (P3, control): the dashboard overview around the free playground
   and recordings**; allowance from the existing helper, API controls moved
   to a secondary section; no schema change.

**Safe alternate:** #293 (www waitlist submission bound). **#313** (visitor
statistics) is ready with approved privacy wording and is not scheduled
yet. Remaining ready work: #288, #289, #293, #300–#304, #307–#316.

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
- Session 29's play fixes, session 30's history fixes and session 32's
  transcript fixes still have no live-session evidence (a Stop export, a
  Finish timeout, a stalled history load, a returning speaker's open word,
  a long session paused past 1500 words); the next fleet window can watch
  them with the test login and needs no new grant. Never delete production
  content for it.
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
