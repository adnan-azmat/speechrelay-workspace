# Handoff

Last updated: **2026-09-18**

## Maintenance contract

**Every session must leave this file true** — not merely updated. At the end of
every session:

1. Rewrite the baseline and next-session sections from what you measured, not
   from what this file said when you started. Every SHA and test count here is
   one you ran yourself, dated, at a SHA you name.
2. Replace facts; never append "Update:" beneath an old one. Keep this file
   under 300 lines.
3. Owner decisions go to `dicon_serve/docs/DECISIONS.md`; this file points at
   the record and is not the record. Standing rules go to `docs/STANDING.md`,
   cross-repository lessons to `docs/LESSONS.md`, repository traps to that
   repository's `AGENTS.md`.
4. Reality wins: if this file disagrees with the code, an issue or `git log`,
   the file is the bug. Fix it.

## Baseline — measured 2026-09-18 (the end of a session, and schema drift)

Every figure below was run on the clean checkout at the SHA named, and CI is
green on all six default branches (`workspace_doctor.py --probe-github`,
2026-09-18).

- `speechrelay-play` `ff5da91` — 198 passed (17 files), `test:e2e` 37 passed in
  Chromium; format:check, lint, typecheck clean, build exit 0. Receipt written.
- `speechrelay-control` `0a9b24f` — 315 passed (36 files); build with
  `DATABASE_URL=postgresql://replace-me` exit 0. Receipt written.
- `dicon_serve` `28c6d3c` — fast tier 784 passed, 13 skipped; `ruff check` and
  `ruff format --check` clean. Receipt written.
- `speechrelay-www` `2b1a435` — 169 passed (18 files), unchanged this session.
- `speechrelay-docs` `34c79ce` — 125 passed (16 files), unchanged.
- `speechrelay-status` `e7e27c0` — 84 passed (9 files), unchanged.
- Workspace: 32 passed. Run it under
  `/home3/adnan/conda-envs/dicon-cpu/bin/python`; a bare `python` here is
  miniconda 3.9 and dies inside `antlr4` before collecting.
- Open `status:ready` issues: **50**, measured 2026-09-18; 9 carry
  `needs-owner`, none blocking. Nothing is left `status:in-progress`. Closed
  today: #199. Moved to `status:review`: #201, #187.

## Last session

**The playground's ending is bounded and honest (#201, #187; play `ff5da91`,
live).** Pressing Finish moved the page to `finishing`, and only
`session.completed` moved it on — so a worker that accepted `stream.end` and
then said nothing left the page waiting for ever with Finish disabled and no way
out but a reload. The wait is now 30 s, three times the worst finalization
figure ever measured (10.11 s p99 under burst at four sessions,
`dicon_serve/docs/AZURE_VALIDATION.md` §7). On the bound the page drops the
socket, says the final transcript did not arrive, and keeps the text with Copy,
Download and Clear.

Every ending now answers the same two questions beside those buttons, in one
place rather than four edited messages: a session that ended without SpeechRelay
confirming the final transcript says so — timeout, close, refusal and "Stop
without final transcript" — and a completed one does not. #187 landed with it:
"Not saved. Copy or download this transcript before you leave." above the
export buttons, and the browser's leave prompt while unsaved text exists,
removed by an export or by starting over. Both go when #99 ships storage.

**Schema drift is now visible (#199, closed; control `0a9b24f`, live).**
`/api/health` compares the migrations the code was built against, read from the
journal committed beside it, with the rows drizzle-kit's migrator writes. Code
newer than the database answers 503 and **names the missing migrations**; a
database ahead of the code is the normal additive-deploy order and stays `ok`; a
database that cannot be read answers `unknown` and never fails the request.
The answer is cached ten seconds, because the route is public. Verified live
after the deploy: `GET https://app.speechrelay.online/api/health` →
`{"status":"ok","schema":{"state":"level","expected":13,"applied":13}}`.

**The core repository's CI was red and nobody was looking (#196; dicon_serve
`28c6d3c`).** It had failed since the previous session's docs commit: the
four-slot guard forbids "eight speaker" anywhere under `docs/`, and the owner's
eight-speaker decision was written into `docs/DECISIONS.md`, which is where
owner decisions go. The guard now exempts the decisions record alone, and only
while that file still carries the condition the owner set — the test asserts
"waits for a different diarizer" is present first, so deleting the condition
re-arms the guard. **`workspace_doctor.py --probe-github` now reports each
repository's newest CI conclusion**, and a red default branch fails the
workspace, because no local check could see this.

## The playground works end to end, as of 2026-09-18

The owner ran a live session through the production path and it worked, after
two fixes the same day: unapplied migrations that made token issuance return 500
for every user (#198), and `WORKER_HEALTH_URL` being unset (#200). The account
journey was verified in a browser, closing #163, #171 and #123. The fleet was up
08:30:43Z–08:37:47Z, about $0.08, and both scale sets returned to capacity 0;
the run is `dicon_serve/docs/AZURE_VALIDATION.md` §27.

Starting the fleet, when there is a reason to, is two `az vmss scale` commands
against `dicon-workers` and `dicon-ingress` in `SPEECHRELAY-DEV`; raising the
ingress above zero is what makes `api.speechrelay.online` publicly reachable, so
it needs the owner's word each time and must return to zero in the same session.
`/ready` answered 200 three minutes and 36 seconds after the scale command.

**#154** can still close on a signed-in check that a refused attempt stops
counting once its token has expired.

## Next session

**Rebuild www's home page.** All four issues share
`speechrelay-www/src/app/page.tsx` and `src/lib/content.ts`. Read
`src/design/DESIGN_PRINCIPLES.md` first and load the `frontend-design` skill. A
push deploys; screenshot at 375, 768 and 1440px.

1. **#115** — one hero with one focal point and one primary button. **The owner
   decided on 2026-09-18 that the hero is picked from options before it is
   built**: build two or three directions with the `design` skill, stop, and
   wait for the pick before writing the real page. The rest of the page does not
   wait for that answer.
2. **#184** — lead with what can be used today, and give availability one
   vocabulary. Lands with #115; the playground is usable, the API is not.
3. **#178** — the recorded transcript replay. The owner decided it **moves**,
   and that #175 reuses the same asset on the playground, so build it in the
   shared design system, not as a component of the home page. A static excerpt
   no longer satisfies it, and the issue's conditions are requirements:
   labelled a recorded example, completely still under `prefers-reduced-motion`
   with the full text as a static state, not announced word by word, and no
   digit anywhere in its copy (`tests/content-policy.test.tsx` fails on one).
4. **#186** — the feature grid that strands one card on a second row. Likely
   disappears into #115's rebuild; check before treating it as separate work.
5. **#126** — one value: the shared header still links the apex, and the owner
   chose `www.speechrelay.online`. It lives in `src/design/sites.ts`, so it is a
   supplier change plus a pin update in four consumers; sequence it as the
   group's last commit.

Safe alternate if the home page is blocked: **#183** (self-serve account
deletion, large and security-sensitive) or **#190** (remove key issuance while
the API is closed — decided, and it needs #155's waitlist to be real).

Also close **#137** once its first scheduled "Dependency audit" run appears.
Checked 2026-09-18: no `schedule` run exists in any of the five repositories
yet; the first is due Monday 2026-09-21 06:17 UTC.

## Pending owner questions

None. Answered on 2026-09-18, in `dicon_serve/docs/DECISIONS.md` and on their
issues: **#201's live fleet check waits for the next fleet start** rather than
justifying one of its own, and **the home page's hero is picked from options
before it is built** (#115). Earlier the same day: the home page carries a
moving recorded transcript replay (#178); `www.speechrelay.online` is canonical
(#126); and the #107 storage hold stays while everything not depending on it
ships.

## Live holds

- The owner holds #107 until further notice. Production Neon is level with the
  code — `0000`–`0012`, confirmed live by the new health check on 2026-09-18 —
  but the schema existing is not content being stored, which the
  `store_content` scope still refuses.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164, #168, #166, #195, #152, #192, #185, #197, #201, #187.
- **#201 is in review with one line of its acceptance unproved**: no session has
  been run through Finish against a running fleet. Everything else is proved
  against the fake socket and the unit harness. Do it the next time the fleet is
  up for another reason.
- **#196 is answered and is now a research item**: eight speakers waits for a
  **different diarizer**, so no Slurm time goes on sweeping Sortformer past four
  slots and no width or price may be quoted for eight. That sentence is also
  what keeps the core repository's four-slot guard exempting
  `docs/DECISIONS.md`; do not reword it without reading
  `tests/test_docs_capacity_consistency.py`.

## The design audit of 2026-09-18, and the batches it proposes

A front-end design and UX audit ran against the live sites and the whole
`status:ready` queue. Its verdict: the identity is applied well, and the real
problem is that **the four sites do not behave like one product with one
account**. Its batches, in its order:

- **A — www home page:** #115, #184, #186, #178. This is the next session above.
- **B — docs structure:** #121, #122, #180, #181. Independent of A, different
  repository, so the two could run in either order.
- **C — the playground above the fold:** #175 and the rest of #120. #197 and
  #187 are done. #175 places #178's recorded replay here — one asset built by
  #178, not a second replay (owner, 2026-09-18).
- **D — the shared header:** #185 is done; what is left is #179 (task grouping
  and a real mobile menu — the header wraps at 375px today rather than
  collapsing) and #185's two unbuilt bullets, Pricing in the header nav and the
  rest of the route model. Still a `src/design/` change, so it takes the
  supplier-then-re-pin discipline.
- **E — dashboard honesty and the funnel:** #191 (half done: the Sessions page
  says plainly that nothing is saved, but inside `history-panel.tsx` an unbuilt
  feature and a failed read are still one sentence), then #190's build, then
  #157 (after #190, so the accessibility work is not spent on a panel #190
  removes), and #138's narrowed remainder — **#138 must not be closed**: its
  landing-page and sign-in criteria shipped with #163, but
  `src/app/dashboard/page.tsx:33`, `:37` and `:39` still throw on a missing
  organization, project or key membership.

## Grouping notes for choosing later sessions

- The design-system group edits `speechrelay-www/src/design/` and its vendored
  copies: #168, #166, #195, #152 and #192 are done; #113, #114, #135, #149,
  #143, #126, #177, #179 and #185 remain. Run them in consecutive sessions with
  nothing else touching those files in between, and re-pin the consumers once at
  the end. A change to either mode is checked in both, and
  `tests/contrast.test.ts` in www must cover any new colour token.
- **#149 is already fixed** by `--color-control-border`, which every control
  edge now takes and which the contrast test measures against all three
  surfaces. Verify and close it rather than reworking it.
- **#167** (interaction states and restrained motion) is partly done: the
  control contract, its five states and the disabled treatment shipped with
  #192. What is left is loading and error pages.
- #125 and #160 both edit every `next.config.ts`. #125's CSP must allow what the
  sign-in page loads, which is nothing third-party, and play's `connect-src`
  must allow the app origin. The icons and share cards are same-origin images,
  so `img-src 'self'` is enough.
- #142, #148, #174, #175, #176 share `speechrelay-play/src/app/playground.tsx`
  with the finished #187 and #201; #142 bounds the `{ speakers, turns }` model
  from #165 and must keep `conversation()` and the no-rewrite test; #148
  rewrites the worklet message handler that feeds #164's level meter, so keep
  the meter reading every frame. #176 now inherits a page where every ending
  already carries an honest sentence — read `TRANSCRIPT_UNCONFIRMED` before
  adding another.
- In `speechrelay-control`: #172 (history detail) follows #123 and waits on
  #99/#107; #191 shares the history panel with #108; #190 needs #155's waitlist;
  #183 builds on the Settings page #171 created; #138's first-run copy shares
  `/signin` and the dashboard shell.
- #120 (the playground styling every link as a primary button, and its all-caps
  eyebrow) is untouched and still #120's.
- The playground's audio sentence (`HOW_IT_WORKS_AUDIO`) must change in #99's
  release together with the legal copy, and so must #187's "Not saved" note and
  its leave prompt (noted on #99 and #187).
