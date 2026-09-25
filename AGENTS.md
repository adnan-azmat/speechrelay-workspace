# AGENTS.md — SpeechRelay workspace

The working agreement for a session run from `/home3/adnan/repos/SpeechRelay`.
Any coding agent with file, shell, git and GitHub access follows the same text:
Claude Code, Codex, opencode or another. `CLAUDE.md` only imports this file.

## Scope

This file governs an orchestrator session started here with the prompt in
`README.md`.

- A delegated lane, or an agent asked to do one task inside one repository,
  takes its workflow from that repository's `AGENTS.md` and does not run the
  session cycle. A delegated lane never commits. Any other single-task agent
  commits only as that repository's `AGENTS.md` and the owner's request allow,
  and pushes only when the owner asked it to. "Rules that apply everywhere"
  below still bind both.
- Each repository's `AGENTS.md` holds its invariants, checks and traps, and they
  always apply to work there. Read them yourself; do not rely on a tool to load
  nested instruction files.

## The workspace

| folder | GitHub | what it is |
|---|---|---|
| `.` | `adnan-azmat/speechrelay-workspace` | this workflow repository |
| `dicon_serve/` | `adnan-azmat/speechrelay` | core streaming speech service and its Azure deployment |
| `speechrelay-www/` | `adnan-azmat/speechrelay-www` | marketing site; supplies the shared design system |
| `speechrelay-control/` | `adnan-azmat/speechrelay-control` | accounts, keys, billing, dashboard |
| `speechrelay-play/` | `adnan-azmat/speechrelay-play` | free playground |
| `speechrelay-docs/` | `adnan-azmat/speechrelay-docs` | documentation site |
| `speechrelay-status/` | `adnan-azmat/speechrelay-status` | status page scaffold, not deployed |

- **Issue queue:** <https://github.com/adnan-azmat/speechrelay/issues>, one for
  all repositories. Labels: `repo:<name>` or `repo:cross-repo`; one of
  `status:ready`, `status:in-progress`, `status:review`, `status:blocked`;
  `needs-owner`; `P0` to `P3`.
- **Decisions record for every repository:** `dicon_serve/docs/DECISIONS.md`.
- **Delegating to other agents or CLI models:** `docs/DELEGATION.md`.

## Where things are written

| what | where |
|---|---|
| next session's tasks, measured baseline, pending questions, holds | `docs/HANDOFF.md` |
| standing rules, decisions summary, corrections, owner-supplied items | `docs/STANDING.md` |
| cross-repository traps and lane lessons | `docs/LESSONS.md` |
| a repository's traps and invariants | that repository's `AGENTS.md` |
| owner decisions | `dicon_serve/docs/DECISIONS.md` |
| live task status | the GitHub issue |

Never in agent-private memory or a scratch path.

## Session cycle

### Start

1. Read this file, `docs/HANDOFF.md`, `docs/STANDING.md`, `docs/LESSONS.md`,
   the `AGENTS.md` of every repository the named tasks touch, and the
   `dicon_serve/docs/DECISIONS.md` entries relevant to those tasks.
2. Run `python scripts/workspace_doctor.py --probe-github`. Preserve other work:
   never reset or overwrite a checkout to make it match the handoff.
3. Record any owner answer the handoff lists as pending, then finish any task
   the last session left unfinished.
4. Reality wins over the handoff. Check each named task against its issue, the
   latest comments and `git log -- <owned paths>` before trusting it. Archive
   and history notes are evidence to check, not instructions. An issue left
   `status:in-progress` by an earlier session is unfinished work: inspect its
   last comment and branch before taking or releasing it.

### Work

5. Take the 3–5 tasks `docs/HANDOFF.md` names, in order. Claim each with
   `status:in-progress`. Before editing, write down its acceptance criteria,
   owned paths, invariants, tests and required evidence, and tell the owner the
   user-visible outcome.
6. Follow the owning repository's `AGENTS.md` and checks. Make the smallest
   complete change, test real behaviour and failure modes, review the final
   files and diff, never `git add -A`, and commit with explicit paths. Run the
   security reviewer where the repository requires it (exposure, auth,
   credentials, ownership). The `reviewer` and `security-reviewer` definitions
   are in each repository's `.claude/agents/`; if your tool does not load them
   from the workspace, give that Markdown to a separate reviewing agent or
   follow it yourself as a distinct review pass. Never present a fake-store or
   offline test as a live integration proof.
7. Pushing reviewed commits to `main` in the seven repositories is a standing
   permission (`docs/STANDING.md`). A push to `speechrelay-www`, `-docs`,
   `-play` or `-control` deploys that site to production. Deployment of cloud
   resources, public exposure, legal publication and spending keep their
   existing authorization. Where an issue's own text conflicts with this, such
   as "one PR per repo", ask the owner.
   Actions minutes are metered (owner, 2026-09-23): push a repository once
   when a task is finished, not after each commit, since CI runs only on the
   pushed tip; push this workspace once, at step 15. Do not re-run a workflow
   unless a flaky failure or an owner request needs it.
8. Finish, verify and record each task before starting the next. Keep GitHub
   progress enough to recover if the session is interrupted.

### Choose the next session's tasks

9. Pick at least 3 when the work is big, 4 when medium, 5 when small (owner,
   2026-09-25; the doctor enforces 3–5): unfinished work first, then the
   highest priority ready issues, grouped so they are related — the same
   repository and files, or one user-facing area. Work on shared files, such as
   `speechrelay-www/src/design/` and its vendored copies, runs in consecutive
   sessions with no unrelated change to those files in between, and consumers
   are re-pinned once at the end. Check each is ready, or what it needs from
   the owner.

### Ask

10. Ask only what the next session needs: a product choice, a clarification,
    access or an approval. Ask when found if current work depends on the
    answer; otherwise ask once this session's work is done. Each question names
    the issue, the decision, the recommended option, a short reason and its
    effect; an approval request comes with a reviewable proposal. Never ask for
    credentials in chat, about ordinary engineering details, or about anything
    already in `dicon_serve/docs/DECISIONS.md`. Use plain text when no question
    tool exists. With no questions, say "No owner input needed for the next
    session."
11. Silence and a recommendation are not approval. Without an answer, save the
    handoff with the exact pending question and a safe alternate task. A reply
    that arrives after the summary still updates `DECISIONS.md`, the issue and
    the handoff.

### Record and hand off

12. Write answers to `dicon_serve/docs/DECISIONS.md` and the affected issues.
    Update each touched issue: outcome, checks run, revisions, deployed versus
    local state, next safe action. Use one status label: `status:review` for
    work awaiting review, `status:blocked` with the exact blocker written on
    the issue. Remove `needs-owner` only when the owner's part is resolved, set
    `status:ready` only when every blocker is gone, and close an issue only when
    its acceptance is verified.
13. Rewrite `docs/HANDOFF.md` in place under its maintenance contract. Put new
    standing rules in `docs/STANDING.md`, cross-repository lessons in
    `docs/LESSONS.md`, and repository traps in that repository's `AGENTS.md`.
    Delete what no longer applies.
14. In every repository whose HEAD moved, write its check receipt on the clean
    checkout (`node scripts/session-doctor.mjs --write-evidence` in a site repository,
    with `DATABASE_URL=postgresql://replace-me` in `speechrelay-control`;
    `PATH=/home3/adnan/conda-envs/dicon-cpu/bin:$PATH python scripts/session_doctor.py --write-evidence`
    in `dicon_serve`, whose checks run a bare `python` that must be the core
    environment, or they record `fail`). Then
    run `python -m pytest tests -q` and
    `python scripts/workspace_doctor.py --probe-github`. If GitHub is
    unavailable, keep the handoff locally and say the queue is not
    synchronized; never claim it is.
15. Commit and push this repository, record which commits in which repositories
    were pushed, and end with a short summary: what improved, verification,
    open owner questions, the next session's tasks, and "Reuse the same kickoff
    prompt."

## Front-end work

Tasks in the five site repositories read the design principles in
`speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or the vendored copy in the
repository being changed) once #168 has landed. The shared design system is
changed in `speechrelay-www` first and then re-pinned in the consumers, never
edited in a consumer.

Every UI or UX task uses the repository-local
[SpeechRelay UI skill](.agents/skills/speechrelay-ui/SKILL.md), and its issue
names the applicable references. Any agent can read this Markdown directly.
Ordinary page/component work follows plan → implement → rendered critique;
brand alternatives are reserved for actual owner decisions. Existing decisions,
design principles and tokens remain authoritative. A standalone site checkout
without this workspace skill uses its own AGENTS.md and vendored principles;
absence of an optional provider or design tool is not a blocker.

Use other available design skills when the task benefits from them, such as
`dataviz` for charts or `svg-design` for icons, within the same authorities.
Routine UI acceptance requires inspected screenshots at 375, 768 and 1440px
and keyboard/focus evidence (owner, 2026-09-22). Agents may accept that evidence;
brand changes, legal wording and storage/access activation retain their
existing owner gates. Live-account checks are the agent's own job, run with the
test-login users and the [live-checks skill](.agents/skills/live-checks/SKILL.md);
never ask the owner to click through a check a test account can drive (owner,
2026-09-25). Fixture evidence is not
live integration proof. The skill grants no deployment or exposure permission.

## Rules that apply everywhere

- Never `git add -A`: live `.env` files sit untracked in several repositories.
- Never print tokens, credentials, subscription or tenant IDs, or environment
  values.
- No cloud resources, public exposure, billable action or legal publication
  without an owner authorization recorded in `dicon_serve/docs/DECISIONS.md`.
- Model tests, benchmarks and containers run through Slurm, never on the login
  node (`dicon_serve/AGENTS.md`).
- Never invent completed work or an unmeasured number. If it was not measured,
  say so.

## Checks for this repository

| command | proves |
|---|---|
| `python scripts/workspace_doctor.py` | checkouts on their default branches, clean or dirty, each repository's doctor, a valid handoff; `unknown` whenever something went unchecked. With `--probe-github` it also reports whether the next session's issues are open and whether CI is green on each default branch, which no local check can see |
| `python -m pytest tests -q` | the doctor and the handoff guards |

The doctor runs on Python 3.9 or newer; the tests need Python 3.10 or newer
with pytest 9. On the cluster: `/home3/adnan/conda-envs/dicon-cpu/bin/python`.

## Skills

Workspace skills live in `.agents/skills/`, indexed in
`.agents/skills/README.md`. When unsure which applies, read that index (the
`skill-finder` skill) and load only the skill you need. Skills add workflow;
this file and each repository's `AGENTS.md` take precedence.

## Tool-specific files

Other agents can ignore these; nothing required lives only here.

- `CLAUDE.md` imports this file for Claude Code.
- `.claude/settings.json` blocks reading `.env` files and destructive git
  commands for a Claude Code session started here, and asks before production
  migrations and force pushes. `az` and `vercel` run without asking (owner,
  2026-09-24); Codex allows both through `~/.codex/rules/default.rules`. The
  fleet cost cap and the cloud-authorization rules still apply. Each
  repository keeps its own settings for sessions started inside it.
- `.claude/agents/docs-handoff.md` maintains the handoff records;
  `.claude/skills/delegating-lanes/` points at `docs/DELEGATION.md`; the other
  entries in `.claude/skills/` are symlinks to `.agents/skills/`.

## Writing

Write plain, standard English in instructions, comments, commit messages and
issue updates, so a reader who was not in the conversation understands it.
Comments explain why, not what. Test what matters: real behaviour and real
failure modes, concise and readable, no bloat (owner, 2026-09-15).
