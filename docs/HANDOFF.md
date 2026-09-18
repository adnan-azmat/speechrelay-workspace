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

- `speechrelay-www` `7a231c1` — 173 passed (19 files); format, lint, typecheck,
  build, doctor, text hygiene and supplier pin checks pass. Build exits zero via
  the repository's WASM SWC fallback on this login node. The live site has one
  canonical tag on each of `/`, `/pricing`, `/privacy`, `/terms`, `/dpa` and
  `/waitlist`; the apex also points its canonical tag to `www`.
- `speechrelay-play` `fe7cce8` — 198 passed (17 files), 37 Chromium e2e passed;
  format, lint, typecheck, build and doctor receipt pass. The e2e run emitted a
  non-failing overlapping-server `EADDRINUSE` warning.
- `speechrelay-control` `2654188` — 315 passed (36 files); format, lint,
  typecheck, build with `DATABASE_URL=postgresql://replace-me` and doctor
  receipt pass.
- `speechrelay-docs` `b0438ab` — 125 passed (16 files); all five receipt checks
  pass.
- `speechrelay-status` `07028a9` — 84 passed (9 files); all five receipt checks
  pass.
- Workspace: 32 passed, measured with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q` at this
  handoff. `workspace_doctor.py --probe-github` reports all six repositories
  clean, their doctors green and CI success on their default branches.

## This session

**The www homepage batch advanced without building the gated hero.** Commit
`7a231c1` is live. The homepage now includes a reusable recorded transcript
replay with speaker labels and serif output; its animated layer is hidden from
assistive technology, the complete exchange is static for screen readers, and
`prefers-reduced-motion` disables animation. The feature list groups available
capabilities first and makes the planned capability a distinct full-width ruled
section. Home, pricing and waitlist use one availability vocabulary, and the
home uses the shared primary and secondary control treatments.

The replay component and styles are supplied from `speechrelay-www/src/design/`
and were re-pinned in all four consumers. The shared Product link and wordmark
now use `www.speechrelay.online`; #126 is closed after production canonical-tag
verification. Consumer commits: play `fe7cce8`, docs `b0438ab`, control
`2654188`, status `07028a9`.

The final hero for #115 was deliberately not built. Three directions are in
`docs/HOME_HERO_DIRECTIONS.md`; Direction A, the open transcript, is the
recommendation. Firefox headless could not provide screenshots on this host: it
hangs after a graphics/X-server error. Static render, CSS reduced-motion checks,
full tests, build and production HTML checks pass, but the required visual
review at 375, 768 and 1440px remains open for #115, #178 and #186.

## Next session

1. **#115 — owner choice, then build the real hero.** Ask the pending question
   below, implement the selected direction, and review at 375, 768 and 1440px
   with keyboard focus and reduced motion. Do not rebuild the hero before the
   choice.
2. **#184 — finish the home-page lead.** With the chosen hero, replace the
   duplicate brand-name heading with the job-led heading and lede, keep the
   honest availability vocabulary, and close the issue only after the final
   screenshots and content-policy checks pass.
3. **#178 — visual review of the replay.** Confirm the deployed replay at the
   three required widths and reduced motion; then coordinate #175's playground
   reuse of the same shared asset.
4. **#186 — visual review of the feature groups.** Confirm no orphan or overflow
   at the required widths and close after review.

Safe alternate if the owner does not answer: #183 (self-serve account deletion,
security-sensitive) or #190 (remove key issuance while the API is closed; it
   depends on #155's waitlist).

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
  #178 and #186 are `status:review` pending visual review. #126 is closed.
- #201 remains in review until a Finish flow is run against a running fleet;
  do not start the fleet solely for that check. #196 remains research-only:
  eight speakers waits for a different diarizer.
- #137 remains open until the first scheduled Dependency audit run appears.

No owner input is needed for any safe alternate task; the hero choice is the
only question for the next home-page session.
