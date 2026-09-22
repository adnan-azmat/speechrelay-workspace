# Compact demo follow-up — #222

Owner direction: replace the long, explanatory conversation with a simple
self-explanatory example. It now contains a short question and two simultaneous
answers. Named waveforms precede streamed words, with one icon control. The
marketing demo has three speakers; playground has two. No dependencies, remote
assets, audio, inference, account changes or legal wording changes.

## Evidence

`SPEC.md` and `REVIEW.md` record scope and distinct review. `browser.json` records
375/768/1440 paper/ink checks: simultaneous words, pause freeze, resume/completion,
replay focus, reduced-motion switching, no-JS and print. Screenshots inspected.
Mobile figure height is 316.1875px; larger views 345.6875px. Geometry stays fixed.

Marketing unit tests: 227 pass. Playground: 264 unit tests and 53 Chromium
journeys pass. Configured idle/completed/signed-out fixture screenshots inspected
at all three widths; no live microphone/account/worker behavior is implied.
Homepage first-load gzip: 174.3 kB (180 kB budget); playground: 186 kB (200 kB).
Both budgets remain unchanged. Docs: 187 tests; status: 91 tests. Core governance
receipt passes. All six product repositories have passing final clean-HEAD receipts.
Exact-revision GitHub publication correlation is in sibling log/JSON files.

## Revisions and publication

| Repository | Pushed revision |
| --- | --- |
| dicon_serve | `c3ab78b` |
| speechrelay-www | `7d49a20` |
| speechrelay-play | `4522e17` |
| speechrelay-docs | `5863987` |
| speechrelay-control | `569ff07` |
| speechrelay-status | `88975d0` (undeployed) |
| workspace | this record's commit |

All consumers pin committed supplier `7d49a20`; supplier comparison passes.
Control's unchanged backend tests passed 404/404. CI is green on every final
product revision; successful Production records match the four deployed sites.
Public controls/completion checks pass at all three widths. Status stays undeployed.
Workspace tests passed 32/32; the final GitHub-probing doctor result is recorded
in `workspace-final.log`: OVERALL ok, all product checkouts clean/synchronized,
CI green and both next issues open. Changed-file hygiene passes against each
product commit’s parent.

Next session still takes #221 diagnostic safety, then #215 history synchronization.
No owner input needed for the next session. Existing live/legal/storage gates remain.
