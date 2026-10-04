# #305: usage no longer presents ended grants' quota as allowance (session 31)

Renders the real `UsageTable` (control, working tree before `#305`'s commit)
with synthetic keys, no auth or storage: `node render.cjs <dir>` builds the
fixture, `node capture.cjs <dir> shots <port>` serves it and records
`shots/<case>-<width>.png`, page overflow, the main text and a 12-press Tab
walk (`shots/results.json`). Adapted from
`../additional-evaluation/render-usage.cjs`.

Cases: `expired` (the audit's 300 s grant with 30 s consumed), `revoked` (that
plus a revoked unlimited key), `mixed` (two expired grants, one active grant,
and an API key in a second project).

| case | before (audit, `9651bf7`) | after |
| --- | --- | --- |
| expired | Total "270 seconds remaining" | "30 seconds consumed across all keys"; group "Available now: nothing; no key here is active"; row "30 of 300 seconds consumed; the rest can no longer be used" |
| revoked | Total "Unlimited" | no "Unlimited"; row "1 seconds consumed; had no limit" |
| mixed | (not captured) | Playground "250 seconds remaining on the active key"; Default "2350 seconds remaining on the active key"; Total shows consumption only, so a playground grant is never added to an API key |

Inspected 375/768/1440 px: no page overflow at any width; at 375 px the API
key's table scrolls inside its region, which takes focus (3 px outline);
every Tab stop shows a 3 px outline. Fixture evidence only: no production
account was viewed. Remaining gap: "1 seconds" (an old plural slip in the
shared `seconds` formatter) is unchanged. `screenshots/`, if present, is a
superseded first capture; `shots/` is the evidence.
