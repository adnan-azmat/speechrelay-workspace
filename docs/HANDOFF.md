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

## Baseline — measured 2026-09-18 (chrome, navigation and the allowance)

All five front ends moved and every one was checked on its clean checkout —
`format:check`, `lint`, `typecheck`, `test`, `build`, `text-hygiene` (control
with `DATABASE_URL=postgresql://replace-me`) — with a check receipt written at
the committed SHA, then CI green on each pushed SHA.

- `speechrelay-www` `2b1a435` — 169 passed (18 files).
- `speechrelay-docs` `34c79ce` — 125 passed (16 files).
- `speechrelay-play` `44b8f83` — 193 passed (17 files), plus `test:e2e` 34
  passed in Chromium.
- `speechrelay-control` `6dd60f3` — 308 passed (35 files).
- `speechrelay-status` `e7e27c0` — 84 passed (9 files).
- `dicon_serve` `2039b4e` — docs only this session (DECISIONS and
  AZURE_VALIDATION); no service code changed. The fast tier last counted
  784 passed, 13 skipped at `ddd81f2`.
- Workspace tests: run under `/home3/adnan/conda-envs/dicon-cpu/bin/python`; a
  bare `python` here is miniconda 3.9 and dies inside `antlr4` before
  collecting.
- Open `status:ready` issues: **53**, measured 2026-09-18; 9 carry
  `needs-owner`, none of them blocking. Nothing is left `status:in-progress`.
  Filed today: #197, #198, #199, #200, #201. Closed today: #163, #171, #123,
  #161, #198, #200.
## Last session

Two pieces of work, both live and verified against the deployed sites.

**The identity finished** (#195, #152, #192; www `01fb69a` and one pin update
per consumer). The mark is `SiteMark` in `site-chrome.tsx` — four transcript
turns on a 24-unit grid, the owner's approved drawing, `compact` giving three
for favicon sizes. State and control tokens landed in both modes with every
ratio measured by `tests/contrast.test.ts`; **`--color-highlight` and
`--radius-pill` no longer exist**, so a missed reference cannot silently keep
the old colour or the old pill. Icons are on all five sites and share cards on
www, docs and play; control has icons and zero `og:` tags, deliberately.
The stacked lock-up is implemented and unused — see #195 and DECISIONS.

**The chrome grew an account, and the playground grew a balance** (#185, #197;
www `2b1a435`, docs `34c79ce`, play `2275934`, control `9306ab2`, status
`e7e27c0`), prompted by the owner asking why identity sat mid-page on the
playground, why a signed-in visitor could not find their recordings, and where
credits are shown.

- Identity is in the shared header on all four sites. The header takes a
  **slot**, because www and docs are static, have no auth and may make no
  network call, so they can offer the sign-in route and never say who you are.
- The playground's mid-page block is now only the gate on the action, which
  #129 requires to stay visible before the microphone.
- The dashboard's duplicate header is gone; `AccountBar` was deleted and
  sign-out there stays a form POST, not a link (#132).
- Footers list the live surfaces; every one but www's was the word
  "SpeechRelay" alone.
- **#197**, filed and built the same day: the token route computed the exact
  remaining allowance and threw it away. The account route now reports it, read
  with a new `ledgerTotals` that shares `settleGrant` with `reconcileLedger`
  but takes no lock, so the figure shown is the figure enforced. The label
  rounds **down** to the minute; a missing figure shows nothing, because absent
  is not zero.
- Two defects the work exposed: the header and the page were briefly fetching
  the account twice (caught by e2e fixtures that script a response sequence),
  and www's content-policy origin check rejected any of our own URLs with a
  path. Both fixed; the origin check was falsified against
  `https://evil.example.com/docs`.

**A design and UX audit** ran against the live sites and the whole queue. Its
findings, what was new, and the batches it proposes are below.

## The playground works end to end, as of 2026-09-18

**The owner ran a live session through the production path and it worked** —
the first time a signed-in user has reached a transcript. It took two fixes
found the same day, both now closed: unapplied migrations that made token
issuance return 500 for every user (#198), and `WORKER_HEALTH_URL` being unset
so the fleet's state could never be reported (#200).

The owner also verified the account journey in a browser, closing **#163**,
**#171** and **#123**. The fleet was up 08:30:43Z–08:37:47Z, about $0.08, and
**both scale sets were confirmed back at capacity 0**; the run is recorded in
`dicon_serve/docs/AZURE_VALIDATION.md` §27.

**#161 is closed too**, and the way it was closed is the lesson: it had been
parked on the owner as needing a screen reader and a live fleet, when the issue
itself allowed the accessibility tree and the Playwright harness. The harness
renders real speaker lanes with no fleet, the tree was read against two
speakers with a word in flight and a missed partial, and the structure is now
asserted in `e2e/transcript-semantics.spec.ts`. **Read what a verification
actually permits before asking the owner for it.**

**No owner action is outstanding.** Starting the fleet, when there is a reason
to, is two `az vmss scale` commands against `dicon-workers` and `dicon-ingress`
in `SPEECHRELAY-DEV`; raising the ingress above zero is what makes
`api.speechrelay.online` publicly reachable, so it needs the owner's word each
time and must return to zero in the same session. `/ready` answered 200 three
minutes and 36 seconds after the scale command.

**#154** can still close on a signed-in check that a refused attempt stops
counting once its token has expired.

## Next session

**First, two P1s from the day the playground first worked.** Both concern the
product's only live feature, so they go before the home page.

- **#201 — the end of a session.** The owner asked for the experience after
  the microphone stops to be good. Reading the code found a real defect: the
  `finishing` phase has **no timeout**, so if `session.completed` never arrives
  the page waits forever with Finish disabled and no way out but a reload. The
  issue also lists what every ending should answer. Run it with #187, which is
  the same moment and a different risk.
- **#199 — nothing detects that production runs an older schema than the code.**
  The guard that would have caught #198 the day it appeared rather than months
  later. The health route is the natural home; it returns `{"status":"ok"}`
  unconditionally today. Note the migration journal is importable
  (`drizzle/meta/_journal.json`, `resolveJsonModule` is on), so the expected
  level needs no new mechanism.

**Then rebuild www's home page — batch A below, unchanged and now the only thing in
front of it. All four share `speechrelay-www/src/app/page.tsx` and
`src/lib/content.ts`.** Read `src/design/DESIGN_PRINCIPLES.md` first and load the
`frontend-design` skill. A push deploys; screenshot at 375, 768 and 1440px.

1. **#115** — one hero with one focal point and one primary button.
2. **#184** — lead with what can be used today, and give availability one
   vocabulary. Lands with #115; the playground is usable, the API is not.
3. **#178** — the recorded transcript replay. **The owner decided on
   2026-09-18 that it moves, and that #175 reuses the same asset on the
   playground**, so build it where both sites can take it — the shared design
   system — rather than as a component of the home page. A static excerpt no
   longer satisfies it, and
   the conditions on the issue are requirements: labelled a recorded example,
   completely still under `prefers-reduced-motion` with the full text as a
   static state, not announced word by word, and no digit anywhere in its copy
   (`tests/content-policy.test.tsx` fails on one).
4. **#186** — the feature grid that strands one card on a second row. Likely
   disappears into #115's rebuild; check before treating it as separate work.

Then **#126** is a one-value change that belongs with them: the owner chose
`www.speechrelay.online` as canonical, which every machine-readable URL already
says, so all that is left is the shared header, which links the apex. That
value is in `src/design/sites.ts`, so it is a supplier change and a pin update
in four consumers — sequence it as the group's last commit.

Safe alternate if the home page is blocked: **#183** (self-serve account
deletion, large and security-sensitive) or **#190** (remove key issuance while
the API is closed — decided, and it needs #155's waitlist to be real).

Also close **#137** once its first scheduled "Dependency audit" run appears.
Checked on 2026-09-18: no `schedule` run exists in any of the five repositories
yet. The first is due Monday 2026-09-21 06:17 UTC.

## Pending owner questions

None. The owner authorized applying migrations `0006`–`0012` to production and
starting the fleet once, both done and returned to zero. Asked and answered on
2026-09-18: the home page carries a **moving**
recorded transcript replay (#178); **`www.speechrelay.online` is the canonical
host** (#126); and, asked when the owner requested navigation and past
recordings, **the #107 storage hold stays while everything not depending on it
ships** — so session history is a real destination that says plainly nothing is
saved yet, and it fills in when the hold lifts with no further interface work. Both are in `dicon_serve/docs/DECISIONS.md` and on
their issues. The signed-in click-through above is an owner action, not a
question; #196 needs the owner but blocks nothing.

## Live holds

- The owner holds #107 until further notice. **Production Neon is now level
  with the code**: `0006`–`0012` were applied on 2026-09-18 with the owner's
  authorization, because the deployed code already needed them and the
  playground was returning 500 to every user without them (#198). The hold on
  #107 stands; the schema existing is not content being stored, which the
  `store_content` scope still refuses.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164, #168, #166, #195, #152, #192, #185, #197. Closed 2026-09-18:
  #163, #171, #123 on the owner's live verification, #198 and #200 on their
  fixes, and #161 on the accessibility tree.
- **#196 is answered and is now a research item**: the owner decided on
  2026-09-18 that eight speakers waits for a **different diarizer**, so no
  Slurm time goes on sweeping Sortformer past four slots and no width or price
  may be quoted for eight. `needs-owner` removed; it blocks nothing.

## The design audit of 2026-09-18, and the batches it proposes

A front-end design and UX audit ran after the identity landed, against the live
sites and the whole `status:ready` queue, prompted by the owner asking where
signed-in state belongs, why a playground user cannot find their history, and
why the playground carries so much text. Its verdict: the identity is applied
well, and the real problem is that **the four sites do not behave like one
product with one account**. Almost everything it found was already filed; three
things were not, and all three were checked against the code before recording:

- **#197 is new** (filed 2026-09-18): the playground never shows how much free
  time is left, although `speechrelay-control/src/app/api/playground/token/route.ts:159`
  computes the exact reconciled figure and line 269 returns only
  `{ token, expires_at }`. Verified by reading those lines.
- **#185 gained an acceptance criterion**: the dashboard stacks two headers —
  the shared `SiteHeader` and `dashboard/layout.tsx`'s own bar. `DashboardNav`
  is legitimate sub-navigation and stays; `AccountBar` collapses into the
  shared header's account slot.
- **#138 is half stale and must not be closed.** Its landing-page and sign-in
  criteria shipped with #163, but `src/app/dashboard/page.tsx:33`, `:37` and
  `:39` still throw on a missing organization, project or key membership, and
  `src/lib/auth/provision.ts:21` still names an account "<name>'s
  organization". Narrowed on the issue to first-run recoverability only.

The batches it proposes, in its order, each already grouped by shared files:

- **A — www home page:** #115, #184, #186, #178. This is the next session below.
- **B — docs structure:** #121, #122, #180, #181. Independent of A, different
  repository, so the two could run in either order.
- **C — the playground above the fold:** #175 and the rest of #120. #197 is
  done. An open proposal on #175: reuse #178's recorded replay here, which
  shows what Start produces before a visitor signs in. **The owner approved
  this on 2026-09-18**: it is one asset built by #178 and placed here, not a
  second replay.
- **D — the shared header:** **#185 is done**; what is left of this batch is
  #179 (task grouping and a real mobile menu — the header wraps at 375px today
  rather than collapsing) and #185's two unbuilt bullets, Pricing in the header
  nav and the rest of the route model. Still a `src/design/` change, so it
  takes the supplier-then-re-pin discipline.
- **E — dashboard honesty and the funnel:** #191 (half done: the Sessions page
  now says plainly that nothing is saved, but inside `history-panel.tsx` an
  unbuilt feature and a failed read are still one sentence), then #190's build,
  then #157 (after #190, so the accessibility work is not spent on a panel #190
  removes), and #138's narrowed remainder.

## Grouping notes for choosing later sessions

- The design-system group edits `speechrelay-www/src/design/` and its vendored
  copies: #168, #166, #195, #152 and #192 are done; #113, #114, #135, #149,
  #143, #126, #177, #179 and #185 remain. Run them in consecutive sessions with
  nothing else touching those files in between, and re-pin the consumers once
  at the end. A change to either mode is checked in both, and
  `tests/contrast.test.ts` in www must cover any new colour token.
- **#149 is already fixed** by `--color-control-border`, which every control
  edge now takes and which the contrast test measures against all three
  surfaces. Verify and close it rather than reworking it.
- **#167** (interaction states and restrained motion) is partly done: the
  control contract, its five states and the disabled treatment shipped with
  #192. Re-read it before starting; what is left is loading and error pages.
- #125 and #160 both edit every `next.config.ts`. #125's CSP must allow what
  the sign-in page loads, which is nothing third-party, and play's
  `connect-src` must allow the app origin. Note the icons and share cards are
  same-origin images, so `img-src 'self'` is enough.
- #142, #148, #174, #175, #176, #187 and #188 share
  `speechrelay-play/src/app/playground.tsx`; #142 bounds the
  `{ speakers, turns }` model from #165 and must keep `conversation()` and the
  no-rewrite test; #148 rewrites the worklet message handler that feeds #164's
  level meter, so keep the meter reading every frame.
- In `speechrelay-control`: #172 (history detail) follows #123 and waits on
  #99/#107; #191 (honest usage and history states) shares the history panel
  with #108; #190 needs #155's waitlist; #183 builds on the Settings page #171
  created; #138's first-run copy shares `/signin` and the dashboard shell.
- #120 (the playground styling every link as a primary button, and its all-caps
  eyebrow) is untouched and still #120's; #192 moved its colours onto tokens
  but changed no layout.
- The playground's audio sentence (`HOW_IT_WORKS_AUDIO`) must change in #99's
  release together with the legal copy (noted on #99).
