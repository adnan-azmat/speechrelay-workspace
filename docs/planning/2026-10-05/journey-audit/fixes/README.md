# #324, #325, #326 seen live

speechrelay-control `01ba42d`, `b2c166a`, `ec93794`, pushed together. The
Vercel production deployment for `ec93794` succeeded, and CI ran every step
green. Checked by `verify.mjs` as the exempt test-login user on
`app.speechrelay.online` (`verify.log`). Read-only: the delete question was
opened and dismissed with Escape.

| issue | seen live |
| --- | --- |
| #324 | Asia/Singapore reader: "As of Oct 5, 2026, 9:26:10 PM GMT+8 (Asia/Singapore)." UTC reader: "As of Oct 5, 2026, 1:26:15 PM UTC." (was "1:04 PM UTC (UTC)" for both) |
| #325 | Recordings: 24 × "Delete recording", 0 × "Delete session". The question reads "Delete this recording's audio and transcript? This cannot be undone." on the list and on the page. Enter opens it with focus on "Delete permanently"; Escape returns focus to "Delete recording" |
| #326 | "Choose Delete account, then type DELETE to confirm." |

Screens: `324-usage-*`, `325-list-question-*`, `325-page-question-*` and
`326-settings-*`, each at 375/768/1440 and inspected. Local checks before the
push: format, lint, typecheck, 605 tests, build. #324's new test was run
against the old source and fails there. The #325 and #326 tests pin the
changed strings directly.

The deletion outcomes ("Recording deleted.", the refused and unconfirmed
sentences, the expired sign-in) changed in source only. No test pins
them, and no recording was deleted to show them.
