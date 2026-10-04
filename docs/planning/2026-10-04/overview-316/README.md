# #316 — the dashboard overview around the free playground and recordings (session 33)

speechrelay-control `f3dee2d` (CI green, deployed). Before: control `c831872`.

## Composition

| | before | after |
| --- | --- | --- |
| lead | h1 Dashboard; one "Next:" sentence (playground link, API waitlist) | h1 Dashboard; "Your free playground and the recordings it keeps." |
| first section | organization and project switchers | **Playground**: the allowance sentence, "Counted when this page loaded.", **Open the playground** (the view's one primary action) |
| second | API keys (closed notice, empty inventory) | **Recordings**: what the history setting does to new sessions, Open recordings, Change history in Settings |
| last | — | **API**: a lead, the switchers, the keys line with View usage and quota, KeysPanel (closed notice and waitlist, or issuance when open) |

At 64rem and wider, Playground and Recordings sit side by side; below that
they stack. Primary action: Open the playground while API access is closed;
once it is open, key issuance keeps its own primary and the playground link is
a secondary control. A spent allowance, an unlinked account or a deployment
without a playground offers no Start; an unreadable allowance still does,
because the playground reads it again before Start.

## Data

- The allowance comes from `lib/playground-allowance.ts`, factored out of
  `/api/playground/account` and now used by both: `ledgerTotals` (no row lock,
  no write), the lifetime figure from config, the unlimited list. Statuses:
  remaining, unlimited, unknown (read failed; never shown as a number),
  unlinked, unavailable. A failed account lookup on the page is unknown, not a
  failed page.
- The history sentence comes from `getPlaygroundRetention` (null when the read
  fails) and `contentStorageIsLive`. No history sync, no second form, no
  token, grant or attempt.
- Organization/project/keys reads and the scope query links are unchanged;
  the provisioning recovery (`AccountNotReady`) runs first, as before.
- Security pass (control's `security-reviewer` checklist, as a distinct pass):
  every new read is keyed on the cookie-authenticated user, takes no id from
  the request and logs only `classifyFailure`; the account route's origin
  check, CORS and `no-store` are unchanged. No findings.

## Rendered (fixtures, `overview.cjs`, `before.json`/`after.json`)

Six states at 375/768/1440: first visit (60 of 60 minutes), returning (21 min
10 s left), history Off, exhausted, unknown allowance and history, API open
with a key. Screenshots `screenshots/before/` and `screenshots/after/`. No
horizontal scroll anywhere. Filled controls: before, only the selected
organization and project chips (and Issue key/Revoke when the API is open);
after, Open the playground plus those chips, none in the exhausted state, and
in the API-open state Issue key/Revoke without the playground action.

Keyboard (Tab, returning state): nav → Open the playground → Open recordings
→ Change history in Settings → organization → project → View usage and quota
→ Join the API waitlist → footer, every stop with the focus ring, the same at
375/768/1440.

## Live on production (`live.cjs`, `live.json`, `screenshots/live/`)

Read-only, after `f3dee2d` deployed, at 375/768/1440:

- exempt test user: "This account's playground time is not limited."; the
  account route reports `remaining_seconds: null` for the same user.
- limited test user: "You have 35 minutes of free playground time left, of
  60 minutes."; the account route reports 2100 s for the same user.
- Both: headings Dashboard, Playground, Recordings, API; "kept for 30 days";
  Open the playground → `https://play.speechrelay.online`; no console errors;
  no horizontal scroll.

## Gaps

- History Off, unknown and exhausted were seen only in fixtures; the test
  users have history on and allowance left.
- An account with API access open exists only as a fixture.
