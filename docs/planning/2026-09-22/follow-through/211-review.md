# Bounded acceptance follow-through (#211)

2026-09-22. Public Chromium, 375/768/1440, reduced motion. Reproduce from the
workspace with `node docs/planning/2026-09-22/follow-through/browser-211.cjs`.
All 33 route/state rows passed; results and screenshots are adjacent. GET/HEAD
only; the per-width cumulative blocked list records playground attempt POSTs.
No sign-in, form submission, microphone, inference or storage was exercised.
Control resolves to sign-in, not an authenticated dashboard. Clipboard success
uses a browser fixture; native clipboard permissions are not claimed.

Deployment JSON files identify successful Production revisions matching the
prior publication receipt: docs 21541a2, www d56efda, play 419f0cc, control bc3d92f.
These are GitHub deployment-to-SHA records, not a SHA response header. The current
control discovery-only commit does not change the captured application source.
Historical unit/mutation/clean-receipt evidence remains in the prior
[acceptance packet](../implementation/acceptance-211.md) and
[publication receipt](../implementation/PUBLICATION.md); this sweep adds the
missing rendered checks and changes no product files.

| Issue | New evidence and verdict | Remaining gate |
| --- | --- | --- |
| #153 | Quickstart/Limits/Pricing at all widths; real waitlist anchors keyboard-activated to canonical www/waitlist, 200, 3px focus. Existing shared constant/general parser/origin mutation evidence preserved. Accept. | None for this scope. |
| #181 | Home topic map has ten non-home destinations; all focused, Streaming activated. Errors links keyboard-activate playground and dashboard/sign-in, both 200. Existing exact NAV_ITEMS parity test preserved. Accept. | No live dashboard claim. |
| #121 | Home/Quickstart/Streaming all widths; compact mobile disclosure, grouped desktop nav, exact current href; all eleven Streaming topic links traversed by Tab. Prior JS/no-JS evidence preserved. Accept. | None for this scope. |
| #122 | All target routes captured; Message fields Enter updates fragment, scrolls and focuses h2 with visible ring. Overview next-only, Quickstart prev/next, retention prev-only. Code contained, keyboard copy matches exact bytes with stub, unavailable clipboard reports selection fallback; prior selection proof retained. Accept. | No native clipboard or API integration claim. |
| #179 | Settled signed-out play/menu now includes Sign in. Four public sites at all widths; mobile menu links focused, Escape closes and returns focus. Supplier current-site/current-page distinction on Pricing is intentional. Routine public subset passes. | Signed-in account slot and undeployed status-local acceptance remain. |
| #177 | Docs/play/public control sign-in footer Privacy/Terms links keyboard-activate published canonical pages, 200, visible 3px ring. No legal text edits. Routine public subset passes. | Authenticated dashboard and literal per-consumer exact-policy assertion remain; supplier pin tests are not silently substituted. |
| #167 | Existing four-origin 404 and source evidence remains valid; this pass adds settled chrome only. Partial. | Forced error/retry, full interaction matrix and authorized throttled dashboard geometry remain unverified. |
| #193 | Prior theme/forced-colour observations preserved. Partial. | Legal print defect #219; physical-phone address-bar and other original print/browser gates remain. |
| #180/#151 | Already closed with explicit prior evidence. No duplicate work or criterion change. | Original #151 raw target remains recorded as unmet under revised acceptance. |

Visual critique: the mobile topic disclosure leaves the article visible without
clipping links; wider navigation exposes groups. Serif headings and larger
section gaps distinguish structure, code scrolls within its border, and the
fragment ring is visible. Signed-out menus show access separately from product
links. No new implementation defect was identified in the scoped captures.
Main personally inspected representative docs and all three play-menu widths;
the separate read-only reviewer inspected the complete named screenshot set.
Its exact inventory and verdict are recorded in 211-independent-review.md.

#211 acceptance: durable per-issue pass/partial/residual evidence is complete for
this bounded sweep; mixed gates are retained; script/results/artifacts and prior
source/check receipts make the sample reproducible; queue updates name exact
next actions. This closes the review-sweep deliverable, not every sampled issue.
Workspace tests passed 32/32; final workspace doctor follows handoff update.
