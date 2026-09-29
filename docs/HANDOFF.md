# Handoff

Last updated: **2026-09-29** (UTC; twenty-fourth session. Evidence is under
`docs/planning/2026-09-29/`: `turns-270/`, `window-268/`, `history-269/`.
#268, #269 and #270 closed; the owner chose #45, #271, #272 and #273 for next).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 24 on #268, #269, #270 (all closed) and #45 (still
`status:ready`, waiting for the owner's key file). New: #271, #272, #273 (all
ready).

- **#268 closed.** The fleet runs image `cus` (core `69c0ed4`, deployment
  `sr268-cus`, the template default; `cur` is the rollback). The recorder
  stores one `transcript.turn` per turn at session end beside the finals,
  built from the partials by play's rule. Live: control's download of a
  recorded session, times removed, is byte-identical to the playground's own
  download (AZURE_VALIDATION §41).
- **#270 closed.** The session page and text download show stored turns in
  order with times and "Speaking at the same time" lanes; old sessions keep
  one block per speaker. Checked live at 375/768/1440 with keyboard.
- **#269 closed.** History was `partial` on every view from 12 keys (four
  grants); fixed, and the exempt account is `complete` after a one-time
  catch-up (49 views).
- Image `cus` was built by `scripts/acr_build.sh --push` from the host because
  Actions is billing-blocked; the owner approved that while blocked
  (DECISIONS 2026-09-29).
- Window 02:23:20Z–02:36:58Z (13 min 38 s, about $0.16), closed ingress
  first, probe closed: pass. Capacity 0/0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, `docs/planning/2026-09-29/` |
| dicon_serve | `eeb1705` | `69c0ed4` turn log, `b5f14e8` contract example, `77406ff` image `cus` records, `5c03b5e` DECISIONS, `eeb1705` AGENTS trap |
| speechrelay-control | `57f241a` | `93ee96d` turns and lanes, `56b5eac` stretch rule, `30e6675` history cap, `57f241a` TRAPS |
| speechrelay-play | `7eafd82` | contract re-pin and replay test |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | unchanged |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core full suite 860 passed / 16 skipped, ruff,
governance, hygiene, deploy assets (63), receipt pass; control format, lint,
typecheck, 560 tests, build; play format, lint, typecheck, 302 tests. **GitHub
Actions is still billing-blocked**, so the doctor reports `ci=failure` for
the repositories pushed since 2026-09-28 21:03Z: that is the block, not a test
result (STANDING lists the SHAs). Vercel deploys are unaffected.

## Next session

Size: medium, four tasks (owner, 2026-09-29, session 24). One fleet window
(about $0.20) covers #271, #272 and #273 together.

1. **#45: restore drill** (cross-repo, P1), first. The owner is saving
   `~/.config/speechrelay/neon` (mode 600); check it exists without reading it
   out (`stat -c '%a %s'`). The 2026-09-28 grant: one throwaway Neon branch of
   production at a past point in time, read-only checks including one
   read-only `scanKeyInventory` listing, runbook, branch deleted the same
   session. Nothing else in Neon.
2. **#271: stored turn times follow the speech** (cross-repo, P2). Add the
   words' session-time span (HEAT4 word times are session time; `dicon`'s are
   not) to each `transcript.turn`, keeping `start_s`/`end_s` for grouping;
   the wire stays unchanged. Contract, re-pins, new image (host ACR Task
   while Actions is blocked), deploy at ingress 0 with what-if against
   `sr268-cus`.
3. **#272: play the recording from a turn** (control, P2), after #271: a
   turn's time seeks the page's player, through the re-sign path; 375/768/1440
   and keyboard (`speechrelay-ui`); live, within 0.3 s of the turn's first
   word, also after the signed link expired.
4. **#273: a drained or cancelled session keeps its turns** (core, P3), live
   in the same window (drain mails "api down"/"recovered"; say so).

**Safe alternate:** without the key file, skip #45 and do the other three.
With no window possible, do #271 and #272 with tests and a local render,
marked not live.

## Pending owner questions

- **Owner action: clear the GitHub billing or spending limit.** Actions has
  refused jobs since about 2026-09-28 21:03Z. Afterwards one CI run per
  repository on its `main` HEAD covers the unverified SHAs in STANDING, and CI
  becomes the only image publisher again.
- **Owner action: save `~/.config/speechrelay/neon`** (steps given in session
  24: Neon console → Account settings → API keys → Create; save with
  `read -rs` in your own terminal; `stat` shows 600).
- **Reminder every session (owner, 2026-09-25): #93 is parked** until the
  owner decides how to serve live traffic.
- Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217's fence** is relied on: never promote a control deployment older
  than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No store write is
  authorized.
- **Rollback:** `cur` (image before `cus`) with the same template; the older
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
