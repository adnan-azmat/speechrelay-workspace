# Handoff

Last updated: **2026-10-04** (UTC; session 33). The session delivered the three
structural UI redesigns: #314 (playground views), #315 (Recordings) and #316
(dashboard overview), with their children #300–#303, #311 and #312.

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
| speechrelay-control | `d8bbcb4` | vitest 598/598, lint, typecheck, format, build, check-bundle, hygiene; receipt written; CI green |
| speechrelay-play | `12c0fca` | vitest 326/326, lint, typecheck, format, check-bundle 190.4/200 kB; Chromium e2e 79/79; receipt written; CI green |
| speechrelay-www | `58f1745` | vitest 250/250, lint, typecheck, format, build; receipt written; CI green |
| speechrelay-docs | `292e4c6` | re-pin only; vitest 191/191, build; receipt written; CI green |
| speechrelay-status | `21b711e` | re-pin only; vitest 92/92, build; receipt written; CI green |

**What changed this session (each pushed; the four sites deployed by Vercel)**

- **#314 (speechrelay-play `355f81e`):** Prepare, Live and Result views of
  one session. First words of a live two-speaker session moved from
  715/555/556 px to 585/460/462 px at 375/768/1440; Result leads with
  keeping the words. Children #300, #301, #302 closed.
- **#315** (speechrelay-www `58f1745`;
  speechrelay-control `b79548f`, `5abdab8`, `c831872`;
  speechrelay-play `2b2b7c3`, `1d2f23f`): Recordings
  in the dashboard nav and the playground header, the list's facts and
  "Available until" date, the recording page's Keep a copy column, Back to
  the row. The live pass found and fixed one defect (Next sets no
  `:target`, control TRAPS). Children #303, #311, #312 closed.
- **#316 (speechrelay-control `f3dee2d`):** the overview leads with
  Playground and Recordings; the API section comes last. The allowance read
  is one helper shared with `/api/playground/account`.
- speechrelay-docs `292e4c6` and speechrelay-status `21b711e` re-pinned to
  www `58f1745` (no visible change). Traps: play `12c0fca`, control
  `d8bbcb4`.
- Evidence: [playground-workspace-314](planning/2026-10-04/playground-workspace-314/README.md),
  [recordings-315](planning/2026-10-04/recordings-315/README.md),
  [overview-316](planning/2026-10-04/overview-316/README.md).

**One fleet window ran (2026-10-04 17:39:07–17:47:33 UTC, about 0.14 h of
both scale sets, roughly $0.10)** for the live capture-to-review walk; both
tiers are back at 0 and the probe reads closed. Fleet image is still **cuy**
(core `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45); the fleet
does not carry #281/#282 yet. CI is the only image publisher (STANDING);
nothing was built or deployed to Azure.

## Next session

Size: medium, four tasks, owner-free. Do them in order; #307, #308 and #310
are in speechrelay-docs, #309 touches speechrelay-www and speechrelay-play
copy. Read docs', www's and play's `AGENTS.md`, the design principles and the
`speechrelay-ui` skill (copy-clarity, responsive-adaptation,
screenshot-critique). Push each repository once per finished task.

1. **#307 (P2, docs): split and pace buffered PCM in the browser streaming
   example.** `transcribePcm` splits at whole samples and paces by audio
   duration within the documented 64000-byte message bound; `sendAudio` may
   stay caller-paced with a stated size contract. One source for displayed
   and tested code.
2. **#308 (P2, docs): the WAV quickstart stops its upload and exits
   unsuccessfully** on a server error, abnormal close or closure without
   `session.completed`; normal completion stays success. Test the exact
   displayed script.
3. **#310 (P3, docs): reduce mobile whitespace** so the Quickstart's first
   command reaches the 375 px screen sooner (it sat at y902), using docs-local
   spacing only; measure before/after at 375/768/1440 on overview,
   Quickstart, streaming and errors.
4. **#309 (P3, cross-repo): state English-only support** where a visitor
   decides to try: www home and pricing, and the playground's Prepare view
   (signed in and out), before Start. The fact is settled (DECISIONS
   2026-09-25, docs Limits); no legal or consent wording changes. In play,
   keep #314's view contract (play AGENTS trap).

**Safe alternate:** #288 and #289 (dicon_serve P2: content deletion retry,
quickstart/Compose for HEAT4). Remaining ready work: #288, #289, #293, #304,
#307–#310, #313.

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
- Live evidence this session: one recorded two-speaker session through the
  new playground views and Recordings (walk above). Still without live
  evidence: session 29's Stop export and Finish timeout, session 30's stalled
  history load, session 32's returning speaker's open word and a session
  paused past 1500 words; the history-off result and an empty Recordings
  list. The next fleet window can watch them with the test login and needs no
  new grant. Never delete production content for it.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture; it stays unstaged and can be deleted by
  hand. Old lane worktrees under `../SpeechRelay-lanes/` (issues 206–213)
  are detached at control `3b1ba2e` and unused.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
  #305–#312.
- [Structural UI delivery](planning/2026-10-04/structural-ui/README.md):
  #314–#316, delivered in session 33.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
