# Cron digest and spent-allowance receipt — 2026-09-23

| Repository | Commit | Issue | Local receipt | Deploy |
| --- | --- | --- | --- | --- |
| speechrelay-control | `92e801a` | #225 | format, lint, typecheck, 473 tests, build | Vercel success; health 200 level 16/16; cron 401 without and with a wrong header |
| speechrelay-play | `ff63272` | #226 | format, lint, typecheck, 265 tests, build | Vercel success |
| dicon_serve | `1950ced` | decision record | core doctor pass | none |

- #225: SHA-256 digests compared with `timingSafeEqual`. Reverting to a raw
  compare fails the new wrong-length test with a RangeError. Security review:
  no blocking findings.
- #226: `browser.cjs` here drives a local production build with a routed
  account answer: used-up (0 s) and near-empty (59 s) states at 375/768/1440,
  Tab order, focus outlines, no horizontal scroll, no page errors. The
  screenshots were inspected. This is fixture evidence, not a live-account
  check.
- GitHub Actions refused every job for billing (control and play). The owner
  decided that review issues may close on local receipts while it is blocked.
  #215, #216, #224, #225 and #226 were closed on that basis.
