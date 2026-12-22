# #327, #328, #329: the control dashboard's words and lists

Session 42 (2026-10-06). speechrelay-control `9292f3c` (#328), `521e1bf`
(#329) and `7a53eb0` (#327), pushed together; CI green with every step on
`7a53eb0`, and the Vercel production deployment for it reports success.

- `local/`: a local control build (`next start`) over a seeded real
  Postgres (`seed-pg.mjs`: Default and Playground projects, 40 ended and one
  active playground grant, two recordings) and `review.mjs`. **Fixture
  evidence**: rendering, wording and keyboard. Its first run showed the
  Usage fold missing (10,259 px at 375 px): `listUsageKeys` never set the
  playground flag, though the component test that passes the flag directly
  was green. Fixed before commit; `tests/dashboard-data.test.ts` now pins
  the flag through the real query.
- `live/`: production after the push, as the exempt and limited test-login
  users and signed out (`check.mjs`, `check.log`, `check.json`, page text
  and screenshots). **Live evidence.** Read-only: nothing saved or deleted.
- `copy-table.md`: every string #329 changed, before and after.

## Live results (`live/check.log`)

| check | exempt | limited |
| --- | --- | --- |
| Overview project switcher | Default only | Default only |
| Settings rows | Playground recordings; API project: Default | the same |
| Settings "Organizations and projects" | Personal: Default | the same |
| Usage page height at 375 px | 1,149 px (13,745 px before, #327) | 1,149 px |
| Usage fold | "85 ended playground sessions"; ring on focus, Enter opens, Space closes | "14 ended playground sessions"; the same |
| scope names in `main` (`speakers_`, `surface_`, `store_content`, `mode_mt`, `asr`) | none on any page | none |
| "history" or "retention" in `main` | none on any page | none |
| horizontal overflow, 375/768/1440 | 0 on every page | 0 |
| console errors | none | none |

Signed out, the sign-in page reads "…your dashboard, where you find your
recordings and settings." Every screenshot in `live/` was inspected.

## Not changed

What is counted and available on Usage (#305), every API route and code
name ("session"), legal pages and play's consent paragraph. `durationLabel`
has no hours, so the exempt user's total reads "1073 minutes 21 seconds";
an ordinary account's lifetime is 60 minutes.
