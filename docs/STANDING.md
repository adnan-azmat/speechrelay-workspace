# Standing rules and facts

Rules and facts that stay true across sessions and are not specific to one
repository. Each decision points at its entry in
`dicon_serve/docs/DECISIONS.md`, which is the record; this file is a summary.
When a fact here stops being true, change it or delete it.

## Authorizations and their limits

- **Push reviewed commits (owner, 2026-09-15).** After review, verification and
  a commit with explicit paths, push to `main` in the six product repositories and
  confirm the remote result and CI. The owner extended this to the workspace
  repository on 2026-09-17 when approving its design (DECISIONS: "2026-09-17 —
  The session workflow moves to its own workspace repository").
  Not covered: deployment, public exposure, legal or policy publication,
  issuing `store_content`, creating or changing cloud resources, spending, or
  pushing unrelated or unreviewed work. (DECISIONS: "Pushing reviewed commits
  (owner, 2026-09-15, asked during #102)")
- **Actions runs again (since 2026-10-04); CI is the push evidence.** Billing
  blocked every job (zero steps) from about 2026-09-28 21:03Z until at least
  2026-09-30. On 2026-10-04 runs started again and passed with every step on
  each affected `main` HEAD, which contains every SHA pushed on local receipts
  during the block: dicon_serve `e97863c`, speechrelay-control `7db82b3`, and
  speechrelay-play `bab5dad` (its blocked run re-run once). If Actions blocks
  again, push on passing local receipts, list the unverified SHAs here, and run
  CI once per repository on its `main` HEAD when it clears. (DECISIONS: the two
  2026-09-23 entries on Actions being blocked)
- **Worker images while Actions is blocked (owner, 2026-09-29):** a session
  may run `scripts/acr_build.sh --push` from the host on a clean, pushed
  `main` commit, only after the fast tier, governance, hygiene and
  deploy-asset checks pass locally, and records the digest and build gates as
  CI would. Once Actions runs again, CI is the only publisher, which is the
  case since 2026-10-04. (DECISIONS:
  "2026-09-29 — Images may be built from the host while Actions is blocked…")
- **A push to a front end is a live publication.** `speechrelay-www`,
  `speechrelay-docs`, `speechrelay-play` and `speechrelay-control` (Vercel
  project `speechrelay-app`) auto-deploy on push; `speechrelay-status` is not
  deployed. Ordinary docs and marketing copy are covered; `/privacy`, `/terms`
  and `/dpa` wording is published only after the owner edits and approves it.
  (DECISIONS: "2026-09-16 — #32/#35: the standing push covers non-legal copy
  only")
- **Dependabot settings (owner, 2026-09-17).** The orchestrator may enable
  Dependabot alerts and security updates through the GitHub API in the five
  front-end repositories; both are enabled. No other repository or organization
  setting is covered. (DECISIONS: "2026-09-17 — The agent enables Dependabot;
  the playground's landing page is indexable")
- **Also pre-authorized:** package installs from npm and PyPI, issue writes in
  the central queue (file, comment, label, close), and Slurm job submission on
  the existing allocation — never compute on a login node. (DECISIONS: "Standing
  authorizations for future sessions")
- **Azure fleet for development, no per-session cap.** Always return capacity to
  zero and report actual hours used; the session that starts the fleet owns
  stopping it (~$0.68/hr for both scale sets). (DECISIONS: "Azure: no
  per-session cap for development")
- **ACR pushes and worker-tier deploys are standing** only while
  `ingressInstanceCount` stays 0 and capacity returns to 0 with hours reported.
  Raising the ingress tier makes the fleet public and needs its own ask.
  (DECISIONS: "2026-09-07, owner decisions taken at the end of the sixth
  session") (unverified 2026-09-17: the 2026-09-15 push entry lists "creating or
  changing cloud resources" as outside the push permission; this separate grant
  was not revoked, but confirm with the owner before a real deploy.)
- **#45 restore drill (owner, 2026-09-28): used and spent** (session 25,
  2026-09-30). One branch of production at a past time, read-only checks, one
  read-only key-table listing, branch deleted and confirmed gone; runbook
  `dicon_serve/docs/RESTORE.md`. Production is the Neon project
  `speechrelay` (Postgres 17, branch `main`); a second project `SpeechRelay`
  (Postgres 18) in the same organization is not used by `speechrelay-app`
  and was not touched. Point-in-time history is **6 hours** (free plan), and
  the owner accepts that with no other backup until launch (DECISIONS
  2026-09-30). The key store and the usage journals get no new backup either
  (owner, session 26): their restore path is recovery from the database and
  what was uploaded (core `docs/RESTORE.md`, #45 closed in session 27), and the
  storage account stays LRS until launch. The `apikeys` table has no soft
  delete or versioning; the `usage` journals have blob versioning and 7-day
  soft delete; the template declares both, so a redeploy recreates them. Any further Neon action needs a new grant. The API key stays in
  `~/.config/speechrelay/neon` (mode 600; the API needs `org_id`).
- **Still an explicit ask:** Vercel paid tiers, Neon, DNS writes and any other
  spending. The 2026-09-07 DMARC authorization covered the `_dmarc` TXT record
  only. (DECISIONS: "Standing authorizations for future sessions"; "2026-09-07,
  owner decisions taken at the end of the sixth session")
- **Production Neon migrations need authorization.** Never run `pnpm db:migrate`
  against production on your own; `speechrelay-control/.claude/settings.json`
  denies it so the question has to be asked. **Production is level with the
  code**: `0000`–`0013` were applied by the authorized migration on 2026-09-19,
  after unapplied migrations were found to have broken the playground for every
  user (#198); `0014` (the waitlist's `name` and `organization`) was applied on
  2026-09-22 (#155); and `0015` (the #215 continuation tables
  `content_scan_progress` and `content_scan_retry`) was applied on 2026-09-23
  before the code that expects it was pushed. Direct inspection then reported
  sixteen applied entries. `0016_key_projections` (#217's fence table) was
  applied on 2026-09-26 (seventeen entries, 88 rows backfilled) before its
  schema commit was pushed. Apply a migration before pushing the code that
  expects it: `/api/health` returns 503 whenever the database is behind the
  journal. None of these enabled storage, which is still held by the
  `store_content` scope; #107 is unchanged. Each migration was authorized
  separately. (DECISIONS: "2026-09-18 — The playground was broken by unapplied
  migrations"; "2026-09-19 — The account-deletion migration is approved, and the
  home hero is Direction A"; "2026-09-22 — The waitlist collects name and
  email, and migration 0014 is live"; "2026-09-23 — Migration 0015 is
  authorized ahead of the #215 checkpoint"; "2026-09-26 — Migration 0016
  (`key_projections`) is authorized (#217)")
- **#217 cutover (owner, 2026-09-26):** step 3a is authorized (scope
  `DATABASE_URL` and `KEYSTORE_*` on `speechrelay-app` to Production only and
  delete the preview deployments carrying them), and one bounded read-only
  scan of the production key table whose findings may be revoked (Merge of
  `revoked_at` only). Nothing else in Vercel or the store. **Never roll
  control production back to a deployment older than the fence deployment
  `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`).** (DECISIONS: "2026-09-26 —
  #217's cutover: variable scopes narrowed, one scan with revocation; #93
  stays parked") Step 3a and the first scan are done (2026-09-26, session 17).
  **A second scan on the same terms is authorized, and the nine stale
  `active` projections with no store row are revoked through the fence**
  (nine Merges of `revoked_at`). (DECISIONS: "2026-09-27 — #217's second
  scan, the nine stale keys, and N3 precision before rollout") **Both were
  used in session 18 and the cutover is recorded** (nine revoked, the scan
  complete with no live orphan, missing 0, drift 0); no further scan or store
  write is authorized.
- **HEAT4 + N3 is the served default (owner, 2026-09-27, #251).** The worker
  defaults to the HEAT4 engine: released N3 fp32 at 800 ms, the HEAT4 ASR in
  int8 (a pre-quantized artifact), up to eight speakers with four
  recognized at once, one session per worker (two workers per VM since #259,
  below), MT only. The playground asks for eight (control
  `PLAYGROUND_SPEAKERS`, play `NEXT_PUBLIC_PLAYGROUND_MAX_SPEAKERS`, both
  default 8). A worker on the old `dicon` engine refuses a `speakers_8`
  grant, so a rollback sets both variables to 2 first. (DECISIONS: "2026-09-27 — HEAT4 with N3 is the served default…";
  "2026-09-27 — HEAT4 ships as a pre-quantized int8 artifact…") **On the
  fleet since 2026-09-27** (session 18): image `cuk`, bundle
  `dicon-serve/2026-09-27-heat4-amd64` with `heat4_int8/`, one 16-core worker
  per VM, the template's defaults; `asrEngine=dicon` with 2×8 and a 2-speaker
  cap is the rollback (`OPERATING_WINDOW.md`), after setting control and play
  to two speakers. Overlapping speech shows as side-by-side lanes (owner, #252;
  play `6ed35e8`, not yet seen in a live session). **SpeechRelay stays on CPU
  (owner, 2026-09-27, #256):** one A40 on the cluster carried four sessions
  flat, but at Azure list prices a GPU costs more per session than the CPU VM;
  no Azure GPU use without a new decision. **N3 stays fp32 (owner, 2026-09-28,
  #255 closed).** The `centralindia` regional quota is 20 vCPUs,
  which fits one 16-core worker beside ingress: one playground session at a
  time. (DECISIONS: "2026-09-27 — SpeechRelay stays on CPU…")
  **The optimised CPU pipeline is served (owner, 2026-09-28; #258, #259):**
  image `cun` from core `28da53e`, deployment `sr259-cun`: dense N3 CPU
  attention, cached ASR positions, logits argmax, the label loop's CPU exit,
  early full-cohort collection, HEAT4 N3 FIFO 192 / update 200. On the fleet
  (DECISIONS: "2026-09-28 — The optimised CPU pipeline ships, with FIFO
  192…") **Two HEAT4 sessions per VM are served since 2026-09-28 (#259):**
  two 8-core workers per F16als_v6, one session each, N3 fp32 (owner goal
  "two sessions per vm heat4 and n3, f32 if possible"; conditional approval
  of 2×8). Image `cup` (core `1cdc2ba`), deployment `sr259-2x8-cup`, template
  defaults `workersPerVm=2`, `workerCores=8` (core `247ef37`). Fleet test:
  two concurrent 600 s sessions flat (slope ±0.0001 s/s, p99 ≤1.11 s, 42–43%
  headroom; AZURE_VALIDATION §37). Two sessions sharing one 16-core worker
  fell behind, which is why the worker refuses that. Rollback: `cun` as one
  16-core worker, then `cum`, `cuk` (OPERATING_WINDOW). **Since 2026-09-28
  (#82, closed) the fleet runs image `cuq` (core `2872cfc`, deployment
  `sr82-cuq`, the template default):** nginx shares its `least_conn` counters
  in a zone, and a full worker refuses the ingress's marked `/v1/stream`
  upgrade with 503 so nginx tries the other worker; the unmarked last try
  still gives the client `overload` and 1013. `cup` is its rollback. **Two
  concurrent 3600 s sessions on 2×8 pass every gate (#261 closed
  2026-09-28)** with the client on a compute node: lag p50 0.69 s, slope
  +0.00002 s/s, no stall over 5 s, #245's word rule in every bucket
  (workspace `docs/planning/2026-09-29/soak-261/`). The first run's 17–29 s
  stalls (client on the login node) did not recur. **Since 2026-09-28
  (#265 closed) the fleet runs image `cur` (core `c1d8520`, deployment
  `sr265-cur`, the template default):** the ship units no longer import the
  model stack, and worker 0 no longer bumps at ship runs (585–650 ms against
  1.5–2.4 s on `cuq`; AZURE_VALIDATION §40). `cuq` is its rollback. **Since 2026-09-29 (#268 closed) the fleet runs
  image `cus` (core `69c0ed4`, deployment `sr268-cus`, the template
  default):** stored sessions keep the conversation's turns
  (AZURE_VALIDATION §41). **Since 2026-09-30 (#271 closed) the fleet runs
  image `cuv` (core `dbfe581`, deployment `sr271-cuv`, the template
  default):** each stored turn also carries its words' spoken span
  (AZURE_VALIDATION §42). **Since 2026-09-30 (#274, #275 closed) the fleet
  runs image `cux` (core `c3244ca`, deployment `sr275-cux`, the template
  default):** a HEAT4 speaker's last word is published about a second after
  they stop, and `dicon-spool-flush.service` ships recordings and usage at
  shutdown, so a close or scale-in loses no recording (AZURE_VALIDATION §43).
  `cuv` is its rollback, but only with its own template (core `1788a25`):
  it has no `ship --wait`, so this template's flush fails on it.
  (DECISIONS: "2026-09-28 — Two HEAT4 sessions per VM is the goal…"; "N3
  stays fp32; two 8-core HEAT4 workers per VM may be served…")
- **The #43 activation grant was one-off:** run the identity script and dispatch
  the publish job once. Both are done. (DECISIONS: "2026-09-17 — #43: the owner
  authorizes the orchestrator to run the activation script")
- **Never ask for a credential in chat or issues, and never print or copy one**,
  nor any Azure subscription, tenant or client ID, even though Actions logs show
  them.

- **Use GitHub Actions sparingly (owner, 2026-09-23).** The account is on
  GitHub Pro and the minutes are metered; the 2,000 free minutes ran out in
  September, mostly from one push per commit (dicon_serve 214 CI runs in 30
  days, control 97) and a Dependency audit on every push. Since then CI runs
  only on pushes to `main` and on pull requests, a newer push cancels an older
  run, site jobs time out after 15 minutes, and the audit runs weekly or when
  `package.json` or the lockfile changes. Sessions push each repository once
  per finished task and the workspace once per session. After a blocked
  spell, one CI run per repository on its `main` HEAD covers the earlier SHAs. (DECISIONS: "2026-09-23 — GitHub Actions runs are rationed")

## Decisions already made — do not re-open

**Session workflow**

- Each handoff names at least 3 tasks when the work is big, 4 when medium and
  5 when small (owner, 2026-09-25, replacing "2 to 5"); the workspace doctor
  enforces 3–5. Owner questions come after the session's work and before the
  handoff, each with a recommended option. Silence is not approval.
  (DECISIONS: "2026-09-25 — Each handoff names three to five tasks, by size";
  "Session size and question timing (owner, 2026-09-15, during #103)")
- **Agents run every live check a test account can drive (owner,
  2026-09-25)**, with the `live-checks` skill (`live.mjs`, `fleet.sh`) and the
  two test-login users, and never ask the owner to click through one. Only a
  third-party screen no test account passes (Google's or GitHub's own page) is
  out of reach; drive everything up to it and from its stored callback on.
  (DECISIONS: "2026-09-25 — Agents run live checks themselves…")
- Tests cover real behaviour and failure modes, not every line; concise code and
  tests, no bloat. (DECISIONS: "Tests and code style (owner, 2026-09-15, during
  #103)")
- Any coding agent may run a session; durable state is Markdown, issues, git and
  check records; delegation is optional. (DECISIONS: "2026-09-15 — reusable
  kickoff and owner decisions at session closeout")
- **Routine UI acceptance may be delegated (owner, 2026-09-22).** Agents may
  complete routine UI acceptance after recording and inspecting screenshots at
  375, 768 and 1440px and keyboard/focus checks; the orchestrator reviews the
  evidence and updates the central issue. Brand changes, legal wording,
  storage/access activation and explicitly required live-account checks keep
  their owner gates, and fixture evidence is never live integration proof.
  (DECISIONS: "Owner decision — 2026-09-22: delegate routine UI acceptance".)

**Launch, legal and retention**

- The launch is the free sign-in playground. The launch bar is exactly #99's
  storage working end to end plus the legal rewrite live; #91, #9, #49, #48 and
  capacity evidence are not gates. Paid API opens later. (DECISIONS: "Launch
  scope: the free playground only"; "2026-09-07, owner decisions taken at the
  end of the sixth session")
- The assistant drafts the legal rewrite, the owner edits it, and it lands as
  #99's final commit, after storage works, together with the contract change
  that issues `store_content` to playground grants. The rewrite must carry the
  consent language. (DECISIONS: "Four owner decisions closing out the fifth
  session (2026-09-07)"; "2026-09-07, owner decisions taken at the end of the
  sixth session")
- Retention: choices Off / 7 / 30 / 90 days, never free-form; playground
  defaults ON at 30 days, API OFF per project; cap 90 days. Every published
  duration changes in one commit or none. (DECISIONS: "Retention cap raised to
  90 days, superseding the 24-hour / 7-day durations (#99, owner, 2026-09-07)")
- Retention is enforced by one daily Vercel Cron in `speechrelay-app`, guarded
  by `CRON_SECRET`. (DECISIONS: "Retention is enforced by one daily Vercel Cron
  (owner, 2026-09-15, for #106)")
- "We store no audio" is held by the `store_content` scope, which no issued key
  carries and which fails closed for an unrestricted key; content recording
  itself is wired. (DECISIONS: "2026-09-07, sixth session — storage, the
  fail-closed content gate, and the image that was never built")
- Account-content erasure removes playground history only; API project content
  stays with the organization. (DECISIONS: "Account-content erasure covers
  playground history only (owner, 2026-09-15, for #104)")
- Storage ownership follows the manifest `surface` scope, not `project_id`.
  (DECISIONS: "Storage ownership follows a surface scope, not project_id (#103,
  2026-09-15)")
- Physical deletion is a durable retried `content_deletions` intent.
  (DECISIONS: "Physical content deletion is a durable, retried intent (#104,
  2026-09-15)")
- Audio downloads through a 60-second user delegation SAS redirect; never
  proxied. (DECISIONS: "Audio download is a 60-second user delegation SAS
  redirect (#105, 2026-09-15)")
- Ingestion is sync-on-view: the control plane reads Blob with a scoped
  identity; the worker never gets database access. (DECISIONS: "2026-09-07,
  owner decisions taken at the end of the sixth session"; "Sync-on-view is the
  ingestion seam, and it reads only the caller's own prefixes")
- A playground attempt the fleet refuses before any audio is transcribed does
  not use up a free session; the release happens in `reconcileLedger`. A session
  that transcribes still costs one grant. Built as a `released` grant state,
  re-derived every pass, counted out of the daily limit once the token has
  expired; play stops offering "Try again" after three refused presses (#154,
  control `cf6d629`, play `44531a4`; verified live 2026-09-25, including a
  grant refused `overload` at capacity). (DECISIONS: "2026-09-17 — A refused
  playground session is free; the owner checks signed-in flows live")
- Signed-in playground flows are checked live by the agent as the test-login
  users (superseding "the owner checks signed-in flows live" of 2026-09-17;
  DECISIONS 2026-09-25); e2e fixtures still come first.
- Playground copy sets no timeframe for capacity and promises no wait: the
  at-capacity state says the session was not started and capacity is limited;
  the www note says a session may be refused. (DECISIONS: "2026-09-17 — The
  at-capacity copy sets no timeframe, and nothing promises a wait")
- Every UI or UX task uses the design skills that fit it and names them in its
  issue (`frontend-design`, `design`, `dataviz`, `svg-design` from
  `tryopendata/skills`), and a visual change is checked in screenshots at 375,
  768 and 1440px. The identity is picked by the owner from three directions
  (#166, #195). (DECISIONS: "2026-09-18 — API keys wait for the API, docs
  search waits for more pages, and identity comes next")
- While the API is not open, the dashboard offers no API key issuance: the
  panel says so, links to the waitlist, and the key route refuses issuance
  server-side (#190). The docs site gets no search until it is much larger
  (#194, closed). (Same DECISIONS entry.)
- Fonts: a self-hosted open-licence typeface, committed and served from each
  site's own origin, is allowed; third-party fonts are not. The chosen faces are
  Source Serif 4, IBM Plex Sans and IBM Plex Mono, all SIL Open Font License.
  (DECISIONS: "2026-09-18 — A self-hosted open-licence typeface is allowed; the
  account journey goes first"; "2026-09-18 — The identity is Transcript")
- **The identity is "Transcript"** (owner, 2026-09-18, from three directions):
  paper and ink, Source Serif 4 for the text the product produces, IBM Plex Sans
  and Mono around it, one forest green for "act", one red for "capturing", rules
  and indents instead of cards, and a mark of four transcript turns. Two modes:
  paper for `speechrelay-www` and `speechrelay-docs`, ink for `speechrelay-play`
  and `speechrelay-control`. Sheet and measured contrast:
  <https://claude.ai/artifact/J6q24Y6zYFw9FT22tmzGbT>. (DECISIONS: "2026-09-18 —
  The identity is Transcript, and the design plans for one to eight speakers")
- **The design plans for one to eight speakers per audio**, so nothing visual
  may encode two: the speaker set is eight colours per mode, all AA, and every
  turn carries the speaker's name beside its coloured rule. Since 2026-09-27
  the playground handles up to eight, four at a time (HEAT4); words the worker
  cannot attribute show as "Unknown speaker" with a neutral rule. (Same
  DECISIONS entry.)
- `src/design/DESIGN_PRINCIPLES.md` is the written standard for front-end work
  in all five repositories, required by each `AGENTS.md` and vendored with the
  rest of the design system (#168, www `fd52d12`).
- **The Transcript tokens are live in all five repositories** (#166, www
  `c6b6edb`). `tokens.css` carries both modes: paper on `:root` is the default
  for `speechrelay-www` and `speechrelay-docs`; `speechrelay-play` and
  `speechrelay-control` set `data-mode="ink"` on `<html>`. Every token name has
  the same job in both, so no page module branches on the mode, and a change to
  either mode is checked in both. Source Serif 4, IBM Plex Sans and IBM Plex
  Mono are committed in `src/design/` as Latin subsets with their SIL Open Font
  License notices and served same-origin. Every colour ratio is measured and
  re-checked by `speechrelay-www/tests/contrast.test.ts`; never write one by
  hand. (DECISIONS: "2026-09-18 — The Transcript tokens landed, and two drawn
  colours failed measurement")
- **One type progression and one page column** (#113, #114, www `66a3a77`,
  re-pinned in the four consumers). Heading sizes step by 1.25 above
  `--text-base` with a fluid `--text-display`; weight, tracking and leading are
  tokens. `--layout-page` is `var(--measure)` (68ch) on paper surfaces and
  `--layout-wide` (80rem) on the ink app surfaces, and the chrome and `main`
  both use it, so a page-level width or `font-size` outside the tokens is a
  defect, not a local choice. The home page keeps the column too: its hero
  stays a stack (owner, 2026-10-05, #304 closed; renders in workspace
  `docs/planning/2026-10-05/home-304/`).
- **The pill button is retired and the identity is complete** (#195, #152,
  #192; www `01fb69a`, re-pinned in all four consumers). `--radius-pill` and
  `--color-highlight` no longer exist. A control takes `--control-radius` and
  `--control-height`, its edge takes `--color-control-border`, its focus takes
  `--focus-ring` at `--focus-ring-offset`, and nothing else sets a radius on a
  control. States are `--color-success`, `--color-danger` and `--color-info`,
  each with an ink and one job; `--color-live` stays the session state and is
  never an error. The control contract is written in `DESIGN_PRINCIPLES.md` and
  implemented on `.button` and `.buttonSecondary`. The mark is `SiteMark` in
  `site-chrome.tsx` — changing its drawing goes back to the owner. Icons are on
  all five sites and share cards on www, docs and play only; control is
  `noindex` and takes icons alone. (DECISIONS: "2026-09-18 — The pill button is
  retired, and the mark goes before the home page"; "2026-09-18 — The identity
  is finished")
- **`www.speechrelay.online` is the canonical host** (owner, 2026-09-18, #126),
  and the links that matter use it: `SITE_ORIGIN`, the sitemap, the canonical
  links, the share cards and the shared header's lockup. The apex still answers;
  `speechrelay-control`'s sign-in page still links it for Privacy, Terms and the
  product home. (DECISIONS: "2026-09-18 — The home page replays a recorded
  transcript, and www is the canonical host")
- **The shared illustration is a compact authored demo** (owner, 2026-09-22,
  #222): a short question and simultaneous replies, named speaker waveforms,
  streaming words and playback control. This replaces the long six-turn #214/#220
  treatment at the owner's request. Keep complete static fallback and Transcript
  identity. Marketing may illustrate three
  speakers. The 2026-09-23 #223 direction removes the visible “Speech to text Demo”
  and “Free playground: two speakers” labels, and adds self-hosted synthetic
  voices with timed words, preloading, initial mute, sound and replay controls.
  The owner selected Café, removed “Together”, and requested longer replies
  with substantial but incomplete overlap: stagger both starts and finishes.
  Final publication is authorized without another selection question (#223). (DECISIONS: compact-example and audio directions.) **Since #331 (speechrelay-www `5a1a19e`) there is
  one example everywhere:** Mara, Jon and Noor, one cue set and one
  three-voice recording, `public/audio/conversation-cafe.mp3`, served by www
  and play (owner, DECISIONS 2026-10-05). The component takes no variant.
- #108's browser review happens during #107's signed-in verification.
  (DECISIONS: "#108 browser review happens during #107 (owner, 2026-09-15)")
- Stripe (#28), the Visual Studio Azure subscription (#9) and Vercel Hobby
  (#91) stay as they are. (DECISIONS: "Launch scope: the free playground only")
- GitHub branch protection is not enabled (private repos need a paid plan);
  accepted, CI runs on every push, do not spend to fix it. (DECISIONS:
  "2026-09-07 — GitHub branch protection is not enabled")

**Worker, contract and CI**

- CI publishes the worker image to ACR by digest through a GitHub-OIDC Azure app
  with no stored secret; the publish job runs only on `workflow_dispatch` with
  `publish=true`; deployment stays manual. (DECISIONS: "2026-09-16 — #43: CI
  publishes the worker image to ACR via a federated identity"; "#43 CI/CD: build
  and publish only")
- `dicon_serve` supplies `contracts/v1/`; `speechrelay-control` and
  `speechrelay-play` vendor `metadata.json` and `speechrelay-contracts.json`
  byte-identically and are updated in the same change. `supplier_git_revision`
  names the parent of the fixture's commit. The vendored keystore differing from
  `keystore.py` at byte 1 is correct. (DECISIONS: "This repository is the
  contract's supplier, not its consumer (#87, 2026-09-06)"; "A consumer's pinned
  contract must be compared to the supplier's, not only to itself (#98,
  2026-09-06)")
- Playground entitlements are scope names in `KeyRecord.scopes`; empty scopes
  stay unrestricted; `auto` counts as four speakers; a malformed `speakers_*`
  fails closed. (DECISIONS: "Playground entitlements are scope names, not
  KeyRecord fields (#87, 2026-09-06)")
- An ownership refusal is byte-for-byte indistinguishable from an unknown
  session, with the owner check before the already-connected check. (DECISIONS:
  "A session id is not a bearer token, and a refusal must not say so (#87,
  2026-09-06)")
- A playground grant reserves its unredeemed remainder when issued; NULL
  `expires_at` counts as past. The key record is written after the database
  commit. (DECISIONS: "A playground grant reserves its allowance the moment it
  is issued (#29, 2026-09-06)"; "Issue the key record after the commit, never
  inside it — owner, 2026-09-06 (#29)")
- `signIn` is false for a spent or throttled allowance; results survive every
  terminal screen; `quota.warning`'s `grace_audio_seconds` is the absolute
  cancel threshold. (DECISIONS: "A spent allowance is never a sign-in prompt
  (#89, 2026-09-06)"; "Preserved results are gated on having results, not on
  the phase (#89, 2026-09-06)")
- The playground never reconnects by itself: "Try again" resets to idle and a
  new capture needs a fresh "Start microphone". (DECISIONS: "2026-09-07 — The
  playground does not reconnect by itself (#88)")
- The failed-auth throttle is per host with `DICON_AUTH_THROTTLE_DIR`, per
  process without it, never fleet-wide, and fails open. (DECISIONS: "The
  failed-auth throttle bucket is shared per host, not per process (#80,
  2026-09-07)")
- Control's rate limiter is a Postgres counter on a salted per-bucket hash in
  `rate_limit_hits` (seeded salt, one-hour retention on the write path);
  `playground_attempts` stays anonymous; an address-less caller is refused.
  (DECISIONS: "The rate limit is a Postgres counter on a salted hash in its own
  table (#73, 2026-09-07)"; "2026-09-16 — #73: an address-less caller stays
  fail-closed") Each decision takes a transaction-scoped advisory lock on
  the bucket's salted hash first, so concurrent requests from one address
  cannot pass the limit (#286, control `648ae7a`, proven on a real
  two-connection Postgres).
- `dicon_serve` is `ruff format` clean with two exclusions (`encoder.py`,
  `keystore.py`). (DECISIONS: "The repository is `ruff format` clean, with two
  named exclusions (#95, 2026-09-06)")
- **Content deletion keeps the manifest first (#288, dicon_serve `a2af735`).**
  Control's sync-on-view treats a manifest as a whole recording, so `content
  delete` removes it first; a selected delete also removes leaves left with no
  manifest, only at `<prefix>/<tier>/<owner>/<session>` matching the
  selection. `content reap` (a scan) never touches manifest-less leaves.
- **The documented run commands start HEAT4 (#289, dicon_serve `06c7c87`).**
  README, `compose.yaml` and the docker examples set `DICON_HEAT4_ARTIFACT` and
  one session per worker, and name `DICON_ASR_ENGINE=dicon` as the rollback;
  `tests/test_run_instructions.py` builds the real config from them. The
  old-engine benchmark and smoke harnesses set `DICON_ASR_ENGINE=dicon`
  themselves, checked by the same test (#318, dicon_serve `113ab09`).
- Check receipts exist in all six repositories, in two deliberately different
  formats. (DECISIONS: "The check receipt now has a producer in all six
  repositories (#97, 2026-09-06)")

**Accuracy**

- No MT or TS accuracy claim may be made for AMD hosts (every serving host):
  MT failed non-inferiority (+0.173 pp), TS failed too (+0.274 pp, `ACCURACY.md`
  §9d). #59 closed because the measurement is complete, not because it passed.
  (DECISIONS: "MT accuracy on AMD FAILED its non-inferiority gate — no MT claim
  may be made for AMD hosts (SR-091, #59, 2026-08-24)"; "2026-09-07 — TS
  accuracy on AMD also failed, and #59 closed on completeness")
- The TS evidence gate is one definition, `ceil(min_seconds × 12.5)` active
  frames in a rolling double-length window (13-in-26), in
  `dicon_serve/service/target_evidence.py`. (DECISIONS: "The TS evidence gate is
  one definition: rolling 13-in-26 (#111, 2026-09-15)")
- The gate stays `0.5` / `13`; the conditional `0.8 / 13` is dropped because the
  gate is not the meeting-domain lever. (DECISIONS: "2026-09-16 — the TS
  admission gate is not the meeting-domain lever; `0.8 / 13` dropped")
- Real-domain TS measurement uses one harness on AMI-SDM and NOTSOFAR ≤4
  speakers, reported per corpus. (DECISIONS: "The real-domain TS admission
  measurement uses both corpora (#78, owner, 2026-09-15)")
- **Publish no capacity or session-length figure (owner, 2026-09-25).** #52
  closed as measured; #53 closed 2026-09-25 (session 11) after four concurrent
  3600 s two-speaker sessions passed on `cuj` in one window (lag and memory
  flat, the #245 speaker rule passing in every session; workspace
  `docs/planning/2026-09-25/soak-53/`). Public copy stays qualitative.
  (DECISIONS: "2026-09-25 — #41 gets a free monitor…"; "2026-09-25 — #41's
  monitor is live…")
- **Long sessions: one production soak passes (2026-09-25, #245 closed).**
  With image `cuj` a 3600 s two-speaker soak through `api.speechrelay.online`
  kept the second speaker at 396–521 words per 5 minutes from minute 25, under
  a new label `speaker_2` when Sortformer moves it; lag flat. One clip, one
  run: evidence, not a published long-session figure. Four two-speaker
  sessions per `F16als_v6` held flat on three machines (#52), also evidence
  only.
- **HEAT4's matched quality gate stays parked (owner, 2026-10-05, #280).**
  No quality or "no worse" claim is planned, so the gate is not run; the
  eight-speaker wording stays a capability statement. (DECISIONS:
  "2026-10-05 — #280's quality gate stays parked…")
- #112 is closed as measured/no-build: the whole-meeting voice check separates,
  the causal one at lock time does not, and reject-on-ambiguity and cache
  profile are refuted. (DECISIONS: "2026-09-16 — #112: the causal voice check
  fails; the build is stopped")

**Front ends and mail**

- **www and docs say the playground handles up to eight speakers per session,
  four at a time, and the planned API price covers every speaker count up to
  eight** (#253, owner 2026-09-27; www `e96e125`/`bf8541a`, docs
  `5dabc14`/`2f74f03`). No paid playground upgrade is promised. The docs
  protocol pages give speaker scopes, counts and modes per engine, transcribed
  from core `docs/API.md` (#257; core `20a0621`, docs `e581f2a`).
- **English only is stated where a visitor decides to try (#309).** www's
  playground note (home and pricing, `PLAYGROUND_CTA.note`) says "English
  speech only."; play's Prepare intro ends "Speech is transcribed in English
  only." (`LANGUAGE_NOTE`), outside the word-for-word consent paragraph
  (speechrelay-www `ea1b31e`, speechrelay-play `d0c05a4`; DECISIONS
  2026-09-25 for the fact).
- **The docs Quickstart's examples keep the input limits and fail loudly
  (session 34).** The browser helper's `transcribePcm` sends at most one
  second per message and stays at most two seconds ahead of the audio;
  `sendAudio` refuses more than 32000 samples (#307). The WAV script exits 1
  on any ending but `session.completed` `end_of_stream`, with its own 15 s and
  30 s waits (#308). Both are tested from the displayed source
  (speechrelay-docs `b182bce`, `b507729`).
- The waitlist collects a name (required), an email (required) and an
  organization (optional) into `api_access_waitlist`; the page promises no
  date, no position and no reply, and the owner reviews or exports the rows
  when access opens. (DECISIONS: "2026-09-22 — The waitlist collects name and
  email, and migration 0014 is live (#155)") **A submission is bounded (#293,
  speechrelay-www `cccc409`):** 15 s for the request and the error body, one
  in flight, the values kept; no answer is an `unknown` result in the info
  tone ("may or may not be recorded… Submitting again is safe"), never a
  failed signup, which rests on control's upsert on the email key.
- `speechrelay-www/src/design/` is the one design system, vendored into the
  other four; copies are now pinned to a supplier commit with
  `scripts/vendor-pin.mjs` (`check`/`update --supplier ../speechrelay-www`,
  `rehash` in the supplier). The shared header links only surfaces that resolve
  (`status` is `live: false`), and content-policy tests assert the origin of
  absolute URLs. (DECISIONS: "One design system, vendored byte-for-byte, and
  Status is not linked (#100, 2026-09-07)"; the `vendor-pin.mjs` mechanism,
  `speechrelay-www` `f0cae6f`/`484f18d`, has no entry of its own.)
- **Motion, route states and the browser colour contract live in the shared
  design system.** Duration and easing are `--duration-fast`,
  `--duration-base` and `--ease-standard`; transitions are spent only on a
  control or link answering an action, and one guard in `base.css` collapses
  every animation and transition under `prefers-reduced-motion`. A
  `forced-colors: active` block keeps edges and the focus ring, and a print
  block serves the docs and legal pages (white sheet, chrome hidden, external
  addresses printed). Every deployed site has a branded `not-found.tsx` and
  `error.tsx` inside the shared chrome, and control also has
  `dashboard/loading.tsx` and `dashboard/error.tsx`. Each layout emits
  `theme-color` and `color-scheme` from its mode's `--color-bg`, and a per-repo
  test compares the two. (#167, #193; www `1ca0fa9`, re-pinned docs `619fb8a`,
  play `e385a5d`, control `8f093a7`, status `55abbb1`.)
- **The shared header and footer group the product destinations (Product,
  Pricing, Playground, Docs) apart from access (Sign in, or the signed-in
  account); Dashboard is access, not a destination.** At 48rem and below they
  fold behind one labelled `Menu` disclosure: Escape closes it from anywhere and
  returns focus to the button, and nothing moves under `prefers-reduced-motion`.
  Every consumer footer passes the shared `LEGAL_LINKS`, which point at the
  published Privacy and Terms pages on the canonical www host. (#179, #177; www
  `2e89e87`, re-pinned in control `ad25c61`, play `e26484f`, docs `fd83de4`,
  status `57aa7f1`.)
- **A new account's organization is named "Personal" and its project
  "Default"; the email local part names only the slug, which is never shown.**
  A first authenticated view with no organization retries provisioning once on
  `/dashboard` and `/dashboard/usage`, then renders a recoverable state
  (what is missing, Try again, `contact@speechrelay.online`) instead of
  throwing; provisioning is idempotent per user. (#138, #189; control
  `132e31f`, play `81ebd2c`.) **The overview leads with the free product
  (#316, control `f3dee2d`):** Playground (allowance, Open the playground as
  the one primary action, none when spent), then Recordings (what the history
  setting does, Open recordings, Settings), then the API section (switchers,
  keys, usage link, closed notice and waitlist, or the Quickstart when access
  is open; old `?org=&project=` links unchanged). The allowance comes from
  `lib/playground-allowance.ts`, shared with `/api/playground/account`
  (`ledgerTotals`, read-only); an unreadable figure is never shown as a
  number.
- Every front end runs a "Dependency audit" workflow on push, pull request and
  weekly (Mondays 06:17 UTC) that fails on a high or critical advisory, and a
  Dependabot config with version-update PRs off and security updates grouped
  into one PR (#137). `play.speechrelay.online` lets crawlers index `/` only and
  has no sitemap (#145). (DECISIONS: "2026-09-17 — Dependency fixes push to
  `main`; the advisory audit runs weekly"; "2026-09-17 — The agent enables
  Dependabot; the playground's landing page is indexable") **One advisory is ignored (owner, 2026-10-05, #333):**
  GHSA-vfj7-8cjw-p6xm (`braces` <=3.0.3, no fixed version, lint tooling
  only) is in each front end's `pnpm.auditConfig.ignoreGhsas`, its reason
  beside the audit step in `.github/workflows/audit.yml`, and comes out when
  a fix ships (Dependabot keeps listing it). Next is 16.3.6 and
  `pnpm.overrides` hold `brace-expansion` at 1.1.21, 2.1.7 and 5.0.12
  (session 41). Every other high or critical still
  fails the audit. (DECISIONS: "2026-10-05 — Play's sign-in line…")
- The playground learns who is signed in only from control's read-only
  `GET /api/playground/account` (display name and provider, never the email; no
  token, grant or attempt row). Sign-in goes through control's parameter-free
  `/playground` route. Cross-origin redirects pass only through
  `allowedRedirect` (the app origin plus the exact `PLAYGROUND_ORIGIN`). The
  session cookie stays host-only. (#129, #170, #130; control `1d4c775`, play
  `9025b15`.)
- The playground's session states are its own. It says what it is checking
  before it says it is connecting; while streaming, one strip carries the state
  words, the elapsed `mm:ss` clock from the local clock and the meter, and on
  Finish the duration freezes into the result summary. A completed session that
  transcribed nothing reports "No speech was transcribed" with the microphone
  advice rather than a failure or a final-transcript claim; exports say "so
  far" while the text can still grow; a close code is a footnote behind plain
  recovery copy. (#174, #176, #188, play `fba9188`.)
- **One completeness answer for the screen and every export (session 29,
  play `a9c61cf`…`99d63b6`).** `Completeness` in `playground.tsx` is `so
  far`, `confirmed`, `ended early` or `unconfirmed`; anything but confirmed
  leads a copied or downloaded transcript with a "Note from SpeechRelay:"
  line (#297). The visitor's Stop is "Session stopped", never "Session
  complete". Every ending (completion, close, Stop, the 30 s finish timeout,
  a lost microphone) runs the shared teardown `cancelStartup`, which stops
  the tracks and moves to a new generation (#284). An input that ends before
  acceptance ends the attempt with no new token; during capture it runs the
  bounded Finish, titled "The microphone stopped" (#306). The leave warning
  compares the current export text with the text last exported (#290).
  Stop, the 30 s Finish timeout and both exports' note were seen live on
  2026-10-05 (#320, workspace `docs/planning/2026-10-05/live-evidence-320/`).
  The unmount teardown holds the first render's `cancelStartup` in `useState`
  as its effect dependency (#319, play `0b65617`); listing the per-render
  function would end a live session at its first re-render.
- **Cookieless visitor statistics are allowed on the four deployed sites
  (owner, 2026-10-04, #313).** Vercel Web Analytics only: first-party
  `/_vercel/insights/*`, no cookies, page views only, identifier paths
  shortened and query strings dropped, on the current Hobby plan. The
  approved Privacy Policy sentence is live on www (`acbda6f`). **Live since
  2026-10-05 (#313, session 37)** on all four projects: the shared
  `src/design/site-analytics.tsx` loads `/_vercel/insights/script.js` from the
  page's origin and its `beforeSend` keeps page views only, drops query
  strings and fragments, and shortens control's `src/lib/analytics.ts`
  routes (`/dashboard/sessions/[sessionId]`); a test fails if a dynamic page
  route is missing there. Do not switch to `@vercel/analytics` (its dev
  script is off-origin and its route field bypasses `beforeSend`). The CSP
  needed no change. Vercel adds the routes only at the first deployment after
  enabling, and the production script sends nothing from a headless or
  webdriver browser. Read page views with `vercel api
  "/v1/query/web-analytics/visits/aggregate?projectId=…&teamId=…&by=requestPath&since=…"`.
  Every other analytics, tracker, third-party script, custom event or
  off-origin call stays forbidden; each site's content-policy (control:
  analytics) test refuses another script. (DECISIONS: "2026-10-04 —
  Cookieless visitor statistics on all four sites…")
- A worker refusal that is not about capacity (`forbidden`, `validation`,
  `internal`) says the session did not start and nothing was recorded, and
  offers Try again only when the frame is `retryable` (#241, play `b1c86a2`).
  History reports each stored session's effective retention, the shorter of
  its stored period and the current setting, as the sweep does (#242,
  control `965b86f`). History serves first the keys that may have gained
  content since they were last listed, newest grant first, so a new session
  shows on the first load once uploaded (#243, control `fe7d1b7`).
- **Stored sessions read as transcripts (#267, closed 2026-09-28; control
  `6b22b18`…`4bd6e97`).** The session page leads with the audio player and
  the stored transcript as serif turns with the speaker's name, mark and
  colour rule, then downloads, details and Delete; the text download uses the
  same names (`Speaker 1`), never wire ids. Delete asks first everywhere and
  tells deleted, already deleted, refused and unconfirmed apart. History rows
  offer Open transcript, the downloads that exist (`has_audio`,
  `has_transcript` in `/api/sessions`) and Delete. Control's page CSP has
  `media-src` for the content account only (`AZURE_CONTENT_ACCOUNT`), and the
  player re-signs its 60-second audio link before a fetch once it is 50 s
  old. **Since #268/#270 (session 24; core `69c0ed4`, control `93ee96d`)**
  the worker also stores one `transcript.turn` line per turn at session end,
  built from the partials by play's own rule and positioned by their
  `audio_end_s`; control reads those in stored order and groups them with
  play's `groupTurns` rule into "Speaking at the same time" lanes, on the page
  and in the text download (live: the download, times removed, is
  byte-identical to the playground's own). Sessions stored before keep one
  block per speaker without times. **Since #271/#272 (session 25; core
  `dbfe581`, control `9651bf7`)** a HEAT4 turn also stores
  `speech_start_s`/`speech_end_s`, its words' session-time span, leaving out
  words HEAT4 held back from the speaker's previous turn (#274) when they lag
  the turn's median by more than 3 s; the wire is unchanged. Since image `cux`
  HEAT4 no longer holds them (#274), so the filter matters only for sessions
  stored before. Each timed turn's
  time on the session page is a button, "Play from 1:05, Speaker 2", that
  seeks the page player 0.3 s before `speech_start_s` (else `start_s`)
  through the player's own re-sign path; the owner accepted the stored value
  as HEAT4's own word time, which trails the audio by 0.14–0.51 s (DECISIONS
  2026-09-30).
- **History stays `complete` past its page cap (#269, control `30e6675`).**
  A view lists at most 9 keys (three per grant in 90 days, three per
  project); a key the cap cannot list is left finished, like one in its
  cooldown. Before the fix every view was `partial` from 12 keys.
- **The test-only login has two users (#244, control `0f8f001`).** No
  parameter signs in `test-login-user` (exempt, on
  `PLAYGROUND_UNLIMITED_ACCOUNTS`); `?user=limited` signs in
  `test-login-limited`, which must never be added to that list. Each is
  isolated, one live session each, fixed one-hour expiry. The limited user's
  lifetime allowance read 2100 s after session 9. (DECISIONS:
  "2026-09-25 — A non-exempt test login for allowance checks…")
- **A quota-bearing key has one live session per host (#246, dicon_serve
  `172af1a`, image `cuj`).** A second create is refused `overload` before
  audio, within a worker and across both containers (a per-key `flock` under
  `DICON_HOST_SLOT_DIR/keys/`). Keys without a quota and the fleet credential
  are unaffected; sockets on different VMs are not covered.
- The control sign-in panel keeps the full column width and centres its
  contents (owner, 2026-09-25; control `ffd240b`).
- DMARC is `p=reject` (applied 2026-09-07); SPF and the `api` CNAME were left
  alone. (DECISIONS: "2026-09-07, owner decisions taken at the end of the sixth
  session")

- **#99 and #87 closed 2026-09-28 on audited evidence.** #87's refusals and
  ownership checks were seen live on `cuq` over all three creation transports
  (workspace `docs/planning/2026-09-29/entitlements-87/`). #99's one residual,
  the blob-version cleanup behind "erased within 10 days", is #263 (observable
  from 2026-10-07).
- **The playground launch bar is met (2026-09-24):** storage is proven live
  and the owner-approved legal rewrite is published (www `e2fda34`, with
  control `8469af8` and play `9d1901d` for the consent lines). Its
  "erased within 10 days" rests on the lifecycle rule that deletes previous
  blob versions (dicon_serve `4eba944`); keep that rule whenever the
  lifecycle module changes. Governing law and a liability cap wait for the
  merchant of record. (DECISIONS: "2026-09-24 — The legal rewrite is
  approved and published…")
- **Alerts (#41): the free monitor is live (2026-09-25, session 11).** The
  Cloudflare Worker `speechrelay-monitor` (dicon_serve `deploy/monitor/`,
  `1ee85f7`) checks control's `/api/health` and `api` `/ready` every five
  minutes and mails the owner's verified Email Routing address from
  `monitor@speechrelay.online` only when a check turns down or recovers. `api`
  530 (window closed) is healthy; `api` answering an error while ingress is
  up but workers are gone is down, so scaling the workers in before ingress
  (as a drain check does) sends a real "api down" and then "api recovered".
  Free plan, no route, no `workers.dev` address; state in one SQLite Durable
  Object; each run logs one summary line (`wrangler tail`). Proven by a forced
  failure; the owner received both mails. A paid tier or a new account in the
  owner's name is still a question. (DECISIONS: "2026-09-25 — #41's monitor
  is live…")
- **#93 is parked (owner, 2026-09-25):** every session's closing questions
  carry a one-line reminder of #93 until the owner decides how to serve live
  traffic. (Same DECISIONS entry.)
- **#93: engineering go, launch not yet (2026-09-25, session 9).** Every
  acceptance item passed live on production (new account journey, record
  on/off, erasure, retention, cross-account at worker and control, allowance
  and concurrent replay, busy, offline, refused states, 3600 s soak). The
  owner answered "not yet" to the operating model and launch; both stay the
  owner's. Report: <https://claude.ai/artifact/N1Tzkb5yNbojowNoTfD4s6>,
  workspace `docs/planning/2026-09-25/launch-93/` and `rollout-245-246/`.
  Windows follow dicon_serve `docs/OPERATING_WINDOW.md`. (DECISIONS:
  "2026-09-25 — Agents run live checks themselves…")

## Corrections that prevent repeated work

- `service/server.py` already calls `content_config_from_env`; #83 is closed.
  Do not recreate closed #83–#86, #88–#90, #97, #98, #100, #101 or #105 from
  historical descriptions.
- `stored_sessions` has a sync-on-view writer. History is cursor-paginated in
  SQL (#109), superseding the old "`listSessions` filters in JS and slices to
  100" follow-up; sync work is capped per request.
- The rate limiter is Postgres-backed (#73). Do not bring back a module-level
  `Map`.
- The content blob identity `sr-content-control` exists with its roles
  (Data Reader and Contributor on `content`, Delegator at the account), and its
  five `AZURE_CONTENT_*` variables are set on `speechrelay-app`. Do not recreate
  it. (DECISIONS: "2026-09-07, the content blob identity — created, measured,
  and one scope widened")
- The #43 publish identity exists: Entra app with no secret, immutable
  main-branch federated credential, AcrPush plus Container Registry Tasks
  Contributor, and three repository variables. The script is idempotent; do not
  recreate the identity. First digest: run `35129930875`, source `c2dc37e`.
- "The sandbox blocks identity creation" was false on 2026-09-17: the host's
  `az` login worked. Check capability (`az account show`) before trusting a
  recorded blocker.
- Upload, history, transcript download, SAS audio, delete and Off are proven
  live (#107, 2026-09-24). Retention deletion is observed at the product level
  (2026-09-26, #99): sessions of a user set to Off stayed gone after the user
  went back to 30 days. Whether the cron or sync-on-view recorded it is not
  established; since control `42f8ff0` the cron logs `retention_sweep.done`
  counts. History hides a session the moment its effective retention is 0, so
  an empty list alone never proves a deletion.
- **A scale-in drains first (#92, 2026-09-25).** `drain-dicon` runs before the
  worker goes: an open session gets `drain.notice`, then about 45 s later
  `session.completed` `cancelled` and a close (1013 after `not_ready` to an API
  client in session 10; 1001 with no error frame to the browser in session
  11). Since play `91f645c` (#247, verified live) the page warns at the
  notice and titles a completion whose `reason` is not `end_of_stream`
  "Session ended early"; visitor copy never says "fleet".
- History and session detail are verified live (#108, #172 closed
  2026-09-25); history rows render times through `LocalTime` and lengths
  through `durationLabel` (control `321a03c`, `a1f1afa`).
- #78 has two curves that disagree: Libri2Mix (§9f) is gate-sensitive, meetings
  (§9g) are not. Do not quote the Libri2Mix curve for meetings.
  `result-11247.json` still carries a superseded cumulative-13 summary.
- Do not propose an embedding or voice-check stage as new, and do not quote the
  §9j cosine as a serving default: embedding matchers were rejected on
  Libri2Mix, and the causal form failed (§9k).
- The canonical-gate Libri2Mix cpWER is measured: 25.20% micro / 27.29% macro
  (Slurm `11359`, clean `c87ac34`).
- All five front ends contain the shared design system. Status is an explicitly
  labelled placeholder, not an operational monitor.
- A single git commit cannot span repositories; #107 must coordinate worker,
  consumer and policy revisions, keeping legal publication last.
- The interaction-state evidence in #167 was partly stale when it was
  implemented: #152 and #179 had already defined the control and menu states,
  #195 had removed the underline-on-filled-button, #138 had replaced the
  dashboard's three bare throws with `AccountNotReady`, and #159 had removed
  its serial query chain. Do not rebuild those defects from the issue text.
- Email routing, DKIM (`cf2024-1`) and DMARC are done; do not re-open them.
- The control receipt can record `test: fail` from login-node load alone; CI on
  the same SHA is authoritative.
- All four front ends set security response headers, serve prerendered
  documents with `public, max-age=300, stale-while-revalidate=86400`, and keep
  every `speechrelay-app` response `private, no-store`; `pnpm check-bundle`
  guards first-load JavaScript against a committed per-route budget (#125,
  #160, #162). **The strict script CSP is enforced everywhere (#228, session
  12).** www, docs and play: a per-page CSP `<meta>` with the page's inline
  script hashes, written by the vendored `scripts/csp-hashes.mjs` acting as the
  build's Next adapter (`adapterPath`), which then calls Vercel's adapter; the
  directives are each repo's `csp-policy.mjs`. Control: the same policy with a
  per-request nonce from `src/proxy.ts`. No report-only header, no report
  endpoint. A cross-origin `fetch` a page makes must be in its `connect-src`
  (www names the app for the waitlist post; play names the app and worker).
- **The key store throws only `KeyStoreError`** (#217, control `6a19a1f`):
  operation, `classifyFailure` class and status, no cause, through `guarded`
  in `keystore/record.ts`. A new store method goes through `guarded`, and a new
  catch around one logs `classifyFailure`, never `describeError`. The bounded,
  read-only Table inventory is `scanKeyInventory` (#218, control `96396d5`); do
  not extend `TableKeyStore.list` for recovery work (its resume across calls
  is proven live, 2026-09-27). `attributeInventory`
  (control `dfad728`) labels entries known / project-only orphan / unmanaged
  from `api_keys` and `playground_grants` only. The one authorized live scan is
  spent (2026-09-25: 79 records, all expired playground or API credentials,
  none revoked, coverage complete). The second (2026-09-26, session 17)
  showed `checkDatabaseKeys` complete with drift 0, but the inventory could
  not resume across calls (Azure's continuation markers are opaque; fixed in
  control `3a628b9`). The second (2026-09-27, session 18) resumed across three
  calls and completed: 94 records, no live orphan, missing 0, drift 0. The
  connection-string check throws fixed text only (control `40615e6`).
  `checkDatabaseKeys` (control `b016526`) is the reverse check: live database
  keys with no stored credential, and `api_keys` revocations the store missed,
  claimed only from a complete scan it runs itself after reading the database.
  A playground key has an `api_keys` row too; the grant decides its surface
  (control `e223fd7`, `docs/TRAPS.md`). #217's fence (`key_projections`,
  `createOnce`, revoke-only repair) is live and relied on since 2026-09-27.
  The repair revokes in the order it lists keys (longest due first) and a
  deletion whose store revocation failed is carried on by the daily sweep's
  finalization, which records the content intents itself (control `ea53dd6`,
  #218 closed). **Playground issuance serialises per identity (#29 closed
  2026-09-28):** on a real Postgres, two requests at once wait on the user
  row lock, or on the ledger `for update` without it, and never reserve past
  the lifetime or daily limit; with both locks removed the lifetime is
  overdrawn (workspace `docs/planning/2026-09-29/ledger-29/`). Redemption
  across worker VMs is #264. Issuance has no idempotency key yet (control `docs/TRAPS.md`;
  #262, blocked until API issuance opens). **#217 closed 2026-09-28** on
  real-Postgres evidence: a COMMIT the server refuses and a lost COMMIT
  acknowledgement never publish a key, and deletion and activation serialise
  on the user lock in both orders (workspace
  `docs/planning/2026-09-28/pg-217/`, a reusable `embedded-postgres` harness).
- The playground page is a server shell (`page.tsx`, `static-sections.tsx`)
  around the client island `playground.tsx`; `StreamSession`, `PcmResampler` and
  the worklet source load on the Start press (#151, play `f02dbfd`). Do not
  rebuild the old single-module page.
- The retention sweep keeps leased per-owner, per-tier progress in
  `content_scan_progress` (purpose `retention`) through `content-scan.ts`, the
  same module history uses; `content_sweep_state` is kept only for rollback
  (#216, control `ba783d1`). Do not bring back a single owner cursor.
- Session history is a list of rule-separated rows (`sessionRow` in
  `dashboard.module.css`), not a table (#224, control `9d460a8`).
- The control dashboard's key list is `KeyInventory` in `key-inventory.tsx`,
  one list of active and revoked keys with row-local actions; `KeyTable` no
  longer exists (#173, control `3b1ba2e`).
- **Control's request paths are bounded (session 30).** `getDb()` keeps one
  pool per process on `globalThis` (#285, control `bd96cd7`); every request
  path that deletes blobs, account deletion included, goes through
  `retryDeletionsBounded`, and there is no whole-prefix lister (#287, control
  `47ab57d`). The dashboard's history read and session DELETE race a 20 s
  client deadline, and `HistoryPanel` keeps confirmed-deleted sessions out
  of late reads (#291, #292, control `b788df5`). The first list is
  server-rendered, so a client stall can only hit Check again or Load
  older; a held Check again ended at 20.03 s live, list and focus kept
  (#320). A failed press says its one sentence ("Could not refresh session
  history. Showing the last loaded list.") in the status, with no repeating
  alert; an expired sign-in is left to the alert and its link (#322,
  speechrelay-control `e0211aa`, seen live). Do not reintroduce a pool
  per call or an unbounded deletion helper.
- **Dashboard downloads ask before they navigate (#299, control `46c5d5e`).**
  Every transcript and audio download link in the dashboard is
  `DownloadLink`; a plain anchor to `/api/sessions/<id>/download` replaces
  the page with JSON when it fails. Audio is read as the signed link through
  `?format=audio&link=1` (same 60-second single-blob SAS, never proxied); the
  player keeps the 303. The public waitlist and attempt routes read bodies
  with `readJsonObject` (#294, `9730ce3`). The usage page counts available
  quota from active keys only and never sums it across projects (#305,
  `3395dc2`).
- **The transcript reading surface (session 32; speechrelay-play `27d48fc`,
  `bed5c5f`, `5fe130e`).** A returning speaker's unfinished word holds an
  empty turn where it arrived and their next words fill it there (#295). A
  reader who scrolls back pauses the window at its first shown turn
  (`WindowStart`); `visibleConversation(state, 1500, start)` then runs
  forward under the same budget, and Jump to latest focuses the region
  (#296). Turn text in both repositories takes `overflow-wrap: anywhere`
  (#298;
  speechrelay-control `c3ccfc6`). #314 kept all three; play's e2e covers
  them. The paused window past 1500 words was seen live (#320). **The served
  HEAT4 engine never sends an open word** (`open_word: ""`,
  `dicon_serve/service/heat_engine.py:286`; 0 of 903 live partials), so
  #295's path runs only on the `dicon` rollback and its evidence is
  fixtures. The legend that explains slanted words appears only once an
  open word has been shown in the session, so HEAT4 never shows it (#321,
  speechrelay-play `9ee80ed`).
- **The playground is three views of one session (#314, play `355f81e`).**
  Prepare (idle, startup, refusals with no words), Live (streaming,
  finishing) and Result (done, unconfirmed, or any ending with words), set
  as `data-session-view` and styled from the server shell. Live is one
  session bar and a compact speaker key (the usual status spoken, detected
  and refused drawn); Result leads with the outcome, the storage note and
  the keep actions (Download primary when unrecorded, nothing filled when
  recorded), then the words, then Clear; the example is Prepare only and
  the help folds into "How the playground works". The column stays 47.5rem.
- **Recordings is the dashboard's name for saved sessions (#315).** Route
  `/dashboard/sessions` unchanged; nav Overview, Recordings, Usage,
  Settings, marked on a recording's page too. Rows say what was kept and
  "Available until" the server's effective `expires_at` (#312); a recording
  page puts Keep a copy (that date and the downloads) beside the player and
  transcript at 64rem+, and Back returns to the row (`#recording-<id>`, read
  after mount). The playground header carries Recordings for a signed-in
  visitor through the shared `AccountSignedIn` `links` (speechrelay-www
  `58f1745`, pinned in all four consumers). Walked live end to end on
  2026-10-04 and audited again on 2026-10-05 (#323). Delete says "Delete
  recording" and "this recording's audio", and its outcomes say recording
  too (#325, speechrelay-control `b2c166a`). The API and route names keep
  "session". Usage's "As of" is a `LocalTime`, and `localDateTime` names a
  zone once ("UTC", not "UTC (UTC)"; #324, speechrelay-control `01ba42d`).
  **One vocabulary since session 42 (#329, speechrelay-control
  `521e1bf`):** what is kept is a "recording", the setting is "How long
  recordings are kept" (Settings rows "Playground recordings" and "API
  project: <name>"), and "playground session" is using the playground; no
  dashboard or sign-in copy says history or retention, and tests fail if
  Settings or the overview's summary does. **The internal Playground
  project** (slug `playground`, `src/lib/playground-project.ts`, created by
  the first playground token) is not an API project: `listApiProjects`
  leaves it out of the switcher and Settings, and Usage calls its group
  "Playground" (#328, `9292f3c`); server routes are unchanged. **Usage
  reads in words (#327, `7a53eb0`):** `scopeDescription` replaces scope
  names, durations use `durationLabel`, and ended playground grants fold
  behind one `<details>`; the exempt user's page went from 13,745 to
  1,149 px at 375 px.
- **Play's sign-in line is its own line (#330, speechrelay-play `b6c05db`).**
  "Sign in with Google or GitHub to start." is `SignInToStart`, read from
  the shared account store: shown unless the visitor is signed in, and kept
  in the server render so a signed-out visitor reads it before any button
  (#129). The consent paragraph is the speaker sentence plus the storage
  sentences, word for word. Pages without the playground island (the 404)
  make the one account read through `AccountCheck` (#332, `a39dd9b`), so
  the header and footer agree. (DECISIONS: "2026-10-05 — Play's sign-in
  line leaves the consent paragraph…")
- The status scaffold renders only from an explicit `StatusSource`;
  `COMPONENTS` carry no status and `STATUS_SOURCE` is `none`, so nothing renders
  operational by default (#182, status `0fba1fe`).

## Handled by the owner — do not wait on it or do it

- Stripe keys (#28), cost reconciliation (#91) and the subscription move (#9)
  stay as they are.

## What the owner must eventually supply

- The operating model at launch (windows or always on), approval of the
  release receipt and of public exposure (#93). The mailboxes are confirmed
  monitored (2026-09-25).

Ask only when the relevant task has a reviewable result.

## Environment notes

- The login node is shared and often heavily loaded (load 18–50 seen). Suites
  time out or run many times slower; rerun before believing a failure, never
  shorten a suite, and treat CI as authoritative for a SHA.
- Nothing heavy on the login node: models, benchmarks and containers go through
  `dicon_serve/slurm/` with `sbatch`. Core Python:
  `/home3/adnan/conda-envs/dicon-cpu/bin/python`.
- Run each repository's doctor from that repository's directory; from the
  workspace parent it reports a missing manifest.
- A bare `python` here is miniconda 3.9, and `python -m pytest tests` in the
  workspace dies inside it with `Could not deserialize ATN with version 3`
  (a broken `antlr4` in that environment), not with a version error. Use
  `/home3/adnan/conda-envs/dicon-cpu/bin/python`; the suite passes in 1.4 s.
- `next build` falls back to Next's slower JS compiler here
  (`@next/swc-linux-x64-gnu` needs `GLIBC_2.29`; the host has 2.28) and prints
  warnings; judge it by exit code and route table. CI is unaffected. A bare
  `npx next build` defaults to Turbopack and fails here; the repositories'
  `pnpm build` passes `--webpack`, so use that or pass the flag yourself.
- `speechrelay-control`'s `pnpm build` needs a placeholder
  `DATABASE_URL=postgresql://replace-me`. (DECISIONS: "`pnpm build` is a real
  repo check; it needs a placeholder `DATABASE_URL` (#96, 2026-09-06)")
- Playwright is pinned to `@playwright/test@1.61.1` (in `speechrelay-play`)
  because its chromium revision 1228 is cached in `~/.cache/ms-playwright`;
  bumping it needs a browser download.
- `dicon_serve/.env` is untracked and holds live credentials, including
  Cloudflare API tokens (not all of them valid for DNS). Never `git add -A`, and
  never print a token. The workspace settings deny reading it, so its
  Cloudflare tokens were copied (by the owner) to
  `~/.config/speechrelay/cf/<name>` (mode 600): `cloudflare_token` (zone DNS
  and Email Routing read), `cf_t2` (reads Workers scripts), `cf_t3` (account
  token: reads Workers scripts and Email Routing), `cf_zonesettings`. None can
  write a Worker. `~/.config/speechrelay/cf/workers` is the owner's Workers
  token, kept at the owner's choice (2026-09-25) for redeploying the monitor:
  `CLOUDFLARE_API_TOKEN=$(cat …/cf/workers)` with `CLOUDFLARE_ACCOUNT_ID` from
  `GET /accounts`, never printed. A `!` command in Claude Code has no keyboard
  input, so `read -s` there writes nothing; the owner types secrets in their
  own terminal.
- Email: Cloudflare Email Routing forwards `privacy@`, `contact@`, `support@`,
  `security@` and `dmarc@` to the owner's mailbox; it only receives. List the
  zone's records rather than guessing DKIM selector names, and test delivery
  from a different address (Gmail hides self-sent mail it already has in Sent).
  (DECISIONS: "Cloudflare Email Routing is fully configured — verified
  2026-09-07")
- On `speechrelay-app`, `DATABASE_URL`, `KEYSTORE_BACKEND`,
  `KEYSTORE_TABLE_ENDPOINT` (the Table connection string) and
  `KEYSTORE_TABLE_NAME` are **Production only** since 2026-09-26 (#217 step
  3a); the two preview deployments were deleted, so a preview build now gets
  no database or key store. The 114 older production deployments keep the
  variables they were built with and answer 302 to Vercel's sign-in; never
  promote one older than the fence deployment. A variable's targets can be
  changed without reading its value: `vercel api
  /v9/projects/<id>/env/<envId> -X PATCH` with `{"target":[...]}`.
- The model container `speechrelayartifacts/models` has no blob write role
  for the session identity (Owner plus Blob Data Reader). Session 18 published
  the #251 bundle with `az storage blob … --auth-mode key` (the CLI fetches the
  account key through the Owner role and never prints it). Bundles are
  write-once by convention: always a new version prefix.
- The control plane's Vercel project is `speechrelay-app`, not
  `speechrelay-control`; `vercel project ls` finds it. `vercel link` writes a
  credential-bearing `.env.local` (gitignored).

- **Signed-in website runs use the test login now** (`live-checks` skill);
  the owner-saved-session route below is historical. **Signed-in website runs
  were scripted from an owner-saved session (#233, 2026-09-23).** The owner runs
  `docs/planning/2026-09-23/session-tail/signin.mjs` on their own machine and
  copies the session file to a `chmod 700` cluster folder; it is never pasted
  and is deleted after the pass. Headless Chromium plays a WAV as the
  microphone (`live-play.mjs`, secure origin only). Starting production
  sessions without signing in would need an auth bypass and is declined. An
  account gets about five playground sessions a day.

## Routine UI acceptance — owner decision, 2026-09-22

The owner delegated routine UI acceptance to agents with personally inspected
375/768/1440px screenshots and keyboard/focus evidence. See the dated entry in
`dicon_serve/docs/DECISIONS.md`. Brand changes, legal wording, storage/access
activation and explicitly required live-account checks retain their gates.
Routine review packets distinguish local, fixture and live evidence; only the
orchestrator changes central issue status after checking every criterion.
The product audit does not close review issues or discharge live gates.
