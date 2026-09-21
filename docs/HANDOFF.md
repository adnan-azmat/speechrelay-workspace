# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

- `dicon_serve` `1b3cad5` — two commits this session (#144 `8eafea3`, #155
  decision `1b3cad5`). Documentation only; no code touched. Fast tier 784
  passed, 13 skipped; text hygiene passed; the check receipt's
  `governance_tests` and `text_hygiene` pass at `1b3cad5`. CI succeeded at
  `8eafea3`; CI at `1b3cad5` was still running at this handoff.
- `speechrelay-www` `37e0944` — one commit this session (#156). 184 tests in 21
  files pass; all five receipt checks pass at `37e0944`; CI and the Dependency
  audit are green. Deployed: `www.speechrelay.online/` serves one valid
  `application/ld+json` script (Organization and SoftwareApplication) and
  `/icon.svg` returns 200.
- `speechrelay-control` `17622ad` — unchanged this session. The last measured
  state still applies: 358 tests in 42 files pass; all five receipt checks pass
  at `17622ad`; CI and the Dependency audit were green.
- `speechrelay-play` `e9615e2` — unchanged this session. The last measured state
  still applies: all five receipt checks pass at `e9615e2`; CI and the
  Dependency audit were green.
- `speechrelay-docs` `0ac42ce` — two commits this session (#144 `816d6c3`, #156
  `0ac42ce`). 164 tests in 21 files pass; all five receipt checks pass at
  `0ac42ce`; CI and the Dependency audit are green. Deployed: all eleven routes
  serve one valid BreadcrumbList ending at their own URL, and `/limits` and
  `/pricing` serve the corrected quota prose.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass at `7040400`.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean, their
  doctors green and CI success on their default branches.

## This session

**#144 and #156 are implemented, pushed, verified live and closed.**

- **#144.** `speechrelay-docs` `816d6c3` and `dicon_serve` `8eafea3`. The limits page now states
  both checks — a refusal at admission when the recorded consumption already
  meets the quota, and the running measurement of processed audio that emits one
  `quota.warning` and cancels at the grace threshold. Pricing's softer form says
  the same two checks, and the write-back-at-end no longer stands in for the
  whole story. The limits page also carries the attach exemption, because
  `dicon_serve/docs/API.md` first records it: attaching to
  `/v1/sessions/{session_id}/stream` is deliberately not quota-checked and why,
  matching `app.py:350-361`. The scheduler call sites were read, not assumed:
  `_enforce_quota_grace` runs from the loop at `scheduler.py:573` and `:684`.
  `tests/protocol-parity.test.ts` pins both checks, the attach wording and the
  absence of "not continuously".
- **#156.** `speechrelay-www` `37e0944` and `speechrelay-docs` `0ac42ce`. The www home page carries one inline
  `ld+json` script with an Organization node (self-hosted `/icon.svg` logo) and
  a SoftwareApplication node. The hero sentence moved to `HOME_DESCRIPTION` in
  `src/lib/content.ts`, read by both the page and the data. Every docs page
  emits a BreadcrumbList built by `src/lib/breadcrumbs.ts` from `NAV_ITEMS`; a
  route outside the nav gets none. Both content-policy suites strip the inline
  JSON-LD before their no-script and origin checks, and new
  `tests/structured-data.test.tsx` files own the JSON-LD assertions.
- **Falsifications.** Restoring "checked when a session is admitted, not
  continuously" to the limits page failed the parity test; reverting passed.
  Renaming a `NAV_ITEMS` label changed the emitted crumb with no test edit;
  hardcoding the crumb name on top failed the structured-data test. The live www
  script was parsed with Python and grepped for every forbidden property.
- **Live.** Docs deployed `0ac42ce` at 13:56Z and www `37e0944` at 13:57Z. All
  eleven docs routes were curled: one BreadcrumbList each, all URLs on the docs
  origin, each ending at its own page. The www home script parses, contains no
  digit, no rating/review/offer/performance property, both human strings are in
  the visible copy with the script removed, and every URL is the canonical host
  or the schema.org context.
- **Owner answer.** #155's dependency is resolved (DECISIONS.md, 2026-09-21):
  the waitlist form may collect into `api_access_waitlist`, the owner reviews or
  exports the rows when access opens, no date, position or reply is promised,
  and one live submission with a throwaway address is approved.
- **Receipts.** `.speechrelay/state/evidence/37e0944….json` (www),
  `0ac42ce….json` (docs), `.speechrelay/check-evidence.json` at `1b3cad5`
  (dicon_serve).

## Next session

The waitlist form first, then the shared design system in one re-pin:

1. **#155 — make the waitlist page collect signups** (P1, www + control).
   `speechrelay-www/src/app/waitlist/page.tsx`, a small client form, copy in
   `src/lib/content.ts`, and the www content-policy tests. Post to the existing
   `speechrelay-control/src/app/api/waitlist/route.ts`; touch that route only
   for the CORS/origin headers a cross-origin post needs, reusing the
   `src/lib/playground.ts` pattern. All submission states are readable
   (pending, success, invalid email, 429 with `Retry-After`, network failure),
   the address never appears in a URL or a log, and the number allowlist stays
   `{0.90, 2, 4}`. The owner confirmed collection and the throwaway live
   submission (DECISIONS.md 2026-09-21); confirm the submission exists once and
   never print the address.
2. **#135 then #149 — one shared-design-system change and one consumer re-pin.**
   #135 fixes the shared site nav's `aria-current` (a `SiteId` currently marks
   "page" on every page of a site), gives the current-site marker a visible
   treatment using existing tokens, and re-decides `.button` /
   `.buttonSecondary`, which the rebuilt home page now uses. #149's recorded
   ratios predate the Transcript identity — re-measure `speechrelay-www/src/design/tokens.css`
   first, then fix only the boundaries that still carry meaning and still fail
   3:1 (the docs code-block edge still uses the decorative `--color-border`
   today) using the `--color-control-border` distinction already landed. Land
   both in `speechrelay-www`, `vendor-pin.mjs rehash` once, then update the pin
   in control, play and docs once and run each consumer's full check set.

#113 and #114 (type scale, then spacing rhythm) are the next design-system pair
and touch the same files; they follow in the session after this one so that this
session produces one pin update, not two.

## Pending owner question

None. #155's question was answered this session, and no owner input is needed
for the next session.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it. #143's dashboard
  half and #172's, #108's and #132's review items wait on the same thing.
- #172, #108 and #132 are implemented and pushed and remain in review until
  storage is live enough to produce a stored session; #172's full detail view,
  #108's history states, and #132's session-delete and playground-start legs
  each need one.
- #157 is closed. Its issuance-path accessibility pass (one-time token
  announcement, double-issue guard) is a residual to run when API access opens
  under #190.
- #191 and #159 are closed after local, CI, live and browser verification.
- #201 remains in review until a Finish flow is run against a running fleet; do
  not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears; the
  audits run on every push and are green on every SHA in this session.
- #127, #133 and #140 are deployed and `status:review`; they close after the
  owner eyeballs `/streaming`, `/quickstart`, `/errors` and `/limits`.
- #142 and #148 are deployed at play `e9615e2` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `37e0944`, docs `0ac42ce`, play
  `e9615e2`, control `17622ad` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `0ac42ce` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
- #143 and #158 are deployed at docs `0ac42ce` and control `17622ad` and
  `status:review`; #158 wants a read of `/endpoints`, and #143's dashboard half
  the same keyboard pass in production once storage is live (#107).
