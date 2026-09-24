# Chrome feedback and docs review (2026-09-24)

Owner feedback on the shared header, the playground alignment and the footer,
plus a review of docs.speechrelay.online after #230.

- `serve.sh` serves the four local production builds on ports 4101 (www),
  4102 (docs), 4103 (play) and 4104 (control, `DATABASE_URL=postgresql://replace-me`).
- `shots.cjs <before|after>` takes full-page screenshots at 375, 768 and 1440px,
  records lock-up, heading and footer edges, walks the header with Tab, opens
  the 375px menu with Enter and closes it with Escape, and focuses the first
  footer link. Output: `shots/<label>/`, `logs/report-<label>.json`.
- `logs/` holds the build and check logs.

Fixture state only: play shows "Playground not configured" and control shows
"no sign-in provider", because no live configuration is present. This is layout
and keyboard evidence, not a live integration check.

Result: every page has no horizontal overflow at any width; the header order is
skip link, lock-up, Pricing, Playground, Docs, account; Escape closes the menu
and returns focus to the Menu button; focus shows a 3px solid outline. On play
the header, card and footer now share the 340-1100px edges at 1440px.
