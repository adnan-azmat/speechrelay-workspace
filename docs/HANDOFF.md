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

## Baseline — measured 2026-09-18 (mark, icons and state tokens session)

All five front ends moved and every one was checked on its clean checkout —
`format:check`, `lint`, `typecheck`, `test`, `build`, `text-hygiene` (control
with `DATABASE_URL=postgresql://replace-me`) — with a check receipt written at
the committed SHA, then CI green on each pushed SHA.

- `speechrelay-www` `01fb69a` — 167 passed (18 files), was 145.
- `speechrelay-docs` `bdf987e` — 125 passed (16 files), was 119.
- `speechrelay-play` `e47d89d` — 186 passed (17 files), was 181, plus
  `test:e2e` 31 passed in Chromium.
- `speechrelay-control` `f241857` — 300 passed (34 files), was 295.
- `speechrelay-status` `f239cea` — 84 passed (9 files), was 79.
- `dicon_serve` — unchanged at `2ea0fa4` until this session's `DECISIONS.md`
  commit. The fast tier last counted 784 passed, 13 skipped at `ddd81f2`.
- Workspace tests: run under `/home3/adnan/conda-envs/dicon-cpu/bin/python`; a
  bare `python` here is miniconda 3.9 and dies inside `antlr4` before
  collecting.
- Open `status:ready` issues: 52. Nothing is left `status:in-progress`.

## Last session

- **#195, #152 and #192 all landed and are live** (www `01fb69a`, docs
  `bdf987e`, play `e47d89d`, control `f241857`, status `f239cea`). They shipped
  as one supplier commit plus one pin update per consumer, because
  `src/design/manifest.json` cannot list a file the same commit does not carry.
- **The mark** is `SiteMark` in `site-chrome.tsx`: four transcript turns,
  alternately indented on a 24-unit grid, two strokes in the text colour and
  two in the accent, 2.6 wide with round caps — the owner's approved drawing,
  unchanged. `compact` gives three turns for favicon sizes. `SiteLockup`
  replaced the bare wordmark in the header.
- **The stacked lock-up is implemented and unused.** Its obvious home was
  control's sign-in panel, where it would restate the wordmark in the header
  directly above it — a tell `DESIGN_PRINCIPLES.md` names. Left available
  rather than given a bad home; on #195 and in DECISIONS.
- **State and control tokens**, both modes, every ratio measured by
  `tests/contrast.test.ts`: success `#3f6420`/`#b0cc82`, danger
  `#b03a2b`/`#e8705c`, info `#2b4c7e`/`#93b4ea`, each with an ink, plus
  `--control-radius: 3px`, `--control-height`, `--focus-ring` and its offset.
  **`--color-highlight` and `--radius-pill` no longer exist** — a missed
  reference cannot silently keep the old colour or the old shape.
- **Success is olive, not a second forest green**, because a success note and a
  link share a view. The test holds the two at least 60 degrees of hue apart;
  falsified by setting success to the accent, which fails with `expected 0 to
  be greater than or equal to 60`.
- **Two defects the work exposed and fixed:** the playground reported copy
  success and copy failure through one red class, so "Transcript copied" read
  as a failure; and Next's `opengraph-image` file convention decorates only the
  segment the file sits in, so www's home page had a share card and every other
  route had none. `tests/social.test.ts` asserts a card per route.
- **Icons on all five sites, share cards on three.** Verified against the
  deployed hosts, not a local build: `/favicon.ico`, `/apple-icon.png` and
  `/icon.svg` return 200 with image content types on www, docs, play and app —
  all four served the 404 page before — and www, docs and play emit nine `og:`
  tags on `/`, with `og:url` and `og:image` absolute on their own origin. The
  dashboard has icons and zero `og:` tags, deliberately.
- **Screenshots** at 375, 768 and 1440px in both modes: www `/`, `/pricing`,
  `/waitlist`; docs `/` and `/quickstart`; play `/`; control `/signin`. No
  horizontal scroll anywhere.

## Owner action awaited: signed-in click-through

Still not run, and it now also covers this session. Every site changed again on
2026-09-18: a mark sits beside the wordmark in every header, and **every button
on every site lost its pill shape** for a near-square corner. That is the
owner's 2026-09-18 decision landing, not a fault. In a normal browser profile
with a real microphone, starting signed out of `app.speechrelay.online`:

1. Open `https://app.speechrelay.online`. Expect the sign-in page: "Sign in to
   SpeechRelay", "Continue with GitHub", "Continue with Google", links to the
   privacy policy and terms, dark even if your system is in light mode.
2. Cancel the provider's consent screen. Expect to come back to that page with
   "Sign-in was cancelled or not allowed, so no account was created.", its
   border now in the danger red.
3. Sign in. Expect the dashboard: Overview/Usage/Settings tabs, "Signed in with
   GitHub as <your name>." and a Sign out button, the organization and project
   marked with a tick, and no email anywhere.
4. Open Settings. Expect account, organizations and projects, retention,
   "Erase playground history" and the note about account deletion.
5. Press Sign out. Expect the sign-in page saying "You are signed out." Going
   back to `/dashboard` must ask you to sign in again.
6. The playground steps still apply (#129, #170, #130, #164, and #161's
   screen-reader pass): sign in from `https://play.speechrelay.online`, expect
   to land back on the playground; "Start microphone" prompts once; the level
   meter moves and a muted microphone is reported; "Sign out" there shows a
   "Sign out of SpeechRelay?" page and returns you to the playground.
7. In the browser's cookie view, confirm the session cookie for
   `app.speechrelay.online` has no `.speechrelay.online` domain.

If every step matches, close #163, #123, #171, #129, #170, #130 and #164, and
#161 on the screen-reader step. Anything that does not match is fixed before
the tasks below. #154 can close on a signed-in check that a refused attempt
stops counting once its token has expired.

## Next session

Rebuild www's home page. The identity is finished, so the accepted gap between
the principles ("rules and indents instead of cards") and a home page of four
equal cards is now the most visible inconsistency on any site. All four tasks
share `speechrelay-www/src/app/page.tsx` and `src/lib/content.ts`. Read
`src/design/DESIGN_PRINCIPLES.md` first and load the `frontend-design` skill.
A push deploys, with no staging step; screenshot at 375, 768 and 1440px before
each push.

1. **#115** — one hero with one focal point and one primary button.
2. **#184** — lead with what can be used today, and give availability one
   vocabulary. Lands with #115; the playground is usable, the API is not.
3. **#178** — the recorded transcript replay. **The owner decided on
   2026-09-18 that it moves**, so a static excerpt no longer satisfies it, and
   the conditions on the issue are requirements: labelled a recorded example,
   completely still under `prefers-reduced-motion` with the full text as a
   static state, not announced word by word, and no digit anywhere in its copy
   (`tests/content-policy.test.tsx` fails on one).
4. **#186** — the feature grid that strands one card on a second row. Likely
   disappears into #115's rebuild; check before treating it as separate work.

Then **#126** is a one-value change that belongs with them: the owner chose
`www.speechrelay.online` as canonical, which is what every machine-readable URL
already says, so all that is left is the shared header, which links the apex.
That value is in `src/design/sites.ts`, so it is a supplier change and a pin
update in four consumers — sequence it as the group's last commit.

Safe alternate if the home page is blocked: **#183** (self-serve account
deletion, large and security-sensitive; follow the ledger and blob-before-grant
rules in DECISIONS) or **#190** (remove key issuance while the API is closed —
decided, and it needs #155's waitlist to be real).

Also close **#137** once its first scheduled "Dependency audit" run appears.
Checked on 2026-09-18: no `schedule` run exists in any of the five repositories
yet. The first is due Monday 2026-09-21 06:17 UTC.

## Pending owner questions

None. Asked and answered on 2026-09-18: the home page carries a **moving**
recorded transcript replay (#178), and **`www.speechrelay.online` is the
canonical host** (#126). Both are in `dicon_serve/docs/DECISIONS.md` and on
their issues. The signed-in click-through above is an owner action, not a
question; #196 needs the owner but blocks nothing.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164, #161, #163, #123, #171, #168, #166, #195, #152, #192.
- Blocked on the owner: #196 (whether one to eight speakers is a measurement to
  attempt on the current Sortformer path, and whether the flat price survives
  it). It blocks nothing else; the design already plans for eight.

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
- **C — the playground above the fold:** #175, the rest of #120, and #197. All
  three touch the render order in `playground.tsx` and verify against one set
  of screenshots. An open proposal on #175: reuse #178's recorded replay here,
  which would show what Start produces before a visitor signs in. The owner
  approved that device for www only, so taking it here needs their word.
- **D — the shared header and account model:** #185 (amended) with #179. This
  edits `src/design/`, so it takes the supplier-then-re-pin discipline, and it
  must land before E, whose dashboard work sits inside the chrome it changes.
- **E — dashboard honesty and the funnel:** #191, then #190's build, then #157
  (after #190, so the accessibility work is not spent on a panel #190 removes),
  and #138's narrowed remainder.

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
