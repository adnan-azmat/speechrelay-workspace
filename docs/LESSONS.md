# Lessons

Cross-repository traps and lane lessons that are still true. Repository-specific
traps live in that repository's `AGENTS.md`. Keep this under 300 lines: delete a
lesson when it stops applying, and merge lessons that say the same thing.

## Traps

**Measure each acceptance criterion; a green build does not.**
2026-09-23 (#185): "footer stays at the bottom of a short page" sat in review with every check green; measuring `footer.getBoundingClientRect().bottom` on a 404 showed it 300 px up on every site. 2026-10-20 (#338, Modal): an idle timeout or returned stop request did not prove a new worker; poll for removal and verify an instance ID generated after restore. Keep the worker warm between readiness and admission, and separate startup from engine timing. A timed-out HTTP probe may still initialize a worker: remove it before measuring a fresh WebSocket connection. Define the same Modal dependency graph locally and remotely, even when secret values come from different places.
2026-09-27 (#252): a commit message quoted "13 blocks" from an earlier tuning run; the shipped thresholds give 8. Take figures for a message or an issue from the final run, not the tuning notes. 2026-10-05 (#310): a commit message gave "99-175px at every width" before the table was computed; the measured range was 50–126. Compute the figure from the saved run first. 2026-09-30 (#271): stored speech spans passed every offline test, and a live clip built with known word onsets (forced alignments, `docs/planning/2026-09-30/turns-271/`) showed 12 of 14 turns 2–19 s early, because HEAT4 publishes held-back words with the speaker's next turn (#274). Measure a timing claim against ground truth you built, not against the engine's own numbers. 2026-09-30 (#277): the runbook's "`/ready` stays 200 through the other worker" was true at the worker, and the public path hung up to 36 s on every other request while one worker restarted (#278), because the load balancer's probe turns a dead port into unanswered connections. Measure a failover claim from the user's side (the public URL, timed), not only at the component.

**PGlite takes its clock from JavaScript's `Date`, so `vi.useFakeTimers` freezes `clock_timestamp()` too.** 2026-09-25 (#243): every `last_served_at` in a test was identical, ties fell to key-name order, and a regression test passed against the old code. Step the faked clock between simulated requests, then run the test against the old code and see it fail.

**Local test-harness traps (2026-09-23).** Playwright role locators skip hidden elements, so read a collapsed-menu element with a CSS locator. `pkill -f <text>` can kill your own shell (again 2026-09-30, stopping a poller; 2026-10-05, stopping the fleet timer; 2026-10-06 twice, stopping `next start` and `pgrep -f seed-pg.mjs | xargs kill`); kill the PID `ss -ltnp` or `pgrep` reports. On the loaded login node a timeout is not a failure: a 5 s vitest timeout (load 63), `Timeout calling "fetch"` in a file with zero failing tests, www `pnpm lint` over 120 s, the core doctor's 10 s cap recording `unknown`. Check `uptime`, rerun alone with a longer budget, let CI judge. Playwright's `context.newPage()` ignores a viewport argument (use `page.setViewportSize`), and piping a build into `head` kills it mid-build. 2026-09-27: `pytest … | tail -1 && git push` pushed a commit with a failing test, because the pipeline's status is `tail`'s; write the output to a file and test the command's own exit code. It happened again 2026-09-30 with `ruff check . | tail -1` (core `3cbd523`, fixed in `dbfe581`). Session 26 (2026-09-30) had two more silent non-checks: the hygiene script run with the system `python3` died on a missing `ruff` after the push, and a pytest path glob that matched no file printed "no tests ran" with exit 5 inside a longer line. Read the check's own last line before trusting it, and run repository checks with the core interpreter on `PATH`. 2026-10-04 (#299): `pnpm lint 2>&1 | tail -1 && pnpm format:check …` ran on past a failing lint; only the lone `ELIFECYCLE` line showed it. A Slurm job queued behind a dependency records the tree when it starts, not when it was submitted: an edit made while it waited made three shards uncitable (15862–15864). Keep the checkout untouched until every job has started, or commit first. 2026-10-04: an audio fixture must answer Range requests with correct 206/Content-Range headers. A whole-file 200-only stub made cold timestamp playback start at zero; the range-correct fixture played at the approved target. Do not file a media-seek bug before matching the production transport semantics. 2026-10-04 (#296): falsifying a front-end fix by restoring the old source must restore the tests that use the new API too, because `next build` typechecks the whole project and the e2e web server then fails to start ("Failed to type check"), which is not a test failure. A standalone Playwright evidence script hung in `browser.close()` after downloads; write the results, then `process.exit`. 2026-10-05 (#293): Playwright treats `aria-disabled="true"` as not actionable, so a scripted click on a pending button waits until it comes back and then submits again (it looked like a broken single-flight guard). Use `click({ force: true })` to press during the wait, and log each intercepted request's method and time before blaming the code.

**A recorded claim is a hypothesis until checked against the code — including the handoff.**
2026-09-07: the prompt called #78 "Not started" after `ae431c0` landed, and #99 said "nothing exists" over 29 passing tests.
2026-09-15: #102's "worker writes `type`, control reads `event`" was half right; #96 misnamed a build cause.
2026-09-17: "the sandbox blocks identity creation" was false; `az account show` worked. Check before acting.
2026-09-22: #155's handoff planned a form over the existing columns with no schema change, while the owner's comment on the issue three days earlier required a name and an organization and said the schema change was needed. Read the issue's comments, not only its body, before fixing the shape of a task.
2026-09-22: #151's "18.2 kB route chunk" target predated features that tripled the chunk to 38.4 kB; re-measure a numeric baseline before treating its target as the goal. 2026-10-06 (#331): the plan said "drop the remap" of Noor's label, but the same variant also chose a two-voice recording; dropping only the label would have shown Noor over Mara's voice. Read everything a switch selects (labels, data, assets) before removing one branch of it.

**A cross-origin 429 cannot carry `Retry-After` by default.**
2026-09-22 (#155): `Retry-After` is not a CORS-safelisted response header, so a browser `fetch` reads it as absent unless the response also sets `Access-Control-Expose-Headers`. The waitlist form would have shown a vague "try again later" while the endpoint sent an exact wait. Test the pair — the route sets the header, the client reads it — because a route test alone and a mocked response without the expose header both pass while the live page degrades.

**Chromium's accessibility tree does not carry `aria-current`.**
2026-09-22 (#135): Playwright's `ariaSnapshot()` and the full AX tree over CDP print a nav's links with no `aria-current`/`current` property, on both an index and a sub-page. Verify the attribute in the served HTML and say the tree tooling does not carry it; do not record a tree dump as the announcement check or call an AT pass done when it was not run.

**Test a producer and its consumer together when they share a format.**
2026-09-15 `1685d10`: the reaper passed its own layout tests for weeks while deleting nothing the shipper uploaded.
#102: pin a stored format with a fixture written by the real producer, never a hand-written line.
2026-10-06 (#327): the Usage fold passed its component test, which handed the table `playground: true` itself, while `listUsageKeys` never set the flag: a scripted `str.replace` aimed at code Prettier had already reformatted matched nothing and raised nothing. Only the rendered page (10,259 px, no fold) showed it. Assert every scripted replacement matched, and test the flag through the real query.

**A negative assertion about an id nobody created is vacuous, and a status code does not say which branch produced it.**
2026-09-07: an ownership-fence test never seeded the other account; seeded for real it caught the mutation (9 prefixes, not 6).
#87 shipped a `store_content` test passing for the speaker reason. Pin other inputs out of the way and assert the refusal message.
2026-09-28 (#217): a no-secret check joined console calls with `String(value)`; the route logs an object, which prints `[object Object]`, so a mutation logging the error text passed. Serialize logged objects (JSON) before searching them, and inject an error that actually carries the secret.

**Write containment checks as an allowlist, never a denylist of guessed names.**
2026-09-07: #99's check forbade `content/models`, but model blobs start `models/`; it would have passed a rule aimed at them.

**A falsification must actually change the code and compile.**
A `sed` that does not match proves nothing (docs' multi-line `<SiteHeader>` needed a line-range edit); check the file changed.
A shell-quoting slip reported "no tests". Typecheck the mutation, then run (see `docs/DELEGATION.md`, *Reviewing*).
2026-09-17 (#134): a mutation inserted a duplicate `description` key above the real one; the later key won and the test "passed". Change the existing value instead.
2026-09-23 (#216): a deadline hook "on the first listing" fired on an empty tier that sorts first (`30d` before `90d`), so a mutation survived; aim a hook at the exact call and see the mutation fail.
2026-09-28 (#217): removing two of the key fence's guards left the outcome unchanged, because the schema's check constraint refused the write (logged `database_constraint`). Read the failure the mutated run logged before calling a test weak or the guard redundant.
2026-09-28 (#29): a concurrency test that held the first request at its COMMIT, and then after its last read, passed with both row locks removed, because an earlier `insert … on conflict do update` had already locked the ledger row. Hold between the reads that decide and the first write, and run the lock-free mutation to see the overdraw. 2026-10-05 (#321): undoing a mutation with a pattern `sed` also rewrote a second line that matched the restored text; restore from a saved copy or by line number, and read `git diff` before committing. 2026-09-29 (#268): play's replay of the pinned turn events passed with its turn-merge rule removed, because no pinned partial continued the same speaker; make the fixture exercise the rule the mutation deletes.

**A stub must behave like the real thing, or you will "fix" correct code — or pass broken code.**
2026-09-17: a mock `az` exited 1 on an empty `list --query`; real `az` exits 0. Stub runs are otherwise cheap, real verification.
2026-09-23 (#215): the ported #212 symptom test passed against the old code because the shared blob fake ignored `limit`; the real adapter stops at it. Run a regression port against the old code and see it fail.
2026-09-25 (#218): an SDK over a fake transport that answers without real I/O never lets a `setTimeout` deadline fire, so a loop over empty pages spun until the test worker died. Check the wall clock in the loop too; a real network hides this.
2026-09-26 (#218, #217): a fake that sent the literal partition key as Azure's continuation header let a check pass that refused the real, opaque marker, and the one live scan could not resume. The worker's in-memory Table fakes accepted `list_entities(query_filter=...)`, which the real SDK rejects. Drive the real SDK over a transport-level fake (control `tests/helpers/table-transport.ts`, core `tests/test_table_keystore_sdk.py`), with header and body shapes copied from the service's documentation.
2026-09-27 (#252): play's e2e and unit fakes sent partials without `audio_end_s`, which real partials always carry; once grouping read it, the missing field made every fake turn look simultaneous. Give a fake every field the protocol guarantees.

**Verifying a front-end fix on production is a push per attempt; batch attempts locally first.**
2026-09-28 (#267): eight control pushes in one session, four of them successive audio-player fixes each checked live, spent Actions minutes against the one-push-per-task rule, and Actions then blocked on billing. When only production can show the defect (signed URLs, CSP), trace it first (`live/audio-debug.mjs` found the real cause in one run), then push one fix.

**A CI conclusion does not say whether the gate ran.**
Green: `pnpm format:check` is the first step in every JS repo's CI; one byte of Markdown hides lint, typecheck, test and build. Read which steps ran.
Red: 2026-09-23 (#215) every job "failed" with zero steps because Actions refused to start them for account billing; only the check-run annotations say so, and `--log-failed` prints nothing. The doctor's `ci=` probe reports the conclusion only. A `cancelled` conclusion can just mean a duplicate run on the same SHA was superseded (control `8f1d0b1`, 2026-09-23); list the runs for that SHA.

**Credentials are not product availability.**
2026-09-19 (#191): control had content credentials while storage was still held by the `store_content` scope; the default-off `CONTENT_STORAGE_LIVE` keeps the dashboard from promising history just because an adapter is configured.

**An origin guard must be tested before authentication, not after it.**
2026-09-19 (#132): the control API now refuses missing, foreign and cross-site
state-changing requests before session or database work. Every state-changing
test fixture therefore needs an explicit Origin header; otherwise a fixture can
silently exercise the CSRF refusal instead of the route's authentication,
authorization or mutation behavior.
2026-09-23 (#125): the enforced CSP's `form-action 'self'` passed every check, yet it blocked sign-in and sign-out for users without JavaScript for two days. With JavaScript a server action is a fetch, but without it the form is a native POST whose `303` goes to github.com, and browsers apply `form-action` to that redirect. Test a CSP against the no-JS path: `curl` POST the form's hidden fields and read `Location`. Separately, `next.config.ts` loads as plain ESM, so importing a `src/` `.ts` module there passes vitest and typecheck but fails `pnpm build`.

**A static page may intentionally omit an action when its public configuration is absent.**
2026-09-18 (#175/#120): the playground's content-order test assumed `Start microphone` existed, but the CI build runs the honest unconfigured state without public origins. Guard ordering assertions on the control's presence, then run the configured fixture separately so both states stay covered.

**Formatters and generators fight pinned bytes.**
Contract JSON, `drizzle/meta` and the vendored keystore are excluded from Prettier deliberately.
Since #169 (2026-09-17), `pnpm-lock.yaml` is in `.prettierignore` in all five front ends and kept in pnpm's own style; never format it.
Formatting `speechrelay-www/src/design/` changes its hashes: `vendor-pin.mjs rehash` there, then `update` every consumer.

**pnpm re-resolution is not deterministic on a circular peer dependency.**
2026-09-17 (#169): each `pnpm install --fix-lockfile` switched the `eslint-plugin-import` snapshot key between a long and a short suffix. Compare parsed lockfiles, not bytes, before claiming no dependency changed.

**Prove a front-end CI gate on a throwaway branch of `speechrelay-status`.**
It has no Vercel project, so a branch push creates no preview deploy. 2026-09-17 (#137): restoring next 16.3.2 there failed the audit job; delete the branch after.

**Ask what a new gate does not prove, and write it down.** #88: removing the generation guard did not fail the reconnect test, because `reset()` disposes the socket first.

**Documented protocol capability is not available access.**
2026-09-16: docs said "two modes are offered"; the playground runs only `mt_asr`, two speakers, and the API is not open.
www and docs each pin the distinction in an availability test; keep it through copy edits.

**`eslint-plugin-react-hooks` 7 rejects a synchronous setState reached from an effect, even through a helper.**
All five front ends resolve 7.1.1 through `eslint-config-next`. Start loading state as the initial value and set state only after an `await`.

**Never pass a handler whose first parameter means something straight to `onClick`.**
#89 shipped `reset(preserveAttemptCount)` receiving React's event object; caught in review, not by a test.

**`react-hooks/refs` rejects reading a ref during render; put the answer in state from the handler.**
2026-09-22 (#176): `noSpeech = completed && !receivedWordsRef.current` failed lint
("Cannot access refs during render"). The handler may read the ref — the
completed event cannot see the render's transcript state, so the ref is how it
knows whether a word ever arrived — and the boolean it derives goes into
`useState` for the render. The ref itself is set inside the `setState` updater
that produces the new transcript.

**A test harness that flushes a fixed number of microtasks breaks when a handler gains an `await`.**
2026-09-17 (#129): adding a parallel account check made play's retry-budget tests fail for timing alone. Settle on a zero-delay timer, then run the new harness against the old code to prove it weakened nothing.

**`expect.arrayContaining` only asserts containment.**
Made exact in play, it immediately showed `session.state` had never been covered.

**A server-rendered "local" time is the server's time zone.**
2026-09-21 (#172): a server component that formats a timestamp with
`Intl.DateTimeFormat().resolvedOptions().timeZone` renders UTC in production,
not the reader's zone, and hydrating a client-formatted value over it warns.
Render the ISO string (or the `<time dateTime>` value) first, then let a small
client island replace it after mount; both sides then agree on the first paint. 2026-10-05 (#324): Usage's "As of" kept its own server-side formatter after every other time moved to `LocalTime`, so every reader saw the server's "UTC (UTC)". Grep for `resolvedOptions().timeZone` outside client components when touching dashboard times.

**To see a signed-in dashboard locally, run a real Postgres from npm, not PGlite's socket server.**
2026-09-18: `@electric-sql/pglite-socket` failed queries under `pg`'s pool even with one connection. `embedded-postgres` binaries in the scratchpad worked: `initdb`, then `pg_ctl` with `-c unix_socket_directories=''` (the scratchpad path exceeds the 107-byte socket limit), replay `drizzle/` SQL, insert a `sessions` row and set the `authjs.session-token` cookie in Playwright. Placeholder `AUTH_*` values only.

**A contrast ratio is only true against the surface it was measured on.**
2026-09-18 (#166): the approved identity sheet quoted its control border at "3.4:1". Measured against the palette's *inset* surface it is 2.80:1 — under the 3:1 non-text floor, the same defect #149 found in the old palette. Two values had to move before landing.
A palette with more than one surface needs the worst pair, not a representative one. Better still, make the table executable: `speechrelay-www/tests/contrast.test.ts` parses `tokens.css` and re-measures every pair in both modes, so a value edited without re-measuring fails the suite rather than the page.

**Landing a shared token change means auditing what the consumers hardcoded.**
2026-09-18 (#166): `speechrelay-play` carried eighteen hardcoded dark-navy values. Re-pinning alone would have shipped a warm-black page with navy panels to production — every check still green, because no test looks at colour. Grep each consumer for literal hex before re-pinning, and treat what you find as part of the token change, not as a separate ticket.

**Read what a verification actually permits before asking the owner to do it.**
2026-09-18 (#161): the screen-reader criteria were parked on the owner for weeks as needing assistive technology and a running fleet. The issue's own Verification said "a screen reader **or the accessibility tree**", and its Dependencies said to verify against the Playwright harness if the fleet was unavailable. The harness renders real speaker lanes with no fleet; `page.locator("#main").ariaSnapshot()` printed the whole tree, and every structural criterion was checkable in minutes. An owner action is the most expensive kind of blocker — re-read the acceptance before creating one. 2026-09-25 (#130): the owner was asked to run the OAuth return and a cross-account check by hand; both were agent-drivable with the two test-login users (a real browser to Google's page, then the test login and the stored callback), and the owner said so. Use the `live-checks` skill first. 2026-10-05 (#320): a live check of #295's returning open word was planned for a fleet window, but the served HEAT4 engine never sends an open word (`heat_engine.py:286`); 903 live partials confirmed it. Read the producer before planning a live check of what it emits.

**Deployed code and an unapplied migration drift silently, and every gate stays green.**
2026-09-18 (#198): the playground returned 500 to every user for an unknown length of time. Production Neon was on migration `0005`; the deployed code was built against `0012` and named a column `0009` adds. CI could not see it — the tests build a fresh database and apply *every* migration, so they always run against the newest schema. The build never connects. The health route returned `{"status":"ok"}` unconditionally. The doctor is offline and local. A schema gap is invisible from every angle until a user hits the exact statement, so check the applied level against the expected one somewhere that is actually deployed (#199).

**A migration goes to production before the code whose journal includes it.**
2026-09-23 (#215): control's `/api/health` answers 503 whenever the database is behind the committed journal, and every control push deploys. Pushing a commit that only *adds* a migration would therefore have degraded production health even though no code used the new tables. Ask for the migration with the reviewed SQL first, apply it, confirm `ahead` with HTTP 200, then push; `level` follows the deployment.

**A bare `catch` turns an outage into a mystery.**
2026-09-18 (#198): the handler caught the failure and returned a generic 500, so the deployment's log line carried an empty message and the cause could not be found from outside at all. One commit adding `console.error(describeError(error))` turned a day of guessing into one reproduction. Log the reason — through a redactor, because an SDK message is one `AccountKey=` away from a credential — and keep the catch narrow enough that naming the error narrows the cause.

**A recorded fact about infrastructure is a hypothesis too.**
2026-09-18: every record said production had "migrations applied up to `0006`". Queried directly it had six rows — `0000` to `0005` — so `0006` was pending as well, and the authorized set was seven migrations rather than six. The same rule that applies to claims about code applies to claims about a database, a fleet or a deployment: read it before acting on it.

**A site that may make no network call cannot show personalised state, and that decides the interface.**
2026-09-18 (#185): the shared header was to carry "signed in as …" on all four sites. `speechrelay-www` and `speechrelay-docs` are static with no auth, and their content policy forbids any off-origin request, so they physically cannot know. The header therefore takes a *slot* each site fills — a sign-in route on the static two, real identity on the two that hold or can ask for a session. Check what each consumer of a shared component is *allowed* to know before designing its props.

**Two components fetching the same endpoint is two opinions about one fact.**
2026-09-18 (#185): moving account state into the header, with the page still fetching it too, meant two no-store GETs per load — and play's e2e fixtures, which script a *sequence* of account responses, immediately failed because the header consumed the first. The fix was one fetch published to a module-level store the header subscribes to. Module-level rather than context because it left the playground's hook order untouched (the by-call-order mock trap below). A fixture that scripts a sequence is a good detector for an accidental second caller.

**A framework's file-convention metadata may not cascade to child routes.**
2026-09-18 (#152): Next's `opengraph-image.png` in `src/app/` gave the www home page a share card and every other route none. Nothing failed — the build, the tests and the home page were all correct. Assert the emitted tag per route, not per site, and read a built child route's `<head>` before believing a convention covered it.

**Retire a token by deleting it, not by leaving it beside its replacement.**
2026-09-18 (#192): `--color-highlight` and `--radius-pill` were removed rather than kept as aliases, so every one of the eight consumer references had to be found and re-decided. A missed one would have been an undefined custom property — visible immediately — instead of a page quietly keeping the old colour or the old pill shape. Deleting it also forced the question the rename was really about: what each use actually meant.

**One CSS class for both outcomes of an action is a defect waiting to be seen.**
2026-09-18 (#192): the playground's result line styled "Transcript copied" and "Copy is unavailable" with the same red. Every test passed, because no test looks at colour, and no issue had reported it. When a single element reports the result of an action, check that it can say both answers.

**A vendoring manifest can be flat, and a subdirectory fails it late.**
2026-09-18 (#152): `src/design/brand/` was rejected by `vendor-pin.mjs` with "expected a regular file under real directories" only after the files were written and referenced. Check how the pin lists members before choosing a layout for shared assets.

**A design that encodes today's limit gets rebuilt; ask what the product will do later.**
2026-09-18: three identity directions were drawn with a four-colour speaker set, because the playground runs two speakers and the contract counts `auto` as four. With the pick, the owner said a future release carries one to eight speakers per audio. One direction's whole device was a two-colour pair. Before drawing a system that encodes a count, a limit or a mode, ask what it must stretch to — the answer costs one question and can invalidate a direction.

**A guard can forbid recording the decision that changes it.**
2026-09-18: the core repository's four-slot guard scans every file under `docs/` for the phrase "eight speaker", and the previous session wrote the owner's "one to eight speakers, with a different diarizer" decision into `docs/DECISIONS.md`, where owner decisions have to go. CI went red on `main` and stayed red for four hours, through two more pushes, because nothing local looks at it. Two lessons: when a decision contradicts a guard, the guard's *intent* is what to re-express — here, "nothing may promise more than four speakers **on Sortformer**" — and the exemption is written so that deleting the condition re-arms it, not so the doc passes. And a red default branch is invisible to every local check: `workspace_doctor.py --probe-github` now reports each repository's newest CI conclusion for exactly this reason.

**An operator profile's "outside any operator" time is not the caller's code.**
2026-09-28 (#259): torch.profiler put 28% of one session's CPU outside PyTorch operators, read as engine bookkeeping; cProfile showed it was per-call overhead inside the models (212k module calls), while the engine's own candidates were 2% and 5%. Profile the Python (cProfile) before choosing Python cuts.

**Pin an optimisation to a reference implementation, not a golden number.**
2026-09-21 (#148): the resampler was rewritten with a copy of the algorithm it replaced living in the test, so a 60 s 48 kHz stream is proven byte-identical and a dropped interpolation fails immediately. A hand-recorded checksum would have shown the same thing but nobody could re-derive it; the reference can be read beside the new code.

**A timing-based falsification must be large enough to separate the two complexities.**
2026-09-21 (#142): 3,000 one-word partials left the old O(N²) append only a few times slower than the fixed one, and the mutation passed. Eight words per partial with a warm-up made the old behaviour fail by about five times. Run the test against the mutation before trusting its threshold; a test that only passes on the fixed code proves nothing.

**On Vercel, a step after `next build` cannot change what is deployed; a Next adapter can.**
2026-09-25 (#228): a post-build script rewrote `.next/server/app/*.html`, and production still served pages without the change, three pushes running. The build log shows why: "Running onBuildComplete from Vercel" happens inside `next build`, the platform adapter takes its copies then, and `/vercel/output` held 0 HTML files when the script ran. Rewriting as the build's own adapter (`adapterPath`), then calling `NEXT_ADAPTER_PATH`'s adapter, worked. Read the Vercel build log and the served bytes, not the local `.next`; a local `vercel build` runs no adapter and hides this.

**A report-only policy reports only what ran.**
2026-09-25 (#228): report-only `connect-src 'self'` logged nothing for days, and enforcing it blocked www's waitlist post to the app origin for about ten minutes, because nobody had submitted the form. Before enforcing, grep every `fetch`, WebSocket and form target and exercise each once.

**A link renderer that accepts `/path` also accepts `//host`, and the origin test never sees it.**
2026-09-21 (#153): the inline-link parser accepted any relative reference, so
`[x](//evil.com)` rendered a protocol-relative anchor, and
`tests/content-policy.test.tsx` — which matches `https?://` — stayed green. A
browser reads `//host` and `/\host` as protocol-relative, so reject both at the
parser and test both. The origin test catches a wrong absolute origin; only the
parser stops a scheme it never emits as absolute.

**A layout cannot read the route, but a client component can — and static prerendering still puts its output in the HTML.**
2026-09-21 (#121): `usePathname()` in a client component resolved during
prerendering of every static docs route, so `aria-current="page"` was in the
served HTML and the nav needed no JavaScript. Keep the presentational list
separate and take `current` as a prop, so tests render every route with
`react-dom/server`; one test mocking `next/navigation` proves the hook wiring,
and the rest need no mock.

**Wrapping a scroll container in a block breaks its scrolling.**
2026-09-21 (#122): `pre { overflow-x: auto }` scrolled only while the `pre` was
itself the grid item. Adding a `<figure>` wrapper for the language bar made the
figure the grid item, and a grid item's automatic minimum size is its content's,
so a long code line widened the page to 1030px at a 375px viewport and the
block never scrolled. `min-width: 0` on the wrapper restores the inner scroll.
After any change to a scroll container's box, read
`document.documentElement.scrollWidth` at 375px — a `pre` whose
`scrollWidth === clientWidth` is no longer scrolling.
2026-09-21 (#143): the same automatic minimum size bit one level up, where the
grid item was the dashboard's `.region` rather than the scroll wrapper, so a
528px table widened a 343px page instead of scrolling inside its box;
`.shell > * { min-width: 0 }` was the fix. Find the grid item before fixing the
box.
2026-09-22 (#173): removing a scrolling table removed the overflow fallback; a
64-character label widened the page at 375px until rows allowed breaks. After
removing a scroller, re-measure with the worst input the API accepts.

**An attribute a client component computes is absent from the served HTML.**
2026-09-21 (#143): docs code blocks now take `tabindex`, `role="region"` and an
accessible name only after the browser measures an overflow, so
`curl … | grep -c 'tabindex="0"'` returns 0 on a working deployment. Re-read
what a shell falsification observes before trusting its zero, and verify this
class of change in a browser.

**An inline JSON-LD script is raw text in HTML, but a React text child is escaped.**
2026-09-21 (#156): React's server renderer escapes text children, and a browser does not decode entities inside `<script>`, so the JSON must go through `dangerouslySetInnerHTML`. In tests, `textOf` strips tags and still sees the script body: strip the JSON-LD block before asserting that a string is in the visible copy, and before a no-script or origin check, or those assertions pass on the script alone.

**The workspace doctor reads every backticked SHA on a line that names a checkout.**
2026-09-21: a handoff bullet naming "docs" and "dicon_serve" carried a docs SHA and failed as an unresolved SHA in `dicon_serve`; the doctor recognises only full checkout names (`speechrelay-docs`, `dicon_serve`, and so on). Name each repository fully in the records, or split the line.

**A shared link list and a page's own list can carry the same destination twice.**
2026-09-22 (#179): adding Pricing to the shared surfaces nav put it in www's footer twice — once in the surfaces nav, once in the page's own legal list — and no test failed; only the screenshot showed it. After adding a destination to the shared chrome, grep each consumer for the same href or label and decide which list owns it.

**A full-text test built from the document data proves the renderer, not the wording.**
2026-09-22 (#117): the new legal test asserts the rendered text equals every string in `legal.ts` in order, so a dropped, added or reordered block fails — but a wording edit to `legal.ts` moves both sides together and passes. A ticket that promises "no wording changes" needs a before/after diff of the rendered text: capture the deployed pages before the push, then diff the new rendering with the navigation removed.

**A recoverable state's action must be the action the code actually takes.**
2026-09-22 (#138): the dashboard's not-ready state said "Reloading this page tries again" for every missing piece, but provisioning reruns only when no organization exists, so the project variants promised a repair the reload could not make. Write each variant's next step from the code path that follows it.

**An ORM's wrapped error carries the row's values.**
2026-09-22 (#138): Drizzle's `DrizzleQueryError` message ends with `\nparams: <bound values>`, so the provisioning-failure log held the email-derived slug through `describeError`, whose redactor only removes credential shapes. Strip the bound-values tail before any error helper records a message; a person's data is not a credential and no existing pattern catches it.

**A throwaway route probe leaves dev artifacts that break `tsc`, and a folder starting with `_` is not a route.**
2026-09-22 (#167): forcing an error boundary meant a temporary `src/app/error-probe/page.tsx`; `__error-probe` returned 404 because Next treats an `_`-prefixed folder as private. After the probe was deleted, `next dev`'s `.next/dev/types` still declared the deleted route module and `pnpm typecheck` failed until `.next` was removed. Delete the probe and clear `.next` before writing the receipt.

## Lane lessons

Lane mechanics (worktrees, specs, kill rule, review, integration) are current
instructions in `docs/DELEGATION.md`; its *Measured history* holds the dated
record. These are the lessons not already stated there.

**Budget about half a session for the orchestrator's own verification, and ask lanes what they could not verify.**
2026-09-07: lanes cannot run a browser, bind a socket or reach a network; every landed lane had defects only the orchestrator's run found. Asked, lanes reliably flagged unverified runs (a 30 s pytest stop, a 19%-complete run) instead of claiming a pass.

**A lane faithfully implements a wrong spec; review the spec's claims too.**
2026-09-07 (seventh session): the lifecycle containment check guarded impossible strings because the spec said so.

**Put the measured failure into the re-spec.**
2026-09-07 (sixth session): quoting `assert 403 == 400` and `assert 503 == 200` got a first-time fix; "fix it" gets another guess.

**A Codex audit lane gets no network, only web search, and few sub-agents.**
2026-09-18: `sandbox_workspace_write.network_access=true` was refused by the Claude Code permission classifier, so fetch live pages into the lane's directory before launch. `codex --search exec ...` (the flag before `exec`) still gave four lanes web search to cite. `multi_agent` stopped at three sub-agents ("agent thread limit reached").

**Check an audit lane's findings against the code and a clean checkout before filing.**
2026-09-18: a luna audit described the playground from issue text written before #164/#165 landed, and another reported "production differs from the repository" because it read uncommitted #163 files. Reading the cited lines took minutes. 2026-10-04: when the owner asks for structural UI/UX improvements, specify the complete user journey and organize existing detail issues as sub-work; another list of small defects does not answer that request.

**Browser suites normally take two cycles: run the thing, then re-spec with the real log.**
2026-09-06: #90's fake `WebSocket` captured Next's dev-server HMR socket (11/11 failed); 2026-09-07: #88 went 12/13 then 13/13.

**A lane's build or git failure is usually its sandbox.**
2026-09-07: three lanes' "Could not parse output from TypeScript's --showConfig" builds exit 0 in the main checkout; OpenCode lanes hit `spawnSync git EPERM` (codex lanes could run `git diff`).

**Run the suite on a cut-off lane's tree before touching it, and run the formatter yourself after any lane.**
2026-09-07: the #101 lane changed 82 files without running pytest, and #100 ("touch nothing else") left `format:check` red in three repositories.

**Run the security reviewer on credential or ownership changes even when nothing is expected.**
2026-09-07: it cleared every fence on the ingestion seam and found unbounded manifest re-reads per page load.

**Claude Code's auto-mode classifier blocks production actions that DECISIONS already approves.**
2026-09-24: the CI publish dispatch and a production database read were refused as "Production Deploy" and "Modify Shared Resources" even though approved. Ask the owner to approve the command in session; do not route around the block. Production secrets are not on this machine: control's `DATABASE_URL` comes from `vercel env pull` into a private scratch file, deleted after use.

**A one-shot live run proves only the paths its bounds force; a time-gated check needs the session to wait.** 2026-09-25 (#218): the single authorized scan used `maxEntries` 100 on a 79-row table, so the cross-call resume never ran; set the bounds below the expected count before spending a one-time grant. #99's 03:00Z sweep read missed three sessions that started earlier; a background wait until the gate (a `sleep` loop run in the background) keeps the session for it. 2026-09-26 (#99): an empty history under retention Off proved nothing, since the list hides such rows at once; turning retention back on and seeing the rows stay gone did. A job that logs nothing about what it did cannot be credited with it afterwards.

**A path that never ran on a host is not done, however many offline checks pass.**
2026-09-24 (#107): the content shipper had unit tests, 61 deploy-asset checks and a contract fixture, and it had never shipped a byte: its read-only container could not import torch without `/tmp`. The first live session found it in ten minutes. Budget a live pass early for any spool, timer or one-shot container, and read its journal before concluding anything from an empty dashboard. 2026-09-28 (#267): the session page's audio player had never played anything in production (the strict CSP blocked its redirect to storage) although storage, history and download were "verified live"; nobody had pressed play in a browser, and pressing play again after a minute found the expired-link stall. Exercise each control of a live feature, with the stored data production actually writes (HEAT4's one final per speaker).

**uvicorn's default WebSocket implementation closes TCP with the close frame, and the tunnel then lost the frames.** 2026-09-24 (#240): with sansio the worker sent error frame, close and FIN at once. nginx logged `101`, 98 bytes, and the public client saw `1006` with no frame. Running with `ws="websockets"`, which waits for the client's close, delivered `forbidden` + `4400` on the public URL. A raw-socket probe of a local app shows the FIN timing in seconds; read the ingress byte count before blaming the worker.

**Vercel: a variable reaches only later deployments, a sensitive one cannot be read back, and a POST to an unknown control address answers 200.**
2026-09-24 (#238): set the variable before pushing, or `vercel redeploy <url> --target production`; compare a hidden route with an unknown address using the same method. `vercel env pull` returns `[SENSITIVE]` for a sensitive value, so adding an entry means rewriting the whole value from known parts. 2026-10-05 (#317): a docs push produced no deployment at all (no deployment, status or check run on the commit; project linked, nothing paused, no GitHub incident), and production kept the old page while CI was green. After a front-end push, confirm `gh api repos/<owner>/<repo>/deployments?sha=<sha>` is non-empty and read the changed page live before calling it shipped. The permission layer refuses an agent's `vercel deploy --prod`, even with the owner's answer, so the owner runs it. 2026-10-05 (#313): the owner twice answered that Web Analytics was enabled while every project still lacked `webAnalytics.enabledAt` and the script answered 404; `vercel project web-analytics enable` needs an interactive confirmation that neither the agent nor a `!` command can give, so the owner runs it in their own terminal. Read the setting back (`vercel api /v9/projects/<name>`) before acting on a reported switch-on; its routes appear only at the next deployment.

**A scripted live playground session wastes grants unless the page and the clip are ready.** 2026-09-24 (session 6, #189): three runs were lost. Clicking Start before the page's account request returns shows the sign-in prompt, so load with `waitUntil: "networkidle"`. The test-login cookie lasts about an hour, so sign in again before each pass. Chromium's fake microphone starts at browser launch and the page drops audio sent before its socket opens, so a 5.8 s clip was used up before the session began ("No speech was transcribed"): give the clip about 5 s of leading silence and about 20 s of speech. Also check that the clip-building step succeeded, because a failed build still launches with no audio. 2026-09-24 (session 7): a relative clip path that resolved to nothing did the same (0 finals); pass absolute paths and `test -s` the clip first. A new recording reaches history 0–5 min after the session ends: `dicon-content-ship.timer` runs every 5 minutes (measured 2026-09-25, #243), plus up to control's 60 s rescan cooldown. `sync: complete` before then only means nothing newer was found: poll for the session id, not for `complete`. A new recording is not reachable by id (404 even for its owner) until its owner lists history once (sync-on-view, 2026-09-25). Any account but the exempt test account has a rolling 24-hour limit, so back-to-back passes starve each other (#234, #107). Working script: workspace `docs/planning/2026-09-24/fleet-pass-6/pass.mjs`.

**`vercel rollback` stops production from following new pushes; `vercel promote` of the current deployment is a free permission check.** 2026-09-24 (#93): promoting docs' current deployment returned 409 "already the current production deployment" and changed nothing, which proves the CLI, team and project access a rollback needs. An actual rollback leaves later pushes unassigned until `vercel promote <good deployment>`; put that step in the same breath as the rollback.

**Every account an agent can drive is exempt from playground limits, so allowance checks need a deliberate non-exempt account.** 2026-09-24 (#93, #244): the test login and the owner's account are both on `PLAYGROUND_UNLIMITED_ACCOUNTS`, whose tokens carry `quota_audio_seconds: null`; a token-replay probe with them proves nothing about exhaustion. The token response does not carry the quota; the worker's `quota.warning` does. Since 2026-09-25 `POST /api/test-login?user=limited` signs in a non-exempt user (300 s grants, 3600 s lifetime, five grants a day). Test replay both after a session and concurrently: sequential replay is refused, but two sockets opened at once on one token each got the full grant (#246).
