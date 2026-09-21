# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

All changed repositories are clean, pushed to `main`, and have a matching check
receipt. The workspace doctor with GitHub probing was run after the pushes.

- `dicon_serve` `0be951a` — docs-only owner-decision commit with a clean
  session-doctor receipt, valid manifest and passing text hygiene. The doctor
  recorded governance as `unknown` under its time cap; the full core-environment
  suite at this SHA passed 784 tests with 13 skips. No Python or runtime file
  changed.
- `speechrelay-www` `0c57367` — 174 passed (19 files); format, lint, typecheck,
  build, doctor, text hygiene and supplier pin checks pass. Build exits zero via
  the repository's WASM SWC fallback on this login node. The live site has the
  Direction A open-transcript hero, one canonical tag on each of `/`, `/pricing`,
  `/privacy`, `/terms`, `/dpa` and `/waitlist`; the apex also points its
  canonical tag to `www`. CI and the Dependency audit are green for this SHA.
- `speechrelay-play` `5e3f3e9` — 200 passed (18 files), 38 Chromium e2e passed;
  format, lint, typecheck, build, text hygiene and doctor receipt pass. The
  first pushed CI run exposed an invalid unconditional test assertion for the
  legitimate unconfigured state; `5e3f3e9` fixes that assertion, and its CI and
  dependency audit are green. The local build uses the repository's WASM SWC
  fallback on this login node. The live HTML now contains the recorded replay,
  preflight copy and shortened explanation.
- `speechrelay-control` `bbd14ef` — 339 passed (39 files); format, lint,
  typecheck, build with `DATABASE_URL=postgresql://replace-me`, text hygiene
  and clean-checkout doctor receipt pass. CI and the Dependency audit are green
  for this SHA. #159 folds project membership into the key query, parallelizes
  independent dashboard work, and supplies server-fetched retention and first
  history-page props while preserving refresh, empty and failure states. The
  existing origin guard remains deployed at `3d9bad1`; #132, #191 and #108
  remain review holds, with no signed-in journey claimed. API access and
  storage remain closed.
  Production migration `0013_abnormal_ironclad.sql` is applied; direct
  inspection and the deployed health route both report fourteen expected and
  applied migrations. Storage remains disabled.
- `speechrelay-docs` `240dd11` — 125 passed (16 files); all five receipt checks
  pass.
- `speechrelay-status` `7040400` — 84 passed (9 files); all five receipt checks
  pass.
- Workspace: 32 passed, measured with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q` at this
  handoff. `workspace_doctor.py --probe-github` reports all six repositories
  clean, their doctors green and CI success on their default branches.

## This session

**#159 is implemented, pushed and closed.** Control commit `bbd14ef` folds the
project membership check into the tenant-scoped key query, parallelizes
independent dashboard inputs, and passes server-fetched retention settings and
the first session-history page into the client panels. Refresh, pagination,
empty, loading and failure paths remain reachable. Added a tenant-isolation
regression and server-seeded panel render tests. The full 339-test suite,
format, lint, typecheck, placeholder build, text hygiene, clean receipt, CI
and Dependency audit pass. No API access or storage was enabled.

**#132's review evidence is recorded; the issue remains open.** At deployed
control `3d9bad1`, missing and foreign origins returned `403
origin_not_allowed` before auth on retention and playground-token probes;
same-origin retention and exact configured playground-origin token probes
reached auth and returned `401`. `/api/health` reported schema level. Local
tests cover the no-mutation path and CI plus the Dependency audit are green.
No signed-in mutation journey is claimed, so #132 remains `status:review`.

**#191's review hold was rechecked.** The required signed-in production review
still needs the owner-held #107 release/account; no account was used and no
storage was enabled. Existing local, CI, three-width Chromium and clean-receipt
evidence remain valid. #191 stays `status:review`.

**#157 is implemented and pushed, with owner review still open.** Control
commit `8f21206` adds single-flight guards and announced pending, success and
failure states to key issue/revoke actions; a named, focus-managed revoke
confirmation with Cancel and Escape; an announced, labelled one-time token with
copy and selectable fallback; dismissal feedback; and h1-first usage-page
ordering. The final 331-test suite, all control gates, clean receipt, and the
same three-width Chromium preview pass. The live signed-in keyboard and
screen-reader review is not claimed: it needs an owner account with at least
two active keys, while API issuance remains closed under #190. #157 is
`status:review` + `needs-owner`.

The owner chose the safe alternate because no suitable signed-in account is
available now: leave #157 awaiting that review, keep API issuance closed, and
proceed with #132. This answer is recorded in
`dicon_serve/docs/DECISIONS.md` and on #157.

**#183's self-serve account deletion is now migrated and live at the route
level.** Control commit `7f7ad57` (included in `c6cfb5d`) adds the settings
confirmation flow, a session-authenticated deletion route, the durable
`account_deletions` marker, prefix-wide `content_deletions` intents for every
linked OAuth account and sole-owned project, key revocation before data
deletion, organization-member protection, ledger retention, session-cookie
clearing and the sign-in deletion notice. The retention sweep can finish an
interrupted request. The offline regression seeds both playground and API
content, verifies the keys are revoked while grants remain, then verifies the
sweep deletes both prefixes and the organization while retaining the ledger.
The owner-authorized `0013_abnormal_ironclad.sql` migration is applied in
production. Direct inspection reports fourteen applied journal entries, and the
deployed health route reports `schema.state: level` with fourteen expected and
applied. The unauthenticated deletion route returns 401 and the deployed sign-in
notice is present. No customer account was deleted and storage remains disabled.

The control settings surface was reviewed in Chromium at 375, 768 and 1440px;
the confirmation input had a visible focus ring and the 375px state had no
horizontal overflow. Firefox remains unsuitable on this host.

**The www homepage now ships Direction A — The open transcript.** Commit
`0c57367` is live. The hero leads with “Turn overlapping speech into a
transcript,” places the existing playground and docs actions above the shared
recorded transcript sheet, and puts the API waitlist in a plain ruled note
afterward. The duplicate brand-name heading and separate transcript section
are gone; feature availability and current product limits remain unchanged.
The 174-test suite, format, lint, typecheck, build, content policy, clean
receipt, CI and Dependency audit pass. Chromium review covered 375, 768 and
1440px, no horizontal overflow, settled replay output, reduced motion,
keyboard focus and the accent focus ring. The live HTML contains the new lead,
recorded example, waitlist note and canonical URL.

**The playground working-surface batch is complete.** Commits `1309ca9` and
`5e3f3e9` are live. The one shared recorded replay now sits above the longer
explanation, the speaker limit and exact audio/storage sentence appear before
Start, and the four-step explanation is one short line. Local page styles no
longer carry a second palette, local control geometry or a blanket `main a`
button rule; the unavailable-account state leaves Start primary and sign-in
secondary. Screenshots, keyboard focus, reduced motion and no-overflow checks
were measured at 375, 768 and 1440px. #175 and #120 are closed after local,
CI and deployed-HTML verification.

The replay component and styles are supplied from `speechrelay-www/src/design/`
and were re-pinned in all four consumers. The shared Product link and wordmark
now use `www.speechrelay.online`; #126 is closed after production canonical-tag
verification. Consumer commits: play `5e3f3e9`, docs `240dd11`, control
`9ccde97`, status `7040400`. #175 and #120 are closed after live HTML and
Chromium review. #178 and #186 are closed after live HTML and Chromium review
at 375, 768 and 1440px, reduced-motion checks, keyboard focus, and no-overflow
measurements. Firefox headless remains unsuitable on this host; Chromium
supplied the required browser evidence.

**#190 is implemented, owner-verified in production, and closed.** Control
commit `c6cfb5d` keeps existing key listing and
revocation but replaces issuance with “API access isn’t open yet” and the
working waitlist link. The POST route checks the member's organization plan
server-side and returns 403 before parsing or generating a token when the
empty-by-default `API_ACCESS_PLAN_CODES` setting does not name that plan. Local
Chromium review of the built app used a disposable real Postgres session at
375, 768 and 1440px: the notice and link were present, “Issue key” was absent,
there was no horizontal overflow, and tab focus reached the waitlist with a
3px accent outline. CI, the dependency audit and the clean receipt are green;
the owner also verified the signed-in production dashboard: the notice and
waitlist are present, issuance is absent, and existing key actions remain.

The owner answers that unblocked #183, #115, #184 and #190 are recorded in
`dicon_serve/docs/DECISIONS.md` and on the four issues. All four completed
acceptance sets are now verified and the issues are closed.

## Next session

1. **#132 — finish review of the cross-origin state-change guard.** In
   `speechrelay-control`, preserve the deployed no-origin and foreign-origin
   403 evidence and close only if the required signed-in mutation journey is
   actually run. Do not claim one without an account. The code is at `3d9bad1`.
2. **#191 — finish signed-in review of unavailable, empty and failed dashboard
   data.** If a signed-in review account is available, verify Sessions and
   Usage at 375, 768 and 1440px with keyboard focus and reduced motion; close
   only after the review is evidenced. Storage remains default-off until the
   held #107 release. Otherwise leave this as a review hold.
3. **#108 — complete the pending browser review of history and retention.**
   Reuse the signed-in verification opportunity from #107; keep the existing
   component and route evidence, and do not add a browser suite.
4. **#172 — make session history a first-class destination.** In
   `speechrelay-control`, build the detail view after coordinating with #108;
   keep storage-off copy honest and preserve the distinct sync/empty/failure
   states. It is the ready implementation alternate if the review holds stay.

#159 is implemented and closed at control `bbd14ef`; do not reopen it unless a
later review finds a defect. #190 is implemented, owner-verified in production,
and closed; do not reopen it unless a later review finds a defect.

## Pending owner question

None for the next session. #132, #191 and #108 remain review holds under the
existing owner decision; #172 is the safe implementation alternate. Do not open
API access or storage to create signed-in review evidence.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
- #132 is implemented and pushed at control `3d9bad1`, but remains
  `status:review` pending review/deployed verification; no live signed-in
  mutation journey is claimed.
- #191 is implemented and pushed at control `8f21206`, but remains
  `status:review` pending signed-in review; its storage signal is default-off.
- #157 is implemented and pushed at control `8f21206`, but remains
  `status:review` + `needs-owner` pending the two-active-key accessibility
  review. The owner chose #132 as the safe alternate; do not open API access
  for this review.
- #159 is closed at control `bbd14ef` after local, CI, build, receipt and
  tenant-isolation verification. #108 remains in review for its owner-held
  browser review; #172 is ready and follows it in the same session-history
  area.
- #183, #115 and #184 are closed after their local, CI, production and visual
  acceptance was verified. The account-deletion route was not executed against
  a customer account; the schema and unauthenticated route are live.
  #190 is closed at control commit `c6cfb5d` after the owner verified the
  signed-in production dashboard; API access remains closed.
  #175 and #120 are closed after their local, CI and deployed-HTML acceptance
  was verified. #178 and #186 are closed after their visual acceptance was
  verified. #126 is closed.
- #201 remains in review until a Finish flow is run against a running fleet;
  do not start the fleet solely for that check. #196 remains research-only:
  eight speakers waits for a different diarizer.
- #137 remains open until the first scheduled Dependency audit run appears.
