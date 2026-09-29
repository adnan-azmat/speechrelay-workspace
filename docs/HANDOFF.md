# Handoff

Last updated: **2026-09-28** (UTC; twenty-third session. Its local date was
2026-09-29, so its evidence is under `docs/planning/2026-09-29/`: `ship-265/`,
`logs-266/`, `window-265/`, `ux-267/`. #265, #266 and #267 closed; the owner
chose #268, #269 and #270 for next and sent #45 back to the queue).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 23 on #265, #266, #267 (all closed) and #45 (back in
the queue, `status:ready`). New: #268 (ready), #269 (ready), #270 (blocked on
#268).

- **#265 closed.** The fleet runs image `cur` (deployment `sr265-cur`, the
  template default). Ship units no longer import the model stack: one dry-run
  1.81 → 0.08 CPU s; on the fleet worker 0 peaked at 585–650 ms at ship runs
  against 1.5–2.4 s on `cuq` (AZURE_VALIDATION §40). `cuq` is the rollback.
- **#266 closed.** `capture_worker_logs.sh` saves each container whole and
  checks the line count against the VM's (live, also forced into pieces).
- **#267 closed.** Stored sessions read as transcripts on the session page,
  Delete asks first, and two live playback defects were fixed: the page CSP
  blocked every recording from playing, and a seek after a 60 s pause hung on
  the expired signed link. Critique: `docs/planning/2026-09-29/ux-267/README.md`.
- Window 19:48:14Z–20:29:34Z (41 min, about $0.47), closed ingress first,
  probe closed: pass. Capacity 0/0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, `docs/planning/2026-09-29/` |
| dicon_serve | `40a0467` | `adf4cec` lazy pipeline import, `c1d8520` log capture, `3d0e2d9` records (image `cur`, §40), DECISIONS |
| speechrelay-control | `630591f` | `6b22b18` transcript page and delete, `907b21c` CSP `media-src`, `c171563`/`fdacf61`/`2a6c2f7`/`0ec2610` audio re-sign, `4bd6e97` untimed turns, TRAPS |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | unchanged |
| speechrelay-play | `6ed35e8` | unchanged (result screen reviewed live, no change needed) |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core full suite 857 passed and deploy assets
(63); control format, lint, typecheck, 554 tests and build, and both check
receipts pass. **GitHub Actions is billing-blocked since about 21:03Z**
(jobs refused with zero steps), so the doctor reports `ci=failure` for
dicon_serve and speechrelay-control: that is the block, not a test result.
Vercel deploys are unaffected.

## Next session

Size: big, three tasks (owner, 2026-09-28, session 23). One fleet window
(about $1) for #268 and #270 together; nothing is needed from the owner.

1. **#268: the worker stores turn-level transcripts** (cross-repo, P1).
   HEAT4 stores one `transcript.final` per speaker for the whole session
   (measured: two finals for a 600 s session), so saved sessions lose order,
   times and overlap. Store the turns the playground already builds, in
   session time (core trap: ASR-row timestamps restart), extend
   `stored_transcript_lines` in `contracts/v1/`, re-pin control and play
   byte-identically. New image through CI publish, worker-tier deploy at
   ingress 0 with what-if against `sr265-cur` first.
2. **#270: the session page renders those turns** (control, blocked only on
   #268). Order, start times, overlap lanes like play's result screen; old
   sessions keep one block per speaker (`turnsAreTimed`). Record one session
   live in the same window and compare with what the playground showed; 375,
   768 and 1440 px with keyboard checks (`speechrelay-ui`, `live-checks`).
3. **#269: history sync budget** (control, P3). Measure at what key count a
   view stops being `complete`; fix for ordinary accounts or explain it in
   the copy. Fixture first, then the exempt account live.

**Safe alternate:** with no window possible, do #268's worker and contract
change with tests, #270 against fixture lines, and #269, marked as not live.

## Pending owner questions

- **Owner action: clear the GitHub billing or spending limit.** Actions stopped
  starting jobs at about 2026-09-28 21:03Z. Afterwards the next session
  re-runs CI once per repository on its `main` HEAD (STANDING lists the
  unverified SHAs); until then pushes rest on local receipts.
- **Reminder every session (owner, 2026-09-25): #93 is parked** until the
  owner decides how to serve live traffic.
- #45 (restore drill) is back in the queue; its 2026-09-28 grant stands and
  needs the owner's key file `~/.config/speechrelay/neon` (mode 600).
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217's fence** is relied on: never promote a control deployment older
  than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No store write is
  authorized.
- **Rollback:** `cuq` (image before `cur`) with the same template; the older
  chain is in `dicon_serve/docs/OPERATING_WINDOW.md`.
- **#264:** two sockets on one token on different worker VMs each get a
  session; not possible with one worker VM.
- **#263:** observe the blob-version cleanup from 2026-10-07.
- **#41 monitor** watches every window; scaling workers in before ingress
  mails "api down". #248 holds the rest of SR-050, parked on cost.
- **Always-on hosting** is planning only
  (`docs/planning/2026-09-27/n3-249/HOSTING_OPTIONS.md`).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy. A new cross-origin load from a
  control page needs its directive in `csp-policy.mjs` (#267).
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
