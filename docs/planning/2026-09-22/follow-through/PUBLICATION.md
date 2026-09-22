# Follow-through publication and verification

2026-09-22. Reviewed source changes were committed and pushed under standing
main-branch publication permission. No migration, storage/API activation, cloud
resource, worker start, legal wording change or real account/deletion test.

| Repository | Pushed main HEAD |
| --- | --- |
| speechrelay-www | `02d05f65ea6bd5e7fb7df82b57a2274c0f88f539` |
| speechrelay-docs | `96273ef72e822aa18ad95ce8a239e3ece069c487` |
| speechrelay-play | `cdbad970d64aa4087c6faacef8e9188359332b74` |
| speechrelay-control | `a011dd757240e13a75d3278e042fcbd166c7b1cf` |
| speechrelay-status | `4071aade844f69dcad24c7ae59daf3c5f3d79281` |

Control additionally pushed `a873d51bc3abe38757963b4b51d1ba76ac666249`
for recovery design before its shared pin. Core remains `a3b2925` unchanged.
The workspace record commit carries this file and the rewritten handoff; its
hash is discoverable from `git log -- docs/HANDOFF.md` rather than self-embedded.

## Outcomes and issue state

- #211 acceptance packet complete; #153/#181/#121/#122 and #211 closed after
  bounded public/browser evidence. Mixed residuals remain in #179/#177/#167/#193.
- #214 conversation illustration accepted and closed. One committed producer,
  all four consumers updated once and byte-checked against that commit.
- #219 legal-title/date fix verified and published. Status review retained:
  existing docs narrow printable-code clipping and collapsed helper prevent
  claiming its broader code-readability criterion. Exact gap is on #219/#193.
- #213 remains partial/review; #217/#218 remain blocked engineering follow-ups.
  Actual-handler COMMIT evidence and compatible tombstone design strengthen
  discovery, but do not approve a repair or resolve actual adapter/handler races.

## Local verification

All five sites passed format, lint, typecheck, full tests and production build.
All available bundle gates and text hygiene passed. Individual commands, exit
codes and elapsed times are in `speechrelay-*-checks.json` and corresponding logs.
Fast suites: www 227/25 files; docs 187/25; play 264/23; control 404/48;
status 91/10, with no skipped tests. Play standard Chromium suite: 53/53 in
15.0s (`play-e2e-standard.log`). These are fake account/socket journeys, not
worker or live account connectivity. The custom-port run failed three fixed-
origin/clipboard checks; the unchanged suite passed on its configured port 3100.

Clean-SHA evidence is in `www-receipt.log`, `docs-receipt.log`,
`play-receipt.log`, `control-final-receipt.log`, and `status-receipt.log`.
The earlier `control-receipt.log` verifies a873d51 before repinning. Local builds
use the documented webpack/WASM fallback; GitHub CI is separate native-path
proof. Control used only the documented placeholder DATABASE_URL. Play first-load
is 184.7 kB gzip against 200 kB; www routes and docs routes pass their 180 kB
budgets. Control has no prerendered dashboard route measurement.

The 16-case actual-handler recovery harness passed, including rejected COMMIT
and lost acknowledgement. Python exercised the actual vendored worker parser
with a full inert tombstone. Six ordering cases test a protocol model, not an
adapter. A disposable two-client PostgreSQL experiment proves row-lock primitive
behavior, not actual handler concurrency. See `213-review.md` for remaining
adapter, inventory, race, secret-surface and cleanup/accounting requirements.

## Rendered and public evidence

Independent reviewers inspected all 36 bounded-sweep screenshots, all 27 producer
screen/print captures and all 15 consumer state/print captures. Independent review also inspected all 15 public captures; main inspected
representative local/public captures and all three legal PDF first pages. Legal PDFs contain
title/date once and no out-of-page words; legal rendered body text matches the
pre-change published pages. Screen menu/footer keyboard checks pass. Docs print
code clipping/collapsed disclosure remains explicitly unaccepted.

Fresh public GET/HEAD browser checks in `public-final-results.json` verify
three marketing/two playground speakers, six turns, explicit overlap and no page overflow at
375/768/1440, and legal title/date/chrome behavior at all widths. Playground POSTs
were blocked. No sign-in, form submission, inference, physical device or native
assistive-technology proof is implied. Screenshots start `public-`.

`publication-probe.json` records local/remote SHA equality, GitHub workflow
results and successful Production deployment records for www/docs/play/control.
Those records correlate deployments with commits; the browser responses do not
expose a served-SHA header. Status is not deployed.

## Handoff

Next tasks: finish #213 recovery discovery and #219 docs print acceptance;
#215 bounded history continuation is the verified ready alternate. No owner input
needed for the next session. Original storage, legal, live-account, worker and
physical-device gates remain. Final workspace tests: 32 passed in 1.58s;
GitHub-probing doctor result is retained in `workspace-doctor-final.log`.


Final GitHub-probing workspace doctor: **OVERALL: ok**. All six product checkouts
are clean, on main, synchronized with origin, with valid receipts and green CI.
The handoff validates and next tasks #213/#219 remain open. All recorded site
workflow runs succeeded at the exact pushed SHAs, and all four deployed-site
Production records succeeded. The queue is synchronized.
