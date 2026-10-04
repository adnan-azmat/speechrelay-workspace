# Handoff

Last updated: **2026-10-04** (UTC; session 29). The session closed the four
playground lifecycle fixes #284, #297, #306 and #290 in `speechrelay-play`,
and recorded the owner's decision to add cookieless visitor statistics (#313).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `c0452e9` | DECISIONS entry only; receipt passes (governance 17, hygiene); docs guard 14 passed; code unchanged since `e97863c` (fast tier 886 passed, CI green) |
| speechrelay-play | `4bdba4d` | pnpm test 317, test:e2e 71 (fake socket), format, lint, typecheck, build; receipt passes; CI green on `4bdba4d` |
| speechrelay-control | `63cd2c5` | unchanged; CI green |
| speechrelay-www | `bf8541a` | unchanged; CI green |
| speechrelay-docs | `e581f2a` | unchanged; CI green |
| speechrelay-status | `904dfff` | unchanged; CI green |

CI is green on every repository's `main` HEAD above, and the workspace doctor
with `--probe-github` reports OVERALL ok.

**What changed this session (play, each pushed and deployed; fixture evidence only)**

- **#284 (`a9c61cf`):** the 30 s finish timeout releases the microphone
  (tracks, audio context, worklet callback, timers) through the shared
  teardown, and a late acknowledgement or completion changes nothing.
- **#297 (`3b68d23`):** one `Completeness` answer (so far, confirmed, ended
  early, unconfirmed) drives the screen and both exports; exports short of
  confirmed lead with a "Note from SpeechRelay:" line; Stop is "Session
  stopped".
- **#306 (`2ede9bc`):** a microphone that ends before acceptance ends the
  attempt with no new token; during capture it runs the bounded Finish,
  titled "The microphone stopped". No hardware unplug was tested.
- **#290 (`99d63b6`):** the leave warning compares the current export text
  with the text last exported, so words after an early export warn again.
- `4bdba4d`: two play traps (the lifecycle harness skips function
  components; forcing a silent worklet flush and an `ended` track in e2e).

**The fleet does not carry #281/#282 yet.** Fleet image is still **cuy**
(core source `6d31920`, deployment `sr278-cuy`; AZURE_VALIDATION §45). CI is
the only image publisher (STANDING). A rollout follows the existing
worker-tier permission and the image's own template (core AGENTS); nothing
was built or deployed this session.

## Next session

Size: medium, four tasks, all in `speechrelay-control`'s request,
history and deletion paths (owner-approved order, DECISIONS 2026-10-04).
Read control's `AGENTS.md` and `docs/TRAPS.md` first. Finish each before the
next and push control once per finished task (each push deploys control).
Deletion and ownership changes run control's security reviewer; the history
and delete UI changes need 375/768/1440 px screenshots and keyboard focus
(`speechrelay-ui` skill). No migration is expected; if one appears, stop and
ask (STANDING).

1. **#285 (P2): reuse one database pool per control server process.** First,
   because the other three exercise the database path it changes.
2. **#287 (P2): bound blob retry work in the account deletion request.**
3. **#291 (P2): bound stalled history and session-delete requests with
   honest recovery states.** Distinguish confirmed, refused and unknown
   outcomes (the `failure-states` reference).
4. **#292 (P2): keep confirmed deleted sessions out of delayed history
   responses.** Builds on #291's request handling in the same panel.

**Safe alternate:** #305 (usage table showing expired grant quota as
remaining; read the allowance from the shared ledger rule), then play's
#295/#296 (`src/lib/transcript.ts`). **#313** (visitor statistics) is ready
with approved privacy wording and is not scheduled yet. Remaining ready work:
#286, #288, #289, #293–#296, #298–#305, #307–#312.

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
- Session 29's play fixes have no live-session evidence; the next signed-in
  live pass (live-checks skill) can watch a Stop export and a Finish timeout
  only if the fleet is up, and needs no new grant.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
  #305–#312.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
