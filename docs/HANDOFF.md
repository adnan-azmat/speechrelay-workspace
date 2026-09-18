# Handoff

Last updated: **2026-09-19**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-19

All changed repositories are clean, pushed to `main`, and have a matching check
receipt. The workspace doctor with GitHub probing was run after the pushes.

- `dicon_serve` `c54a154` — 784 passed, 13 skipped; the required core-environment
  test suite passed after recording the owner decisions. The clean-checkout
  session-doctor receipt has a valid manifest and passing text hygiene; its
  governance field is `unknown`, while the full suite result is measured above.
- `speechrelay-www` `bb5e164` — 174 passed (19 files); format, lint, typecheck,
  build, doctor, text hygiene and supplier pin checks pass. Build exits zero via
  the repository's WASM SWC fallback on this login node. The live site has the
  spaced recorded replay, one canonical tag on each of `/`, `/pricing`,
  `/privacy`, `/terms`, `/dpa` and `/waitlist`; the apex also points its
  canonical tag to `www`.
- `speechrelay-play` `5e3f3e9` — 200 passed (18 files), 38 Chromium e2e passed;
  format, lint, typecheck, build, text hygiene and doctor receipt pass. The
  first pushed CI run exposed an invalid unconditional test assertion for the
  legitimate unconfigured state; `5e3f3e9` fixes that assertion, and its CI and
  dependency audit are green. The local build uses the repository's WASM SWC
  fallback on this login node. The live HTML now contains the recorded replay,
  preflight copy and shortened explanation.
- `speechrelay-control` `c6cfb5d` — 323 passed (37 files); format, lint,
  typecheck, build with `DATABASE_URL=postgresql://replace-me`, text hygiene
  and clean-checkout doctor receipt pass. CI and the dependency audit are
  green. The dashboard now directs closed API access to the waitlist and the
  server refuses key issuance until an owner-authorized plan setting opens it.
  Migration `0013_abnormal_ironclad.sql` from the preceding commit remains
  unapplied to production; the owner has now authorized it, but it still needs
  to be run and verified through the authorized production process.
- `speechrelay-docs` `240dd11` — 125 passed (16 files); all five receipt checks
  pass.
- `speechrelay-status` `7040400` — 84 passed (9 files); all five receipt checks
  pass.
- Workspace: 32 passed, measured with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q` at this
  handoff. `workspace_doctor.py --probe-github` reports all six repositories
  clean, their doctors green and CI success on their default branches.

## This session

**#183's self-serve account deletion is implemented and pushed, but held before
production migration.** Control commit `7f7ad57` adds the settings confirmation
flow, a session-authenticated deletion route, a durable `account_deletions`
marker, prefix-wide `content_deletions` intents for every linked OAuth account
and sole-owned project, key revocation before data deletion, organization-member
protection, ledger retention, session-cookie clearing and the sign-in deletion
notice. New playground and API key issuance locks the same user row and refuses
new credentials after the marker. The retention sweep can finish an interrupted
request. The offline regression seeds both playground and API content, verifies
the keys are revoked while grants remain, then verifies the sweep deletes both
prefixes and the organization while retaining the ledger. No production
migration was run; until `0013` is applied, the deployed code's new marker
queries must not be treated as live account-deletion proof.

The control settings surface was reviewed in Chromium at 375, 768 and 1440px;
the confirmation input had a visible focus ring and the 375px state had no
horizontal overflow. Firefox remains unsuitable on this host.

**The www homepage batch finished the replay and feature review without
building the gated hero.** Commit `bb5e164` is live. A browser review found
that the replay's animated words had been concatenated despite the static tests
passing; the shared component now emits visible inter-word spaces and has a
regression test for that layer. The homepage still has speaker labels and serif
output; its animated layer is hidden from assistive technology, the complete
exchange is static for screen readers, and `prefers-reduced-motion` disables
animation. The feature list groups available capabilities first and makes the
planned capability a distinct full-width ruled section. Home, pricing and
waitlist use one availability vocabulary, and the home uses the shared primary
and secondary control treatments.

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

The final hero for #115 was deliberately not built. Three directions are in
`docs/HOME_HERO_DIRECTIONS.md`; Direction A, the open transcript, is the
recommendation. Firefox headless could not provide screenshots on this host: it
hangs after a graphics/X-server error. Static render, CSS reduced-motion checks,
full tests, build and production HTML checks pass, but the final hero and lead
still require the chosen-direction implementation and visual review at 375, 768
and 1440px for #115 and #184.

**The safe alternate #190 is implemented and pushed while the carried tasks
remain owner-blocked.** Control commit `c6cfb5d` keeps existing key listing and
revocation but replaces issuance with “API access isn’t open yet” and the
working waitlist link. The POST route checks the member's organization plan
server-side and returns 403 before parsing or generating a token when the
empty-by-default `API_ACCESS_PLAN_CODES` setting does not name that plan. Local
Chromium review of the built app used a disposable real Postgres session at
375, 768 and 1440px: the notice and link were present, “Issue key” was absent,
there was no horizontal overflow, and tab focus reached the waitlist with a
3px accent outline. CI, the dependency audit and the clean receipt are green;
the authenticated production dashboard was not independently checked.

**The owner answered both pending questions after the previous summary.** The
owner approved applying migration `0013_abnormal_ironclad.sql` for #183 after
reviewing `7f7ad57`, and chose Direction A — The open transcript for #115 and
#184. The answers are recorded in `dicon_serve/docs/DECISIONS.md` and on the
three issues. No production migration has run yet, and no hero implementation
has started.

## Next session

1. **#183 — finish the reviewed account-deletion release.** The owner has
   approved migration `0013_abnormal_ironclad.sql`; apply it through the
   authorized production process, verify the deployed schema level and CI, and
   record the live route state. Do not claim live deletion until those checks
   pass.
2. **#115 — build Direction A, the open-transcript hero.** Implement the
   selected direction and review at 375, 768 and 1440px with keyboard focus and
   reduced motion.
3. **#184 — finish the home-page lead.** With the selected hero, replace the
   duplicate brand-name heading with the job-led heading and lede, keep the
   honest availability vocabulary, and close the issue only after the final
   screenshots and content-policy checks pass.

#190 is implemented and awaiting review; do not reopen it unless review finds
a defect.

## Pending owner question

None. The owner approved the #183 migration and chose Direction A for #115/#184
on 2026-09-19; the answers are recorded in `dicon_serve/docs/DECISIONS.md` and
the affected GitHub issues.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
- #115 and #184 are ready for Direction A implementation; their final
  screenshots and content-policy checks remain outstanding. #183 is ready for
  the owner-authorized production migration `0013`; its local checks, receipt
  and CI are green, but production schema level and live deletion are not
  claimed until the migration and live checks finish.
  #190 is `status:review` at control commit `c6cfb5d`; its local browser,
  receipt and CI evidence are recorded on the issue, while an authenticated
  production dashboard review remains open.
  #175 and #120 are closed after their local, CI and deployed-HTML acceptance
  was verified. #178 and #186 are closed after their visual acceptance was
  verified. #126 is closed.
- #201 remains in review until a Finish flow is run against a running fleet;
  do not start the fleet solely for that check. #196 remains research-only:
  eight speakers waits for a different diarizer.
- #137 remains open until the first scheduled Dependency audit run appears.

No owner input is needed for the next session. Its tasks are the authorized
#183 migration and verification, then Direction A implementation for #115/#184.
