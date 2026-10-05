# #293: a bounded waitlist submission

Local production build of speechrelay-www (`pnpm build`, `next start` on
127.0.0.1:3241). Playwright intercepts the waitlist POST to the app origin;
nothing reached production and no signup was made. Every other off-origin
request was aborted. Fixture evidence only.

- Change: `src/lib/waitlist.ts` bounds a submission at
  `WAITLIST_DEADLINE_MS` (15 s) for the request and the error body together.
  It aborts the request and also races it, so a transport that ignores the
  signal cannot hold the form. A request that times out returns `unknown`,
  shown in the info tone as a `status`: "No answer came back, so your
  details may or may not be recorded. Submitting again is safe…". It is never
  shown as a failed signup. Resubmitting is safe because control upserts on
  the email primary key. A refusal whose body never arrives is `failed`.
  `waitlist-form.tsx` allows one submission in flight at a time (a ref set
  synchronously), aborts on unmount, and uses `aria-disabled` rather than
  `disabled` while sending, so keyboard focus stays on the button.
- Tests (`tests/waitlist.test.tsx`, 14): a request that never answers settles
  as `unknown` at the deadline and is aborted, a stalled error body settles as
  `failed`, a caller abort stops at once, and the unknown wording never
  says "failed". Removing the race on the request, and separately on the body,
  each failed its test.
- `capture.cjs` -> `screenshots/waitlist.json` and the
  `{pending,unknown,success-after-retry,invalid}-{375,768,1440}.png` screenshots.
  At each width the fields were filled and submitted by keyboard. Two Enters
  and one pointer press while pending sent **one** POST. The stalled answer
  settled 14.8–14.9 s after the screenshot taken at 0.3 s. Focus stayed on the
  button with a solid outline, and all three values were kept. Resubmitting
  with Enter, now answered 200, showed the success `status`. An invalid
  address showed the `alert` and `aria-invalid` on the email field. No page
  error and no horizontal scroll. Inspected by eye at all three widths.
- Note: Playwright treats `aria-disabled="true"` as not actionable and waits.
  An unforced scripted click therefore landed after the form came back and
  sent a legitimate second POST. The pointer press is forced for that reason.
- www checks: format, lint, typecheck, 254 tests, build, check-bundle
  (`/waitlist` 175 kB of 180 kB).
