# Remaining UI/UX queue — 2026-09-23

Read against the current open issues and latest comments. Many visual changes are
already implemented; an open review ticket does not mean the interface still has
its original defect. This list is informational, not a new execution order.

| Area | Remaining work | Issues / gate |
| --- | --- | --- |
| Session history | Bounded synchronization (#215) and compact rows (#224) are implemented; validate loading, empty, stale/error states, transcript review and session details against stored sessions | #215/#224 review pending CI; #108/#172 review, storage #107 held |
| History navigation | Finish signed-in keyboard verification of the session rows and long transcripts | #143/#108, storage held |
| End of a playground session | Validate Finish, late words, bounded timeout and usable final output with a running fleet | #201, implemented; next authorized fleet window |
| Next steps after a session | Validate the playground-to-dashboard handoff; add session-history navigation when storage is released | #189, control half verified; playground/live and storage gates |
| Longer conversations | Review the trimmed transcript notice and responsiveness in a real long session | #142, implementation tested; live evidence remains |
| Free allowance | Distinguish exhausted allowance before Start; current remainingLabel(0) still says less than a minute | #226 ready (residual of #197) |
| Protecting unsaved text | Browser verification of the actual leave-page prompt; coordinate removal of temporary not-saved copy when storage ships | #187, guard/export behavior already tested |
| API key inventory | Signed-in review of row-local actions, long labels, confirmation and keyboard focus | #173, layout implemented; account/access gates |
| Browser appearance/accessibility | Physical-device browser chrome/theme-color, forced colours and remaining browser checks | #193, theme/print code implemented; docs printable-code residual already complete |
| Shared UI polish | Close remaining routine review of typography, spacing, states, loading/error pages, mobile menu and footer against current screenshots | #113/#114/#167/#179/#185/#192; implemented, not new designs |
| Capture and session feedback | Complete remaining live review of microphone meter/errors, connection stages and session strip | #164/#174/#188; implemented and fixture-tested |
| Status scaffold | Complete routine review of explicit unmonitored/no-source states | #182; implementation done, deployment deferred under #36 |

The next working session still prioritizes #221 diagnostic safety and #215 history
synchronization. No fleet start, storage activation, legal publication, account
access or deployment of the status scaffold is authorized by this list.
