# Handoff

Last updated: **2026-10-05** (UTC; session 36). The session delivered www
#293 (bounded waitlist submission, live) and core #318 (old-engine harnesses
name their engine). #304 closed with no layout change by the owner's choice.
#263 waited for its date. The owner answered how #313's Analytics switch-on
happens.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `96a9862` | fast tier 897 passed / 16 skipped, ruff, format, governance 17/17 (run directly), hygiene on `113ab09`; `96a9862` adds only the DECISIONS entry; receipt written (governance `unknown` from the doctor's 10 s cap under load 32); CI green on `113ab09` |
| speechrelay-control | `d8bbcb4` | unchanged; CI green |
| speechrelay-play | `d0c05a4` | unchanged; CI green |
| speechrelay-www | `cccc409` | format, lint, typecheck, 254 tests, build, check-bundle; receipt written (5/5); CI green; Vercel production deployment created and `/waitlist` serves the new chunk |
| speechrelay-docs | `9a3dcf1` | unchanged; CI green |
| speechrelay-status | `21b711e` | unchanged |

**What changed this session (each pushed)**

- **#293 (speechrelay-www `cccc409`, closed):** the waitlist submission is
  bounded at 15 s for the request and the error body, with one submission in
  flight and the values kept. No answer gives an `unknown` result in the
  info tone, never a failed signup. Fixture evidence (intercepted route, no
  production signup): [waitlist-293](planning/2026-10-05/waitlist-293/README.md).
- **#318 (dicon_serve `113ab09`, closed):** the three Python harnesses and
  the smoke sbatch set `DICON_ASR_ENGINE=dicon` themselves;
  `tests/test_run_instructions.py` builds each config. No benchmark ran.
- **#304 (closed, not planned):** inside the 68ch paper column a
  side-by-side hero squeezes the lanes from 308px to 130px; only a wider home
  page helps. The owner chose to keep the stack (DECISIONS 2026-10-05, session
  36). Renders: [home-304](planning/2026-10-05/home-304/README.md).
- Nothing built or deployed to Azure; no fleet window, no live account
  session. Fleet image is still **cuy** (core `6d31920`, deployment
  `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: big, four tasks, all for #313 except the date-gated #263. Read #313's
body and the 2026-10-04 and 2026-10-05 DECISIONS entries; the privacy
sentence is published verbatim and first. After each front-end push, confirm
Vercel created a deployment for the SHA (LESSONS, the Vercel entry). Push
each repository once per step.

1. **#313 step 1 (www): publish the approved privacy sentence.** Verbatim
   from #313 into "What we collect" in `src/lib/legal.ts`, with the effective
   date updated. Legal and full-text tests; push; read `/privacy` live. No
   analytics code in this push.
2. **#313 step 2 (www, docs): page views on the two paper sites.** The
   same-origin Vercel Analytics script with `beforeSend` dropping query
   strings, the CSP limited to the same-origin script and beacon (hash as
   #228 does), the "no analytics" rules in each `AGENTS.md`, and the
   content-policy and header tests updated to allow only this path. Check
   the bundle budget and screenshots. Then read the Hobby allowance and
   enable Analytics in both projects through the Vercel CLI or API. If
   refused, ask the owner in the session to click Enable (owner,
   2026-10-05). Verify one page view per site in Vercel's view.
3. **#313 step 3 (play, control): the app sites, with redaction.** The same
   for play and control (`speechrelay-app`). Shorten
   `/dashboard/sessions/<id>` and any other identifier path in `beforeSend`
   with a unit test. Run the security reviewer in both repositories. Do one
   live dashboard recording-page visit as the test login (`live-checks`)
   whose recorded path is the shortened form. Then update STANDING's
   "no third parties" facts and close #313.
4. **#263 (core, read-only): observe the blob-version cleanup, only on or
   after 2026-10-07.** List the `content` container with versions and record
   counts only. Confirm that no previous version of a blob deleted more than
   ten days earlier remains. Before 2026-10-07, leave it blocked and say so.

**Safe alternate:** none ready. If #313 stalls on Vercel, finish its code
and local evidence and leave the live acceptance blocked with the exact
blocker on the issue.

## Pending owner questions

No owner input needed for the next session. The #313 switch-on answer is
recorded (DECISIONS 2026-10-05, session 36).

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
- Still without live evidence: session 29's Stop export and Finish timeout,
  session 30's stalled history load, session 32's returning speaker's open
  word and a session paused past 1500 words; the history-off result and an
  empty Recordings list. The next fleet window can watch them with the test
  login and needs no new grant. Never delete production content for it.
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
