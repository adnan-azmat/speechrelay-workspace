# #269: history past its per-request page cap (session 24)

**Bound (fixture, before the fix).** History lists at most `MAX_SCAN_PAGES`
(9) keys per view; an account has three keys per playground grant in the last
90 days plus three per project. On PGlite with the in-memory store, a view
after the 60 s cooldown was `complete` up to 9 keys (three grants) and
`partial` for good from 12 (four grants): 12, 18, 30 and 90 keys each gave
`partial` on four views in a row. An ordinary account (five grants a day)
reaches that after its fourth session, or its third with a project.

**Cause.** The tenth claimed key had its traversal begun, which clears
`completed_at`, and then stopped on the page cap, so a key finished a minute
earlier read as unfinished. Control `30e6675` leaves such a key alone, like a
key in its cooldown; keys that may have gained content are still listed
first. The same measurement then gave `complete` after the cooldown for every
size. `tests/history-budget.test.ts`: twelve keys stay complete, and with
thirty grants a new session under the newest grant is found on the first
view; both fail on the old code.

**Live, exempt test account (hundreds of grants), production after the
deploy** (`views.log`, `after-cooldown.log`): 48 views `partial` (`budget`)
while the keys the old code had left unfinished were listed, nine per view,
then `complete` on the 49th; then `complete` on four views 70 s apart, each
after the cooldown. The catch-up happens once per account.
