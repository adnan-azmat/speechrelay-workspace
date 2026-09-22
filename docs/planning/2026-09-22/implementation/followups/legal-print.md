# Preserve legal document titles and effective dates when printing

Outcome: printing Privacy, Terms or DPA preserves the document identity and date while omitting only site navigation.

Evidence: www HEAD `1ca0fa9`, inspected 2026-09-22; `src/design/base.css` print rule hides every `header` and `footer`. `src/components/legal-document.tsx` renders its h1/effective date in an article header. The inspected public print-media screenshot `docs/planning/2026-09-22/implementation/screenshots/public-www-print.png` starts at Contents, with the title/date absent. Reproduce with Chromium print emulation on `/privacy`. This is a verified #193 regression identified by #211, not a request to change legal wording. Public deployment SHA correlation and physical print pagination remain unverified.

Scope: cross-repository shared design, owner www; expected paths `src/design/base.css`, shared site chrome if an explicit root marker is required, and focused supplier print-contract tests. Consumers docs/play/control/status only byte-for-byte repinning. No legal text, dates, policy or storage activation changes, no serving work.

Specification: narrow print hiding to the top-level site banner/footer, using existing chrome structure or an explicit shared chrome marker. Never hide article-scoped semantic headers/footers. Keep body/main print styling, link URL suffixes and current paper/ink identity. Inspect actual root layouts before choosing selectors; use the same shared marker in all consumers if structure varies. This is a bounded selector decision, not a new visual system.

Acceptance: Privacy, Terms and DPA each print their existing h1 and effective date exactly once; body/Contents remain; site menu/access links and footer navigation are absent. Docs title/code/tables remain readable. Normal screen header/footer are unchanged. A regression assertion fails under the old broad selector. No text changes in legal content files.

Verification from www: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm check-bundle`. Capture and inspect normal and print-media Privacy/Terms/DPA at 375/768/1440, plus docs print after repinning; include a Chromium PDF/print-preview check for title/date and page overflow. Normal keyboard menu and footer checks must pass. Print media is not physical-phone or native assistive-technology evidence; those #193 gates remain separate.

Design guidance: workspace `.agents/skills/speechrelay-ui/SKILL.md`, responsive adaptation and screenshot critique; canonical `src/design/DESIGN_PRINCIPLES.md`. No layout or copy changes beyond restoring the omitted title/date in print; no new controls/states.

Dependencies/order: coordinate with #214 shared illustration work. Complete both producer changes consecutively, then commit producer and repin all four consumers once using `node scripts/vendor-pin.mjs update --supplier ../speechrelay-www`, followed by pin checks and each consumer's full commands. Do not make up a pin for an uncommitted producer. No commits/pushes are authorized in the current session; this is a future task. A code-only print correction does not authorize legal publication or lift #107.

Complexity small; bounded implementation model suitable, main reviewer required. Completion evidence: producer and consumer SHAs/pins, exact checks, inspected screenshot/PDF paths, unchanged legal-content diff, local/deployed distinction and link back to #193/#211. Keep #193 open for its other unmet criteria.
