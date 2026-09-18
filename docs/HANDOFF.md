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
- `speechrelay-play` `2275934` — 189 passed (17 files), plus `test:e2e` 31
  passed in Chromium.
- `speechrelay-control` `be0f887` — 304 passed (34 files).
- `speechrelay-status` `e7e27c0` — 84 passed (9 files).
- `dicon_serve` — `5216af9`, plus this session's `DECISIONS.md` commit. The fast tier last counted 784 passed, 13 skipped at `ddd81f2`.
- Workspace tests: run under `/home3/adnan/conda-envs/dicon-cpu/bin/python`; a
  bare `python` here is miniconda 3.9 and dies inside `antlr4` before
  collecting.
- Open `status:ready` issues: 50 (#185 and #197 moved to review; #197 was
  filed and built the same day). Nothing is left `status:in-progress`.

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

## Owner actions waiting

Three small things, in the order they unblock work:

1. **Set `WORKER_HEALTH_URL`** on the `speechrelay-app` Vercel project (#200),
   so the playground can tell "the service is off" from "your connection
   dropped". One variable.
2. **Start the worker host** if a real transcript is wanted. It is off — the
   tunnel host returns Cloudflare 530 — and whoever starts it owns stopping it
   (~$0.68/hr for both scale sets).
3. **The rest of the click-through**, below.

## Owner action awaited: the rest of the click-through

**The dashboard half is done.** The owner ran a shortened script in a real
browser on 2026-09-18 and reported it works: the sign-in page, a cancelled
consent screen, the dashboard with their name and no email, sign out, and
`/dashboard` asking again. **#163 is closed on that.** One change came out of
it and is live: signing out now lands on the marketing site rather than the
sign-in page (control `be0f887`, and a decision in `DECISIONS.md` superseding
the earlier one).

**What is still unverified** — do not close these on the check above. Ask only
for the steps still needed, not the whole script again:

- **The playground, with a real microphone** (#129, #170, #130, #164): sign in
  from `https://play.speechrelay.online` and expect to land back there; "Start
  microphone" prompts once; the level meter moves and a muted microphone is
  reported; "Sign out" there shows a "Sign out of SpeechRelay?" page and
  returns to the playground. Since 2026-09-18 the account is in the **site
  header**, not mid-page, and a signed-in visitor also sees roughly how much
  free time is left.
- **Settings** (#171): account, organizations and projects, retention, "Erase
  playground history", and the note about account deletion.
- **The session cookie** (#123): in the browser's cookie view, the cookie for
  `app.speechrelay.online` has no `.speechrelay.online` domain.
- **A screen-reader pass** (#161) over the playground transcript.
- **#154** closes on a signed-in check that a refused attempt stops counting
  once its token has expired.

## Next session

**First, two P1s that came out of the owner's click-through on 2026-09-18.**
They are small and they concern the product's only live feature, so they go
before the home page.

- **#200 — the playground never says the fleet is down.** `WORKER_HEALTH_URL`
  is unset on the production project, so `getFleetStatus` returns `unknown`
  without probing and the fleet-down screen can never run. With the worker off
  a visitor gets no warning, opens the microphone, **spends a grant**, and is
  told their connection was lost. Needs one variable from the owner; the
  fail-safe and don't-spend-a-grant parts can be built before that arrives.
- **#199 — nothing detects that production runs an older schema than the code.**
  This is the guard that would have caught #198 on the day it appeared instead
  of months later. The health route is the natural home; it currently proves
  nothing.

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

None. Asked and answered on 2026-09-18: the home page carries a **moving**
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
  #154, #164, #161, #163, #123, #171, #168, #166, #195, #152, #192, #185, #197.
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
