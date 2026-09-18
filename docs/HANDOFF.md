# Handoff

Last updated: **2026-09-18**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-18

All changed repositories are clean, pushed to `main`, and have a matching check
receipt. The workspace doctor with GitHub probing was run after the pushes.

- `speechrelay-www` `bb5e164` — 174 passed (19 files); format, lint, typecheck,
  build, doctor, text hygiene and supplier pin checks pass. Build exits zero via
  the repository's WASM SWC fallback on this login node. The live site has the
  spaced recorded replay, one canonical tag on each of `/`, `/pricing`,
  `/privacy`, `/terms`, `/dpa` and `/waitlist`; the apex also points its
  canonical tag to `www`.
- `speechrelay-play` `7cf45b8` — 198 passed (17 files), 37 Chromium e2e passed;
  format, lint, typecheck, build and doctor receipt pass. The e2e run emitted a
  non-failing overlapping-server `EADDRINUSE` warning.
- `speechrelay-control` `9ccde97` — 315 passed (36 files); format, lint,
  typecheck, build with `DATABASE_URL=postgresql://replace-me` and doctor
  receipt pass.
- `speechrelay-docs` `240dd11` — 125 passed (16 files); all five receipt checks
  pass.
- `speechrelay-status` `7040400` — 84 passed (9 files); all five receipt checks
  pass.
- Workspace: 32 passed, measured with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q` at this
  handoff. `workspace_doctor.py --probe-github` reports all six repositories
  clean, their doctors green and CI success on their default branches.

## This session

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

The replay component and styles are supplied from `speechrelay-www/src/design/`
and were re-pinned in all four consumers. The shared Product link and wordmark
now use `www.speechrelay.online`; #126 is closed after production canonical-tag
verification. Consumer commits: play `7cf45b8`, docs `240dd11`, control
`9ccde97`, status `7040400`. #178 and #186 are closed after live HTML and
Chromium review at 375, 768 and 1440px, reduced-motion checks, keyboard focus,
and no-overflow measurements. Firefox headless remains unsuitable on this host;
Chromium supplied the required browser evidence.

The final hero for #115 was deliberately not built. Three directions are in
`docs/HOME_HERO_DIRECTIONS.md`; Direction A, the open transcript, is the
recommendation. Firefox headless could not provide screenshots on this host: it
hangs after a graphics/X-server error. Static render, CSS reduced-motion checks,
full tests, build and production HTML checks pass, but the final hero and lead
still require the chosen-direction implementation and visual review at 375, 768
and 1440px for #115 and #184.

## Next session

1. **#115 — owner choice, then build the real hero.** Ask the pending question
   below, implement the selected direction, and review at 375, 768 and 1440px
   with keyboard focus and reduced motion. Do not rebuild the hero before the
   choice.
2. **#184 — finish the home-page lead.** With the chosen hero, replace the
   duplicate brand-name heading with the job-led heading and lede, keep the
   honest availability vocabulary, and close the issue only after the final
   screenshots and content-policy checks pass.
3. **#175 — put the shared replay on the playground.** Reuse the one recorded
   asset above the explanation, preserve its recorded/static/reduced-motion
   conditions, and review the working surface at the required widths.
4. **#120 — finish the playground's token and control cleanup.** Work in the
   same playground page batch as #175: remove the remaining blanket link-button
   treatment and local geometry while preserving the shared supplier boundary.

Safe alternate if the owner does not answer: #183 (self-serve account deletion,
security-sensitive; run the required security review).

## Pending owner question

**#115 / #184: which hero direction should the next session build?** Recommended
option: **Direction A — The open transcript**, because it makes the product's
actual output the first focal point while keeping one clear playground action.
Effect: the answer unblocks the final hero layout and job-led copy; it does not
change the replay asset, availability vocabulary or shared tokens already live.
The three directions are recorded in `docs/HOME_HERO_DIRECTIONS.md`.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
- #115 and #184 are `status:blocked` with `needs-owner` for the hero choice.
  #178 and #186 are closed after their visual acceptance was verified. #126 is
  closed.
- #201 remains in review until a Finish flow is run against a running fleet;
  do not start the fleet solely for that check. #196 remains research-only:
  eight speakers waits for a different diarizer.
- #137 remains open until the first scheduled Dependency audit run appears.

No owner input is needed for any safe alternate task; the hero choice is the
only question for the next home-page session.
