# History and delete recovery: #291 and #292 (session 30)

Local component fixture, not live evidence. `fixture.cjs` bundles the real
`HistoryPanel` and `DeleteSession` from `speechrelay-control` with a scripted
`fetch`; no account, database or storage is involved. `browser.cjs` drives it
with Playwright's fake clock and the keyboard only, at 375, 768 and 1440 px,
and writes `screenshots/` and `results.json`.

```bash
node fixture.cjs <scratch>/fixture
(cd <scratch>/fixture && python3 -m http.server 3241 --bind 127.0.0.1) &
node browser.cjs http://127.0.0.1:3241
```

| screenshot | state | reading (all three widths) |
| --- | --- | --- |
| `1-loading` | first load, response never arrives | "Loading session history…" |
| `2-load-failed` | 20 s later | alert "Unable to load session history."; Tab reaches "Check again" with a 3 px ring; Enter shows "Checking…" and keeps focus |
| `3-deleting` | Delete permanently pressed, DELETE never answers | focus on "Deleting…" |
| `4-delete-unconfirmed` | 20 s later | alert "Could not confirm the deletion…"; focus back on "Delete session"; one DELETE sent |
| `5-older-failed` | Load older sessions answers 503 | alert "Could not refresh…"; focus stays on the button; Enter retries the same cursor and the alert clears |
| `6-deleted-after-late-read` | a Check again read answers after a confirmed deletion | the deleted row stays gone (1 row); focus on the heading; "Session history checked." |

No console errors and no horizontal overflow (`scrollWidth` equals the
viewport) at any width. Before the #292 fix the same run showed 2 rows after
the late read, the deleted one restored. Before the `aria-disabled` change the
retry press in `5` reached nothing, because a disabled button drops focus.
