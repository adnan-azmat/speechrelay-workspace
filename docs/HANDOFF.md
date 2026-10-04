# Handoff

Last updated: **2026-10-04** (UTC; session 28). The session closed the three
P1 audit fixes #281, #282 and #283. GitHub Actions runs again, and CI is green
on every repository's `main` HEAD that the billing block had left unverified.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `71b92fc` | fast tier 886 passed, 16 skipped at `e97863c` (code), governance 17, deploy assets 65; CI green on `e97863c` |
| speechrelay-control | `63cd2c5` | 566 tests, lint, typecheck and build at `7db82b3` (code); CI green on `7db82b3`; production deployment Ready, `/api/health` 200 |
| speechrelay-play | `bab5dad` | unchanged; its blocked CI run re-run and green |
| speechrelay-www | `bf8541a` | unchanged; CI green |
| speechrelay-docs | `e581f2a` | unchanged; CI green |
| speechrelay-status | `904dfff` | unchanged; CI green |

The last commit in dicon_serve and in speechrelay-control is a trap note only;
CI is green on both (`71b92fc`, `63cd2c5`), and both check receipts pass. The
workspace doctor with `--probe-github` reports OVERALL ok.

**What changed this session**

- **#281 (core `b870907`):** usage and quota now charge only audio the engine
  consumed; a cancel, shutdown or failed batch no longer charges dropped audio.
- **#282 (core `e97863c`):** a completed recording whose retention passed
  while uploads failed is deleted locally, never uploaded; the reap command
  expires local recordings before it lists blobs.
- **#283 (speechrelay-control `7db82b3`, deployed):** a deleted and recreated
  account keeps its lifetime playground consumption. Finalization settles
  usage before removing grants; display and gate share one rule.

**The fleet does not carry #281/#282 yet.** Fleet image is still **cuy**
(core source `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45). With
Actions running, CI is the only image publisher (STANDING). A rollout follows
the existing worker-tier permission and the image's own template (core AGENTS);
nothing was built or deployed this session.

## Next session

Size: medium, four tasks, all in `speechrelay-play`'s capture and result
lifecycle (`src/app/playground.tsx`). Do them in this order, finishing each
before the next, because they edit the same path. Each is a UI task: use the
`speechrelay-ui` skill, inspect 375/768/1440 px screenshots and keyboard focus,
and run play's fixture e2e. Push play once per finished task (each push
deploys play).

1. **#284 (P1): release the microphone when Finish times out.** At the 30 s
   flush-acknowledgement timeout only the socket is disposed; tracks, the
   audio context, the worklet graph and the timers stay alive. Reproduce with a
   real worklet port (the no-`postMessage` fallback hides it).
2. **#297 (P2): keep incomplete outcomes truthful in result headings and
   exports.** #306 reuses its completeness classification, so it goes first.
3. **#306 (P2): recover truthfully when the active microphone source ends.**
   Add the source-ended path on top of #284's cleanup; do not rewrite it.
4. **#290 (P2): restore the unsaved warning after an early export.** The
   exported flag is session-wide; tie it to the exported text.

**Safe alternate:** the control group #287 (bound blob retry work in the
deletion request; #283 is now done), #285 (one database pool) and #291
(bounded history requests). Remaining ready work: #285–#312 except the four
above. #305 (usage table showing expired grant quota as remaining) is distinct
from #283 and should read its allowance from the shared ledger rule.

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
- No Neon grant is open. #283 needed no migration or production query; the
  accounts recreated before the fix (if any) were not counted.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md)
  (a parallel session, workspace `f11c22f`): eight ready tasks #305–#312 —
  historical quota truth, ended-input recovery, PCM example pacing, WAV
  example cleanup, English support at entry, mobile docs spacing, empty-history
  onboarding and visible effective recording expiry. Fifteen local captures
  were inspected; no product change, live account or deployment was made.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
