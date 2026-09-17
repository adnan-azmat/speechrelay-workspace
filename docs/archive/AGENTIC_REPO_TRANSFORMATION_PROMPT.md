# SpeechRelay: agentic-infrastructure cleanup pass

## 1. Role

You are a principal software architect and DevEx engineer doing a **focused
cleanup pass** on the agentic-development infrastructure of a real, working
product called SpeechRelay. You are not building features. You are not
redesigning the architecture. You are removing duplication, resolving
contradictions, and making the repositories easier for both humans and any
coding agent (Claude Code, Codex, Cursor, opencode, Copilot, etc.) to work in
safely and unattended.

The product's own engineering culture already values plain, unornamented
writing and evidence over prose (see `dicon_serve/AGENTS.md`'s "Writing:
plain English" section, copied into every repo). Match that register in
everything you write and touch. Do not pad, do not add ceremony, do not
write anything a future reader would have to un-learn.

Use §26 as the tie-breaker when choosing between fixes.

## 2. Mission

Fix the specific, concrete problems listed in §6, in the priority order
given in §21, using the strategy in §7–§20. Work incrementally, verify after
each group of changes (§14), and report completion against §23 and §24.
P2/P3 may be deferred under §21; do not report deferred work as complete.
Do not go beyond this scope — no refactors, no new
abstractions, no new documentation files beyond what's explicitly called
for, and no new tooling that isn't justified by §10's test.

## 3. Repository-specific context — read this before touching anything

`/home3/adnan/repos/SpeechRelay/` is **not itself a git repository**. It is a
plain directory containing **six independent git repositories**, each with
its own GitHub remote, each cloned separately:

| Directory | GitHub remote | What it is | Scale |
|---|---|---|---|
| `dicon_serve/` | `adnan-azmat/speechrelay` | Core Python speech engine | 47 files, 12,770 lines |
| `speechrelay-control/` | `adnan-azmat/speechrelay-control` | Control plane (Next.js) | 54 files, 4,065 lines |
| `speechrelay-play/` | `adnan-azmat/speechrelay-play` | User-facing playground (Next.js) | 11 files, 1,386 lines |
| `speechrelay-docs/` | `adnan-azmat/speechrelay-docs` | Docs site (Next.js) | 27 files, 979 lines |
| `speechrelay-www/` | `adnan-azmat/speechrelay-www` | Marketing site (Next.js) | 12 files, 580 lines |
| `speechrelay-status/` | `adnan-azmat/speechrelay-status` | Status page scaffold (Next.js) | 5 files, 244 lines |

Scale counts physical lines, including blanks/comments, in `.py` under
`dicon_serve/dicon_serve/` and `.ts`/`.tsx` under each JS repo's `src/`;
CSS, tests, and generated dependencies are excluded. Snapshot: 2026-09-14.

**The local directory name `dicon_serve` maps to the GitHub repo named
`speechrelay`.** This is confusing on first contact — flag it, don't hide it
(see §6.7).

No root-level monorepo configuration exists (`pnpm-workspace.yaml`, `turbo.json`,
`nx.json`, `lerna.json` — all absent, confirmed). Treat this as a real
constraint, not an oversight: **do not propose merging these into one repo or
introducing monorepo tooling.** That is out of scope for this pass and would
be a large, risky, unrequested restructuring.

Alongside the six repos, the root directory itself currently holds several
loose, **unversioned** `.md` files that are not part of any repo (see §6.1).
This root-level sprawl is itself one of the clearest instances of the
"multiple sources of truth" problem this pass exists to fix.

## 4. Current architecture summary

**Product**: SpeechRelay is a CPU-only streaming multi-talker ASR +
diarization service (target-speaker transcription over WebSocket, Sortformer
diarizer + a DiCoN/RNNT ASR model), commercialized as `speechrelay.online`.
`docs/PERFORMANCE.md` §8 records four concurrent two-speaker sessions on
one 16-core worker using 12-second inputs (2026-08-05); §1's RTF 0.31 is a
separate 33-second recording measurement. Neither establishes sustained
production capacity; preserve their workload limits and later corrections.
Local docs also record deployed OAuth and real playground transcripts;
use `docs/SESSION_PROMPT.md` for dated launch status, not this summary.

**Data/request flow** (the core user journey, traced in `speechrelay-play`):
browser mic → `getUserMedia` → an inline `AudioWorkletProcessor`
(`speechrelay-play/src/app/playground.tsx:42`) → linear-interpolation
resampler to 16kHz Int16 (`speechrelay-play/src/lib/audio.ts:6-68`) → a
`StreamSession` (`speechrelay-play/src/lib/session.ts:25-156`) that opens a
WebSocket to the `dicon_serve` worker with subprotocols `["dicon.v1",
"bearer.<token>"]`, batches audio into 320ms frames with backpressure
handling, sends `session.create`, receives `session.accepted`, then sends
`stream.start` → `dicon_serve`'s FastAPI/WebSocket service (`dicon_serve/dicon_serve/service/`)
runs the diarizer and ASR on independent clocks, batched by a model-owner
thread (`service/scheduler.py`, `service/app.py`, `service/real_engine.py`)
→ results stream back and are merged by a pure, well-isolated module
(`speechrelay-play/src/lib/transcript.ts`).

`speechrelay-control` is the control plane: orgs, projects, users, plans,
API-key issuance, billing (Stripe/Lago, currently env-gated/optional),
playground entitlement/quota accounting. It has its own auth (Auth.js v5,
GitHub+Google OAuth, database sessions) and its own Postgres schema via
Drizzle (19 tables, `src/db/schema.ts`). **It never calls `dicon_serve`
live** — the two communicate through a shared API-key record format
(file backend or Azure Table) that the worker reads with a short cache window (this is a documented
invariant in `speechrelay-control/CLAUDE.md`; preserve it, don't "fix" it
into a live RPC).

`speechrelay-www`, `speechrelay-docs`, `speechrelay-status` are small,
honestly-scoped Next.js scaffolds — a placeholder marketing page, a
5-page docs site transcribed from `dicon_serve/docs/API.md`, and an
explicitly-not-yet-real status page. They are not under-built by mistake;
their own docs say so.

## 5. Current agent infrastructure — what already exists

Preserve the existing mechanisms unless a finding below requires a change:

- **Central issue queue**: all six repos' work is tracked through ONE
  GitHub issue tracker — `github.com/adnan-azmat/speechrelay/issues` (the
  repo whose local directory is `dicon_serve`) — using `repo:*` labels to
  route tickets to the right sibling repo, and a `status:ready` /
  `status:in-progress` / `status:review` / `status:blocked` state machine.
  `needs-owner` is a separate blocker label, not a workflow state. This is
  documented in `dicon_serve/docs/ROADMAP.md`. Sibling repos' own GitHub
  issue trackers are meant to stay disabled.
- **`session_doctor`**: a readiness-check tool, one implementation per
  language — `dicon_serve/scripts/session_doctor.py` (Python, probes GitHub
  for `status:ready` issues via `gh issue list`, never prints secret values)
  and `scripts/session-doctor.mjs` in each of the five JS repos (Node,
  builtins-only, byte-identical across all five JS repos). Two independent
  implementations, and their **on-disk state contracts have drifted**:
  `dicon_serve` reads tracked `.speechrelay/repo.json` and writes ignored
  `.speechrelay/check-evidence.json`; the JS repos read tracked
  `.speechrelay/manifest.json` and write ignored
  `.speechrelay/state/evidence/<sha>.json`. Doctors write receipts only
  when explicitly requested, not on a normal readiness run.
- **Check receipts**: machine-readable evidence of what was verified,
  written to `.speechrelay/` state paths, gitignored, referenced by
  `AGENTS.md` in every repo as "what an issue can't carry."
- **`SESSION_PROMPT.md`**: `dicon_serve/docs/SESSION_PROMPT.md` is the one
  human bootstrap document, reached via the symlink
  `~/repos/SpeechRelay/session-kickoff.md`. This symlink pattern (one
  canonical versioned file, one convenience symlink at product root) is
  the **correct pattern** — it's the one thing at product root that isn't
  sprawl. Use it as the template if any other root-level convenience link is
  ever needed.
- **A real cross-repo vendoring pattern with hash pinning**:
  `dicon_serve/dicon_serve/service/keystore.py` is vendored as an unchanged body into
  `speechrelay-control/interop/dicon_serve_keystore.py` by
  `speechrelay-control/scripts/revendor-keystore.sh`, which adds a provenance
  header with a body sha256 + source commit. It only warns on unstaged
  source-file changes; it does not refuse dirty sources. Core's
  `tests/test_control_plane_vendor_pin.py` pins the source hash; control's
  `tests/integration.test.ts` executes the vendored verifier against issued
  keys. The latter checks behavior, not body hash or commit provenance.
  Separately,
  `contracts/v1/` in `dicon_serve`, `speechrelay-control`, and
  `speechrelay-play` holds a canonicalized, sha256-pinned JSON fixture
  (`fixture_sha256` + `supplier_git_revision` in `metadata.json`) checked by
  `tests/contracts.test.ts` on the consumer side. Extend these existing
  mechanisms with the limits above understood (§6.5, §18, §10).
- **Claude-specific subagent roles**: `.claude/agents/*.md` in `dicon_serve`
  (implementer, reviewer, security-reviewer, benchmark-reviewer,
  investigator, docs-handoff) and `speechrelay-control`
  (reviewer, security-reviewer) define scoped roles; reviews are read-only.
  `speechrelay-control/.claude/settings.json` has a genuinely useful
  allow/deny tool list (denies `.env` reads, `git push`, `reset --hard`,
  `clean`, `rm -rf`, `az:*`, DB migrations). These encode real functionality
  that only Claude Code's product surface can express (subagent personas,
  a tool-permission allowlist) — keep them as Claude-specific; that's the
  correct reason for a provider-specific file to exist (§7).
- **Vendored skills**: `dicon_serve/.claude/skills/{neon,neon-postgres}` are
  vendored from `neondatabase/agent-skills` via `skills-lock.json`
  (sha256-pinned — a legitimate package-manager-style pattern, keep it).
  `dicon_serve/.claude/skills/{delegating-lanes,azure-proof-deploy}` are
  repo-authored and genuinely valuable: `azure-proof-deploy` encodes
  deploy-and-delete proof discipline and subscription-ID leak prevention
  before any billable Azure action; `delegating-lanes` encodes worktree
  isolation and kill/wait rules for delegating to codex/opencode CLI
  "lanes." Both are focused, executable-knowledge skills — the right shape.
- **Multi-CLI "lanes" orchestration model**: `dicon_serve/AGENTS.md`
  documents a real workflow — an orchestrating agent ("Opus") decides,
  reviews, and commits; implementation work is delegated to `codex exec` and
  `opencode run` "lanes" running in isolated git worktrees, each given a
  spec, never committing themselves. This includes exact kill/wait rules
  (never kill on elapsed time, only on stalled log + clean git status + no
  CPU), a spec-writing checklist, and a routing table naming specific
  models. **The workflow concept is sound and should be preserved.** The
  problem is where its volatile details currently live (§6.4). Note this
  workflow passes specs to Codex/opencode on the command line
  (`"$(cat spec.md)"`) — it does not depend on any repo-local `.codex/`
  configuration file existing, which matters for §7.

## 6. Known weaknesses found during inspection

Ranked roughly by cost-to-fix vs. value; §21 gives the actual priority order
to work in.

### 6.1 Stale, unversioned root-level files (cheapest fix, do first)

Five files sit at `/home3/adnan/repos/SpeechRelay/` (not inside any git repo,
so currently untracked by anything): `codex-proposed-plan.md` (242 lines),
`continue-phase1-prompt.md` (97), `foundation-implementation-prompt.md`
(242), `next-session-prompt.md` (452), `planning-session-prompt.md` (268).
All five are session-resume/planning prompts from completed work, largely
superseded by `dicon_serve/docs/ROADMAP.md`, `docs/SESSION_PROMPT.md`, and
`docs/DECISIONS.md`. `next-session-prompt.md` in particular is a **second,
competing "session prompt"** sitting right next to the symlink
(`session-kickoff.md`) that points at the real one — exactly the
duplicate-source-of-truth failure this whole pass exists to prevent, just
not yet cleaned up. `pruned-branches-20260831.txt` (63 lines, a branch
deletion log with recovery SHAs) is lower-risk historical record, not
actively misleading.

**Do not simply delete these.** §12 explains why and gives the concrete
archive-vs-delete rule: read each one fully, confirm what (if anything) in
it isn't already captured in `ROADMAP.md`/`DECISIONS.md`/`SESSION_PROMPT.md`,
and move genuinely superseded-but-not-content-free files into a tracked
archive location rather than deleting them outright.

### 6.2 `AGENTS.md` / `CLAUDE.md` duplication and drift (highest value fix)

Current state per repo, confirmed by direct reads/diffs:

- **`dicon_serve`**: `AGENTS.md` and `CLAUDE.md` are **byte-identical**, 80
  lines each. Pure duplication, zero deferral. Worst case in the product.
- **`speechrelay-control`**: `AGENTS.md` (192 lines) and `CLAUDE.md` (185
  lines) are genuinely different, cross-reference each other correctly, and
  `AGENTS.md:3-6` explicitly states the "don't duplicate" policy — **this is
  the best-behaved pair in the product, structurally**. But even here the
  content split is backwards from what §7 recommends: `CLAUDE.md` holds the
  durable, tool-agnostic facts (hard invariants, decided architecture,
  tenancy schema, security rules), while `AGENTS.md` holds the volatile
  multi-CLI routing table (`AGENTS.md:79-172`).
- **`speechrelay-play`**: `AGENTS.md` (185 lines) / `CLAUDE.md` (162 lines)
  mostly follow the stated split, but the "Writing: plain English, and
  comments that earn their place" section is duplicated verbatim in both
  (`AGENTS.md:175-185` and `CLAUDE.md:152-162`, both added for the same
  issue, `#101`) — a real, checkable violation of the file's own
  no-duplicate rule.
- **`speechrelay-www` / `-docs` / `-status`**: `AGENTS.md` (175 lines) /
  `CLAUDE.md` (131–174 lines). The header states "`AGENTS.md` is the stable
  entry point... `CLAUDE.md` keeps the repo-specific working agreement"
  — but in practice it's **inverted**: `AGENTS.md` is dominated by the
  generic ~90-line multi-CLI routing table, while `CLAUDE.md` holds the
  actual repo-specific facts (what the app is, hard invariants, content
  rules). Also has the same internal "Writing: plain English" duplication
  as `speechrelay-play`.
- **Cross-repo**: diffing `speechrelay-www/AGENTS.md` against
  `speechrelay-docs/AGENTS.md` shows only 2 of 175 lines differ (title +
  one role sentence). The other 173 lines — the routing table, lane rules,
  spec-writing checklist, kill/wait rules, "Writing: plain English" block —
  are **hand-copied verbatim across at least 4 of the 6 repos**, propagated
  by commits for the same issues (`#97`, `#100`, `#101`) landing near-simultaneously in
  each repo's independent history, with **no sync tooling**. Replace the
  repeated routing content with one reference (§8); §10's optional check
  addresses duplication within each agreement pair.

### 6.3 Concrete misapplied-copy bug

`speechrelay-play/.claude/agents/reviewer.md` and `security-reviewer.md`
are copy-pasted from `speechrelay-status`: they instruct the reviewer to
check "the SpeechRelay status page," cite `src/lib/status.ts` as an
authoritative file, and reference a "status page must not share fate with
what it reports on" rule — none of which exists or applies in
`speechrelay-play` (`src/lib/` there is
`audio.ts, config.ts, fleet.ts, messages.ts, session.ts, transcript.ts` —
no `status.ts`). This is a real bug, not a style nit: an agent following
these files today would review the wrong product.

### 6.4 Volatile orchestration content welded into the "working agreement"

The multi-CLI lane-routing table (exact model IDs — `gpt-5.6-terra`,
`opencode-go/qwen3.8-max`, `opencode/muse-spark-1.3-contributor-free` —
retirement notices for `deepseek-v4-flash`/`ox-alpha-free`, a dated
scorecard "Measured 2026-09-05: eight lanes ran...") is mixed into the same
files as durable evidence/safety rules, in every repo. This content will go
stale on every model rotation, and updating it currently means editing multiple
files by hand. `dicon_serve/docs/DELEGATION.md` (342 lines),
`docs/SESSION_PROMPT.md`, and `.claude/skills/delegating-lanes/SKILL.md`
also carry routing instructions. `DELEGATION.md` still recommends
`--sandbox danger-full-access`, contrary to `AGENTS.md`'s explicit ban;
resolve that conflict during extraction (§8). It is also not Claude-specific — it discusses Codex and
opencode routing — so it doesn't belong in `CLAUDE.md` either.

### 6.5 Vendored copies without supplier drift detection

Three shared surfaces need explicit supplier ownership and provenance:

- `src/design/` is byte-identical across all five JS repos: 7 files,
  298 physical lines (282 in five `.css`/`.tsx`/`.ts` files). All five
  `README.md` copies claim to be canonical. Each already has
  `manifest.json` and `tests/design-system.test.ts` checking local hashes
  and file membership. What is missing is pinned supplier provenance and
  a repeatable supplier-to-consumer comparison, not local hash checking.
- `scripts/session-doctor.mjs` is byte-identical across all five JS repos.
- `scripts/check-text-hygiene.mjs` is identical across `www`/`docs`/
  `status`/`play`. Control deliberately differs: it excludes vendored
  `interop/` and generated `drizzle/`. Preserve these exclusions; do not
  overwrite control with another repo's script to manufacture equality.

§18 extends the existing checks and records deliberate variants. A local
copy matching its own editable manifest does not prove supplier equality.

### 6.6 `speechrelay-control`'s empty `.codex/` and `.agents/` directories

`speechrelay-control/.codex/` and `.agents/` are both **completely empty**,
untracked directories. This was originally flagged as a gap because
`AGENTS.md:82` names `codex exec -m gpt-5.6-terra` as a primary delegation
route while `.claude/agents/*.md` is fully built out and `.codex/` has
nothing.

**Read this finding through §7 before acting on it**: an empty `.codex/` is
not automatically a defect. The documented workflow passes a spec on the command line and does not
require new repo-local configuration merely to launch a lane. Unless you find concrete evidence that
Codex CLI needs repo-local configuration this repo isn't giving it (for
example, a permissions/allowlist equivalent to `.claude/settings.json`),
the correct fix is to **delete the empty, untracked scaffold directories**,
not populate them for parity with `.claude/`. See §7 and §8 item 2 for the
exact decision rule.

`dicon_serve/.agents/skills/{neon,neon-postgres}` already holds the canonical
vendored content. `.claude/skills/neon` and `neon-postgres` are relative
symlinks to it (`../../.agents/skills/<name>`), not duplicate copies.
Preserve both discovery paths and the existing lockfile. `skillPath` in
`skills-lock.json` names an upstream path, not a local install directory.

### 6.7 Cross-repo coordination is undiscoverable from inside a sibling repo

Nothing in `speechrelay-play/AGENTS.md` (or `-www`/`-docs`/`-status`/
`-control`) tells a fresh agent that its GitHub issues live in a
*different* repo (`adnan-azmat/speechrelay`, local dir `dicon_serve`). An
agent opening `speechrelay-play` cold and asked to "check the issue queue"
would reasonably look at `speechrelay-play`'s own (disabled) tracker first.

### 6.8 `.speechrelay/` state-contract drift (mechanical, not just naming)

As noted in §5: `dicon_serve` uses `repo.json` + `check-evidence.json`; the
five JS repos use `manifest.json` + `state/evidence/<sha>.json`. Same
concept, incompatible schema, drifted independently.

### 6.9 `dicon_serve/docs/` sprawl — the clearest multi-source-of-truth instance

`dicon_serve/docs/` has 20 top-level Markdown files. Six answer overlapping
"what happened / what's next" questions and together total **7,049 lines**:
`DECISIONS.md` (4,017 lines), `OPEN_ITEMS.md` (1,872), `JOURNAL.md` (882),
`HISTORY.md` (191), `BACKLOG.md` (42), and `HANDOFF.md` (45). This is the
single biggest "which file is the current truth" risk in the product and
squarely matches the concern that motivated this audit. See §12 for how to
approach consolidating it without destroying provenance — **read all of
them first**; some of this is a legitimate append-only evidence/decision
log that must not be rewritten, not accidental sprawl.

### 6.10 Things that are already good — do not "fix" these

- `speechrelay-www`/`-docs`/`-status` deliberately have **no Playwright
  suite**; their `CLAUDE.md`/`README.md` explicitly justify this ("nothing
  to drive beyond one static page... don't fix it by adding it early"). This
  is a sound, documented call — leave it.
- `speechrelay-control`'s test suite uses `@electric-sql/pglite` (a real
  in-process Postgres) instead of mocking the DB layer — genuinely good
  isolation, keep it as the pattern.
- Code quality across the product is unusually clean for its size: zero
  `TODO`/`FIXME`/`HACK`/`XXX` found anywhere in `src`/`tests` across all six
  repos; `speechrelay-control` explicitly bans `any` casts via a hardened
  ESLint rule with a comment citing the exact past incident that motivated
  it. Don't introduce abstraction here looking for problems that aren't
  there — see §11.
- `speechrelay-play/src/lib/transcript.ts` (pure transcript-merge logic,
  DOM-free, well-tested) is explicitly called out in that repo's own
  `CLAUDE.md` as more important to keep isolated and covered than the UI —
  respect that judgment.
- The sha256-pin vendoring pattern
  (`revendor-keystore.sh`, `contracts/v1/metadata.json`) is the strongest
  piece of cross-repo infrastructure here. Extend it (§6.5, §18), don't
  replace it with something more complex.
- No git hooks exist in any of the six repos today (no `.husky/`,
  `.pre-commit-config.yaml`, `core.hooksPath`). This is fine — see §17.

### 6.11 Test-coverage honesty gap (small, worth one sentence of documentation)

`speechrelay-play`'s Playwright e2e suite (`e2e/`, wired into CI on every
push) runs against real Chromium with real fake-media-device flags, but its
WebSocket layer is entirely scripted by `e2e/fixtures.ts`'s
`FakeWebSocket` — no real `dicon_serve` process is ever contacted. This is
UI/state-machine coverage, not proof of live worker connectivity.
`contracts/v1` pins fixtures; it also does not prove live connectivity.
The command documentation does not state this distinction, so `pnpm test:e2e` passing could be over-read as
"the worker connection works." Document this explicitly (§15); don't add a
live-backend e2e tier to "fix" it — that's a bigger, riskier change than
this pass should make.

## 7. Scope guard: agent-agnostic infrastructure, not artificial symmetry

A provider-specific file (`.claude/`, `.codex/`, `.cursor/`, or similar)
should exist only when it encodes real functionality that cannot cleanly
live in normal source code, tests, scripts, CI, or `AGENTS.md`. Absence of
one of these directories is not a defect if that agent can already operate
correctly from the canonical repository instructions and tooling.

Keep control's `.claude/agents/` and `.claude/settings.json`: they encode
provider-specific roles and permissions. Remove its empty scaffolds per
§6.6; add configuration only for a verified functional need.

`AGENTS.md` remains the canonical, tool-agnostic entry point everywhere
(§8). It should be complete enough on its own that a capable agent with no
provider-specific config at all can still work correctly in any of these
six repos.

## 8. `AGENTS.md` / `CLAUDE.md` concrete task list

1. **`dicon_serve`**: extract the "Roles: Opus decides, lanes type" through
   "Return, review, integrate" sections (`AGENTS.md`'s multi-CLI content)
   into the existing operational doc described below. Rewrite `AGENTS.md` to
   keep only the durable content (evidence/safety rules, roles/review
   standard, writing style, command surface) plus one paragraph pointing at
   the operational doc. Replace `CLAUDE.md` with a short pointer to
   `AGENTS.md` plus any genuinely Claude-specific content (the
   `.claude/agents/*.md` roster).
2. **`speechrelay-control`**: same extraction from `AGENTS.md`. Then decide
   with the existing content split in mind — the hard invariants,
   architecture decisions, and security/cost rules currently in
   `CLAUDE.md`'s "Hard invariants" and architecture sections belong in
   `AGENTS.md`. Move them after checking them against current source:
   its "What this is" section still says billing/quota/playground are not
   built, although implementations exist. Correct stale status claims;
   preserve architectural constraints and evidence limits. Delete the empty
   `.codex/` and `.agents/` directories per §7, unless you find concrete Codex-specific
   functionality to add instead of deleting.
3. **`speechrelay-play`**: same extraction. Delete the duplicated "Writing:
   plain English" block from one of `AGENTS.md`/`CLAUDE.md` (keep it in
   `AGENTS.md`, since it's a durable, tool-agnostic rule). Move the remaining
   tool-agnostic facts, invariants, and test instructions there too. Rewrite
   `.claude/agents/reviewer.md` and `security-reviewer.md` for this repo's
   actual content (audio/session/transcript/contracts, not a status page) —
   retain both review roles and their read-only boundaries.
4. **`speechrelay-www` / `-docs` / `-status`**: same extraction from
   `AGENTS.md`. Then fix the inversion: move the repo-specific facts
   currently in `CLAUDE.md` (what the app is, hard invariants, content
   rules) into `AGENTS.md`; leave `CLAUDE.md` as a short pointer. Remove the
   duplicated "Writing: plain English" block from `CLAUDE.md`.
5. **P3**: In every repo's `AGENTS.md`, add one line stating where the central issue
   queue actually lives (`github.com/adnan-azmat/speechrelay/issues`,
   filtered by that repo's existing `repo:*` label) — fixes §6.7. Verify
   the label in the manifest/ROADMAP or tracker; do not infer it from
   `dicon_serve`'s local directory name. Update an existing pointer rather
   than adding a duplicate.
6. Verify that the two Neon skill symlinks resolve to `.agents/skills/`
   and preserve them (§6.6); no deduplication edit is needed.

Use `dicon_serve/docs/DELEGATION.md` as the operational doc, consolidating
current routing from all six agreements, `SESSION_PROMPT.md`, and the
repo-authored `delegating-lanes` skill into it. Keep current model IDs,
launch commands, and safety discipline there; resolve conflicts in favor
of the current `AGENTS.md` restrictions, including `workspace-write`.
Keep dated measurements intact in a clearly historical section or archive.
Do not create `AGENT_ORCHESTRATION.md` alongside an overlapping live doc.
The skill can retain its discovery metadata and a pointer to `DELEGATION.md`.

Every `AGENTS.md` must reference this doc. Give siblings a relative path
and a repository URL for agents with only one repo cloned; if unavailable,
do not guess routing or discard the durable local safety rules. Update
references in READMEs, reviewer definitions, skills, and bootstrap docs
when their authoritative section moves, including `SESSION_PROMPT.md`'s
instruction to use the routing table in `AGENTS.md`.

Verify every pair for duplicated policy blocks, including the 11-line
"Writing" section. Search maintained instructions for retired model names
and routing commands: active guidance belongs only in `DELEGATION.md`.
Historical records and explicitly archived prompts may retain them.

## 9. Skills strategy

Keep the existing `delegating-lanes`, `azure-proof-deploy`, and vendored
Neon skills. Preserve vendored bytes and discovery links; only extract
routing from the repo-authored `delegating-lanes` skill as §8 requires.
No new skill is needed for this pass; §18's checks belong in scripts/tests.

## 10. The bar for new automation

Add lightweight checks only for the concrete findings in §6. Every new
mechanism must answer these seven questions in the final report:

1. What specific failure does this prevent?
2. Has that failure happened here, or is there strong repository evidence
   it's likely?
3. Why is automation better than a short instruction in `AGENTS.md`?
4. Is there an existing mechanism (the sha-pin pattern, `text-hygiene`,
   `session_doctor`) that can be extended instead of building something new?
5. What's the maintenance cost?
6. Could this block legitimate work or create false positives?
7. Can a future agent understand and fix the check when it fails?

Use this distinction throughout:

- **Invariant** — must not be violated; mechanically enforce it where
  practical.
- **Convention** — usually preferred, legitimate exceptions exist; document
  it concisely, don't build machinery around it.
- **Preference** — style guidance; document it, nothing more.

**Worked example that clears the bar** — §6.5's conflicting supplier claims
and manually copied scripts justify extending the existing pins (§18).
Reuse `tests/design-system.test.ts`; add supplier revision and content
provenance rather than another local self-hash test. Keep the update/check
command dependency-free, report the mismatched path and pinned supplier
revision, and test tampering and missing/extra files. Do not present a
README ownership conflict as proof that code bytes have already diverged.

An optional P2 candidate is an agreement-duplication check in the existing
text-hygiene tooling (`scripts/check_text_hygiene.py` in core). A >20-line
threshold catches core's full duplication but misses the 11-line "Writing"
block. If added, cover that known repeat as well; exempt short pointers,
headings, and necessary commands to avoid false positives. The manual
fixes in §8 remain required whether this check is built or not.

**Worked example that does not clear the bar** — a generic
"documentation freshness" scanner across all `docs/` content, or a schema
validation framework for `.speechrelay/` manifests. Nothing in this audit
shows recurring damage beyond the two specific, already-identified
instances (§6.8's naming drift, §6.9's docs sprawl). Fix those two directly
(§12, §18); do not build a generalized checker "in case" more appear —
that's infrastructure in search of a problem, which §11 rules out.

## 11. Code quality and simplicity principles

Keep this pass limited to §6. Do not add:

- custom orchestration frameworks or generic workflow engines (the existing
  lane-orchestration model in §5 is enough; don't formalize it further)
- giant prompt libraries
- excessive YAML or deeply nested agent configuration
- duplicated rule systems (this pass is busy *removing* one instance of
  exactly this — don't create a new one)
- home-grown package managers
- wrapper scripts around already-simple existing commands (the `pnpm
  doctor`/`pnpm lint`/etc. surface is already minimal — don't wrap it)
- a code-generation system to maintain Markdown — if you're tempted to
  template-generate `AGENTS.md` across repos, don't; six manual, reviewed
  edits are simpler than a generator with six outputs and its own failure
  modes
- excessive policy files, or abstractions built for hypothetical future
  agents or providers not in evidence in this repo today

Do not edit `speechrelay-play/src/app/playground.tsx` in this pass. A
reducer/hook extraction is a separate design change, outside this cleanup.

Extend the existing scripts/tests per §18; do not generalize them into a
"vendoring framework."

## 12. Documentation principles and preserving historical evidence

Do not rewrite or delete decision records, benchmark evidence, incident
records, security rationale, architectural rationale, recovery information,
or historical measurements merely to reduce file count. If material is no
longer part of the current operating state, classify it clearly as
historical/archive material and provide a concise current-state entry
point — don't destroy provenance in the name of cleanup.

Apply this concretely to the two sprawl findings in §6:

**Root-level files (§6.1)**: read each of the five fully. Confirm what, if
anything, isn't already captured verbatim in `ROADMAP.md`/`DECISIONS.md`/
`SESSION_PROMPT.md`. Only delete a file outright if it's a genuine
zero-unique-content duplicate. Otherwise, move it into a git-tracked
archive location — the natural home is a new `dicon_serve/docs/archive/`
directory, since these files should be under version control rather than
floating untracked at product root either way, and `dicon_serve` is
already the product's documentation hub. `pruned-branches-20260831.txt`
(recovery SHAs) should be treated conservatively — archive it, don't delete
it, regardless of apparent staleness. Preserve archived bytes and dates. Resolve
any still-live unique instruction into its existing current owner before
archiving. Update incoming links, including `session-kickoff.md` if its
target ever moves; keep that bootstrap link valid. This cleanup prompt
itself is not one of the five stale files and must remain at product root.

**`dicon_serve/docs/` sprawl (§6.9)**: before touching `DECISIONS.md`,
`JOURNAL.md`, `OPEN_ITEMS.md`, `HISTORY.md`, `BACKLOG.md`, `HANDOFF.md`,
read all six in full and classify each entry by actual purpose:

- Content that is a **decision record with rationale** (why a default was
  chosen, what was rejected) is evidentiary and append-only by nature — it
  should retain one current authoritative location (`DECISIONS.md` is the
  obvious owner by name); historical citations may remain. For restatements
  in `JOURNAL.md` or `HISTORY.md`,
  retain any unique context in the archive and leave a pointer to
  `DECISIONS.md` from current guidance; do not rewrite historical evidence.
- Content that is a **live backlog** (`OPEN_ITEMS.md`, `BACKLOG.md`) should
  reflect only what's actually still open — stale entries for work already
  landed (cross-check against the GitHub issue tracker or local commit
  evidence; if neither resolves the status, mark it unverified) should be
  removed from the live file, but if they have historical value, move them
  to the archive rather than deleting outright.
- Content that is a **session-by-session log** (`JOURNAL.md`, `HANDOFF.md`)
  is historical narrative — if it's genuinely superseded by
  `SESSION_PROMPT.md`'s "traps and lane lessons" mechanism (which is
  designed to replace exactly this), fold anything still-relevant into
  `SESSION_PROMPT.md` and move the rest to `docs/archive/` so it isn't
  mistaken for current state.
- **Do not invent a new consolidated mega-file.** Keep files with distinct
  purposes; state each remaining live file's purpose and boundary in its
  header. Archive resolved material without losing its rationale.

## 13. Architecture constraints — do not change these

- No monorepo restructuring (§3).
- No live RPC between `speechrelay-control` and `dicon_serve` — they
  communicate through the shared key-record format only (§4).
- No new e2e tier that requires a live `dicon_serve` worker in CI (§6.11) —
  document the gap, don't close it with new infrastructure.
- Keep the sha256-pin vendoring pattern's shape (controlled re-vendoring +
  supplier provenance + content hash + pinned test) as the template for
  drift-detection work in §18 — don't invent a different mechanism.
- Don't add Playwright to `www`/`-docs`/`-status` (§6.10).
- Don't add git hooks in this pass (§17) — nothing in §6 is a
  cheap-mistake-at-commit-time class of problem.
- Don't touch `dicon_serve`'s measured model defaults (speaker slots,
  batch sizes, precision, context windows — listed in its `AGENTS.md`'s
  "Non-negotiable evidence and safety rules"). None of this pass's work
  should come near those.

## 14. Testing, verification, and CI feedback quality

Use each repo's existing commands for verification. Establish a baseline
for applicable checks before editing:

- **`dicon_serve`**: `pytest` (fast tier is deterministic/model-free per its
  own `AGENTS.md`; slow tier needs `DICON_RUN_SLOW=1` and a real checkpoint
  — don't run it unless you're touching model code, which you won't be in
  this pass), `ruff` for lint. `tests/test_session_prompt.py` mechanically
  enforces that `docs/SESSION_PROMPT.md` stays internally consistent —
  run it after any edit to that file.
- **`speechrelay-control`**: `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (vitest, uses `pglite` — no external DB needed), `pnpm doctor`, `pnpm
  text-hygiene`. `tests/integration.test.ts` shells out to `python3` to
  exercise the vendored key verifier — if you touch anything under
  `interop/`, this must still pass.
- **`speechrelay-play`**: `pnpm lint`, `pnpm typecheck`, `pnpm test`,
  `pnpm test:e2e` (Playwright/Chromium, CI-wired), `pnpm doctor`, `pnpm
  text-hygiene`.
- **`speechrelay-www` / `-docs` / `-status`**: `pnpm lint`, `pnpm
  typecheck`, `pnpm test`, `pnpm doctor`, `pnpm text-hygiene`. Note
  `content-policy.test.tsx` in each — it blocks unmeasured numeric/claim
  language from rendered copy; be aware if you edit any visible page text.

**Mechanically verifiable completion, mapped to what you'll actually
touch in this pass:**

- A change confined to `AGENTS.md`/`CLAUDE.md`/docs in any repo → that
  repo's text-hygiene check. Core uses `python scripts/check_text_hygiene.py
  --base <baseline-sha> --head HEAD` after committing; before committing,
  use its `inspect` function on the explicit changed paths. JS repos use
  `pnpm text-hygiene --files <path>...`. Run
  `test_session_prompt.py` after bootstrap changes, and content-policy
  tests only for visible copy changes. Archive byte-preservation takes
  precedence over formatting old records; narrowly exclude archived
  evidence if needed, without weakening checks on maintained files.
- A change to `interop/`, `contracts/v1/`, or any vendored file
  (`src/design/`, `session-doctor.mjs`, `keystore.py`) → the specific
  relevant integrity/interop tests (`tests/integration.test.ts`,
  `tests/contracts.test.ts`, `tests/test_control_plane_vendor_pin.py`,
  `tests/design-system.test.ts`, or new checks per §10/§18) must pass, not
  just the general suite.
- A `.claude/agents/*.md` rewrite in `speechrelay-play` → no automated
  check exists for these; verify by reading the rewritten file against the
  actual repo structure (confirm every file path it cites exists).
- This pass should never touch `speechrelay-control`'s billing/auth code
  paths, so no billing/auth regression testing or independent security
  review is needed (§13 constraints).

For script/manifest changes, run the existing doctor/text-hygiene tests
(`tests/test_session_doctor.py`, `tests/test_check_text_hygiene.py` in core;
`tests/session-doctor.test.ts`, `tests/check-text-hygiene.test.ts` in JS), plus
relevant pin tests. JS lint does not cover `scripts/`; exercise new scripts
directly and test both success and deliberate mismatch. For design edits,
also run the affected JS repo's lint, typecheck, and test suite. A normal
`pnpm doctor` is a readiness report, not a replacement for running tests.

**CI feedback quality**: core already has separate `governance`,
`fast-tier`, and `deploy-assets` jobs. Governance invokes Ruff through
changed-file text hygiene and runs focused pytest tests in a separate named
step. Keep this structure; wire any new pin check into the existing check
surface rather than adding stages for aesthetics.

After each logical group of edits, run the applicable checks above before
moving on. Final verification covers the final diff; do not rerun unrelated
product/e2e suites for Markdown alone. Record failures and unavailable
prerequisites separately from passes; never manufacture a receipt for a
dirty tree or an untested commit.

## 15. Product/user-flow verification

This pass is documentation/infrastructure-focused and should not need
browser verification. The one place to add a verification-relevant
sentence, not a new test: `speechrelay-play/AGENTS.md` or `README.md`
should state explicitly that `pnpm test:e2e` verifies UI/state-machine
behavior against a scripted fake WebSocket, not live worker connectivity
(§6.11) — one sentence, placed near wherever the e2e command is already
documented.

## 16. Observability expectations

Check receipts (§5, §6.8) are the verification record. Make their paths
and meanings discoverable through §18's alignment or mapping; do not add
logging, metrics, or tracing infrastructure for this cleanup.

## 17. Developer tooling, command surface, and hooks

Already consistent within the JS repos (`dev`, `build`, `lint`, `typecheck`,
`test`, `doctor`, `text-hygiene`, `format`/`format:check`, all identical
script names across `control`/`play`/`www`/`docs`/`status`) — this is good,
preserve it exactly; don't rename or add wrapper scripts. `dicon_serve`'s
Python tooling (pytest/ruff, `requirements.txt`, `constraints-linux-py310.txt`,
`pip-bootstrap-requirements.txt`) is also outside this cleanup.

**Hooks**: no configured hooks were found (no `.husky/`,
`.pre-commit-config.yaml`, or `core.hooksPath`). Do not add hooks in this
pass; the identified fixes belong in docs and existing test/CI commands.

## 18. Cross-repository handling

Vendored-copy drift warrants automation (§10), but independent repos must
remain independently testable. A supplier pin records an accepted revision;
it does not promise every consumer always follows the supplier's HEAD.

1. Choose and record one supplier per shared surface in §6.5;
   `speechrelay-www` is a reasonable design supplier, but all five READMEs
   currently claim ownership. Make the shared README name the supplier
   explicitly so it remains correct when copied unchanged. Extend the
   existing design manifest/test with pinned supplier revision and hashes.
   Add dependency-free Node re-vendoring/check commands using an explicit
   local supplier checkout. Require a clean committed supplier for newly
   recorded provenance; do not change the older keystore script in this pass.
   Compare consumers against the pinned supplier revision, including file
   membership, and verify that tampering fails. Keep normal CI offline and
   independent of sibling checkouts; report that local hash checks alone
   cannot authenticate provenance or prove supplier-HEAD freshness.
   Preserve control's text-hygiene exclusions as an explicitly documented
   variant; do not create a generic templating framework to eliminate them.
   Commit supplier changes before pinning that commit in consumers. Update
   scripts, metadata, tests, and existing CI wiring together per repo.
2. Align the `.speechrelay/` manifest/evidence naming across all six repos
   (§6.8) — either make `dicon_serve` match the JS repos' `manifest.json` +
   `state/evidence/<sha>.json` shape, or document the two shapes as a
   deliberate Python/JS distinction with an explicit mapping table
   in `docs/DELEGATION.md`, referenced by all six `AGENTS.md` files. Prefer
   alignment if it only requires path/label changes; document the difference
   if alignment requires rewriting `session_doctor.py`'s or the `.mjs`
   scripts' actual logic, which would be beyond this pass's scope. The
   Python receipt is `{check: {status, sha}}`; JS uses `{schema: 1, sha, checks}`.
   These are semantic differences, so the mapping is the likely outcome.
   Before renaming paths, inspect manifests, schemas, tests (including
   `test_session_prompt.py`), CI, ignore rules, and readers. Keep tracked
   manifests separate from ignored receipts; do not convert old receipts
   into newly verified evidence. Do not build a generic schema-validation
   framework for this (§10's rejected example).
3. **P3**: Add the "central issue queue lives elsewhere" pointer to every sibling
   repo's `AGENTS.md` (§8.5).

Do not touch the underlying issue-routing mechanism itself, the
`session_doctor` probing logic, or the check-evidence receipt format's
semantics — only naming/discoverability/drift-detection, per the above.

## 19. Parallel-agent safety

Preserve the existing worktree-isolation and kill/wait rules during §8's
extraction. For this pass, finish and verify each repo sequentially; within
a repo, keep one writer per file and one committer. Shared supplier changes
must land before consumer pins (§18).

## 20. Security / risky-change boundaries

- Never print or commit secret values. Preserve the doctors' value-free
  reporting and the existing permission deny lists.
- Do not touch `.env`, `.env.local`, or any Azure/Stripe/GitHub credential
  material. Don't run `az` commands — `azure-proof-deploy`'s skill exists
  precisely because billable Azure actions need owner authorization first,
  and nothing in this pass requires touching Azure.
- Do not delete `pruned-branches-20260831.txt` — archive it (§12).
- Do not force-push, rewrite history, or amend existing commits in any of
  the six repos — each repo commits independently; use normal new commits.
  This task assigns the executing agent the local integration/commit role,
  not permission to push, deploy, or post issue updates. Record each repo's
  initial status and HEAD; preserve unrelated edits and untracked files.
  Stage only explicit owned paths, never `git add -A`. Use `rmdir` only
  for still-empty scaffolds; if they gained content, leave them and report it.
- Runtime code under `dicon_serve/dicon_serve/` is read-only for this pass.
  §8 permits instruction-file edits, not changes to model/service code.

## 21. Prioritization rules

Work in this order; each tier should be fully verified (§14) before starting
the next:

**P0 — cheap, high-value, low-risk** (§6.1, §6.2's `dicon_serve` case,
§6.3, §6.6's directory cleanup and skill-link verification): archive stale root
files, collapse `dicon_serve/CLAUDE.md` to a pointer, fix
`speechrelay-play`'s misapplied reviewer files, delete `speechrelay-control`'s
empty `.codex`/`.agents` dirs, verify the existing Neon skill links.

**P1 — structural, cross-repo, still low-risk** (§7, §8 except §8.5, §6.9):
extract the orchestration content into one operational doc across all six
repos, fix the `AGENTS.md`/`CLAUDE.md` content placement in every repo,
consolidate `dicon_serve/docs/` sprawl per §12's classification approach.

**P2 — drift-detection infrastructure** (§10, §18.1, §18.2): extend the
sha-pin pattern to the design system and session-doctor scripts, align or
document the `.speechrelay/` naming drift, and — if budget allows — the
`AGENTS.md`/`CLAUDE.md` duplication hygiene check from §10's second worked
example.

**P3 — one-sentence documentation fixes** (§6.7, §15): issue-queue pointer
in each `AGENTS.md`, the e2e-coverage-honesty sentence in `speechrelay-play`.

If you run out of time/budget, stop after P0+P1 — those two tiers alone
resolve the majority of the "multiple sources of truth" and duplication
problems this pass exists to fix. Report P2/P3 as deferred and finish any
migration already started; §23's P2/P3 items are not required for P0+P1 completion.

## 22. Implementation phases

1. **Validate**: re-confirm the specific claims in §6 that matter most to
   your plan (line counts, byte-identical diffs) with your own tool calls —
   this document is accurate as of the audit that produced it, but repos may
   have moved since. Don't trust line numbers blindly for edits; re-read the
   actual current file first.
2. **Plan**: write a short (not a new file — just your own working notes)
   ordered task list following §21's tiers, scoped to what you'll actually
   do in this session. For every planned change, you should be able to
   answer at least one of: does this make "where does this functionality
   live," "what is authoritative," "what command do I run," or "is this
   file generated/vendored" faster to answer for the next agent? If a
   candidate change doesn't clearly do that, drop it rather than including
   it for completeness.
3. **P0 pass**: execute, verify per repo, commit per repo (one or more
   commits per repo touched — never one commit spanning repos, since
   they're separate git histories).
4. **P1 pass**: same discipline.
5. **P2/P3 pass** if budget allows.
6. **Final verification**: run §14's applicable checks for the final diff
   in every repo touched; reuse results if nothing relevant changed. Re-diff
   every `AGENTS.md`/`CLAUDE.md` pair for duplicated policy blocks.

Do not leave any repo half-migrated — if you start the `AGENTS.md`/
`CLAUDE.md` split in a repo, finish it there before moving to the next repo.

## 23. Exact deliverables

- [ ] Root: 5 stale `.md` files resolved — moved to a tracked archive
      location or (only for confirmed zero-unique-content duplicates)
      deleted, with reasoning stated for each; archive the branch-recovery
      log without losing its SHAs; preserve `session-kickoff.md` and this prompt
- [ ] `dicon_serve`: `CLAUDE.md` collapsed to a pointer; `AGENTS.md` stripped
      of routing details; existing `docs/DELEGATION.md` made authoritative,
      with conflicting active guidance and incoming references resolved
- [ ] `dicon_serve`: existing Neon skill symlinks verified and preserved
- [ ] `dicon_serve/docs/`: `DECISIONS.md`/`JOURNAL.md`/`OPEN_ITEMS.md`/
      `HISTORY.md`/`BACKLOG.md`/`HANDOFF.md` reviewed and consolidated per
      §12's classification (fewer overlapping *current* files, superseded
      material archived not deleted, each remaining file with a stated
      purpose)
- [ ] `speechrelay-control`: orchestration content extracted from
      `AGENTS.md`; hard invariants/architecture moved from `CLAUDE.md` into
      `AGENTS.md`; empty `.codex/`/`.agents/` deleted (or populated only if
      genuine Codex-specific functionality was identified)
- [ ] `speechrelay-play`: orchestration content extracted; duplicated
      "Writing" block removed from `CLAUDE.md`; tool-agnostic facts moved
      to `AGENTS.md`; both reviewer definitions corrected; e2e-coverage
      sentence added (sentence is P3, if budget allows)
- [ ] `speechrelay-www` / `-docs` / `-status`: orchestration content
      extracted; `AGENTS.md`/`CLAUDE.md` content-placement inversion fixed;
      duplicated "Writing" block removed from `CLAUDE.md`
- [ ] Every repo's `AGENTS.md`: one-line pointer to the actual issue queue
      location present (P3, if budget allows)
- [ ] Supplier pins and re-vendoring/comparison checks extended for `src/design/` and
      `session-doctor.mjs`/`check-text-hygiene.mjs`, mirroring
      `revendor-keystore.sh`'s shape, preserving control's deliberate variant
      and wiring checks into existing CI (P2, if budget allows)
- [ ] `.speechrelay/` manifest/evidence naming aligned or explicitly
      documented as a deliberate cross-language difference (P2, if budget
      allows)

## 24. Completion criteria

P0+P1 completion requires all mandatory §23 items and the criteria below.
Full completion also requires §23's P2/P3 fixes; the optional duplication
check in §10 may still be skipped with a reason.

- No `AGENTS.md`/`CLAUDE.md` pair in any of the six repos is byte-identical.
- No duplicated policy block remains between a repo's `AGENTS.md` and
  `CLAUDE.md`, including the 11-line "Writing" block; short pointers and
  necessary command references are acceptable.
- Active multi-CLI routing has one authority, `docs/DELEGATION.md`,
  referenced from each repo and the bootstrap/skill entry points. Historical
  citations may remain; durable local safety rules must remain discoverable.
- The five named stale root prompts and branch-recovery log are resolved
  under §12. `session-kickoff.md` still resolves, and this cleanup prompt
  remains untouched; unrelated root files are outside the archive task.
- Control's still-empty scaffolds are gone, or new configuration has a
  verified functional purpose. Pre-existing content discovered during
  validation is preserved and reported under §20.
- Playground reviewer definitions match its audio/session/transcript
  behavior. Local paths exist; any cross-repo evidence links are explicit.
- Applicable §14 checks pass for the final changes. Unavailable checks or
  unresolved failures are reported as verification gaps, not passes or full
  completion; pre-existing failures are identified from the baseline.
- No architecture constraint in §13 was violated.
- You did not introduce any new abstraction, framework, template engine,
  monorepo-tooling dependency, or provider-specific config tree created
  merely for symmetry.
- Every new check or script you added has a written answer to §10's seven
  questions (in your final report, not a new repo file).

## 25. Final report requirements

When done, report back with:

1. A checklist against §23, marked complete/skipped-with-reason.
2. For each repo touched: the exact verification commands you ran and
   their result (pass/fail/unavailable), not just "tests pass."
3. Any place where you deviated from this prompt's guidance and why —
   especially if §12's `docs/` consolidation didn't collapse as cleanly as
   expected (some of those files may turn out to be more load-bearing than
   this audit could tell from the outside), or if you found genuine
   Codex-specific functionality that justified populating `.codex/` rather
   than deleting it.
4. For any new automation you added (§10, §18): your answers to the seven
   questions, briefly.
5. Anything you found that looked like a genuine product bug (not an
   agent-infrastructure issue) while reading code for this pass — report it,
   don't fix it, since that's outside this pass's scope.
6. A short list of anything you deliberately left for a future pass (P2/P3
   items not completed, or anything you judged too risky to touch without
   the repo owner's explicit sign-off).

## 26. Final standard

The target is not "the most agent tooling." The target is the smallest,
clearest, most reliable engineering system that allows strong coding agents
to work autonomously for long periods without creating architectural drift,
duplicated knowledge, silent regressions, or unnecessary code.

When choosing between two solutions of similar reliability, prefer the one
with fewer concepts, fewer files, fewer dependencies, less duplicated
state, a clearer failure mode, lower maintenance cost, more conventional
tooling, and better mechanical verification.

Fix the evidenced duplication and drift in §6. Leave working systems alone.
