# Workspace repository for SpeechRelay sessions — design

> **Implemented and verified on 2026-09-17.** Kept as the record of what was
> decided and done. It is not a to-do list: current instructions are in
> `AGENTS.md` and `docs/HANDOFF.md`.

Date: 2026-09-17. Status: approved in direction by the owner (approach C,
layout approved, each session chooses the next session's work). Revised after
an independent review against `dicon_serve`'s existing workflow.

## Problem

Sessions are started with one pasted prompt kept in
`dicon_serve/docs/SESSION_PROMPT.md`. The cycle it describes is sound and is
kept: each session finishes its named tasks, chooses the next session's 2–5
tasks, asks the owner only what would block them, records the answers and
rewrites the handoff. What is wrong is where and how it is kept:

1. The file is 1,595 lines. Current rules, current state, traps and dated
   session history are interleaved, so every session reads all of it.
2. Workflow files govern all six repositories but live inside the core backend.
3. The handoff is stale: it says the queue has no `status:ready` issue, while
   54 were filed on 2026-09-17 (#113–#168, except #154 and #166).
4. The cycle does not say what makes tasks belong in one session.
5. The five site repositories describe a different, contradictory start
   ("pick a `status:ready` issue … not a hand-written prose prompt").

## Owner decisions this design follows

- Sessions run one at a time.
- One prompt, pasted from `~/repos/SpeechRelay`, works for every repository.
- Each session decides what the next session works on, preferring related
  tasks, and asks the owner the questions needed to unblock it.
- The workflow moves to a new workspace repository, and `~/repos/SpeechRelay`
  itself is that repository.
- The central issue queue stays at `adnan-azmat/speechrelay`.

## 1. Layout

`~/repos/SpeechRelay` becomes the private repository
`adnan-azmat/speechrelay-workspace`.

```
~/repos/SpeechRelay/
├── AGENTS.md                 workspace working agreement and session cycle
├── CLAUDE.md                 imports AGENTS.md
├── README.md                 the paste prompt and new-machine setup
├── docs/
│   ├── HANDOFF.md            current state and the next session's tasks
│   ├── STANDING.md           standing rules, decisions summary, corrections, owner-supplied items
│   ├── LESSONS.md            cross-repository traps and lane lessons
│   ├── DELEGATION.md         moved from dicon_serve
│   ├── specs/                this design
│   └── archive/              the old prompt file verbatim, the old cleanup prompt
├── scripts/workspace_doctor.py
├── tests/
├── .github/workflows/ci.yml
├── .claude/agents/docs-handoff.md
└── .claude/skills/delegating-lanes/SKILL.md
```

`.gitignore` excludes the six checkouts, delegation worktrees (`wt-*/`),
`.claude/settings.local.json`, and the fetched-tooling paths from decision #95
(`.agents/`, `.claude/skills/neon*`, `skills-lock.json`). Authored agents and
skills are tracked, as they already are in `dicon_serve`; this does not
contradict #95, which covers fetched tooling only.

Stays in `dicon_serve`: `docs/DECISIONS.md` (backend code, the Dockerfile,
Slurm jobs and CI cite it, so it remains the one decisions record), every
backend document, the backend agents (including `reviewer` and
`security-reviewer`) and the backend doctor.

Removed from `dicon_serve`: `docs/SESSION_PROMPT.md`, `docs/DELEGATION.md`,
`tests/test_session_prompt.py`, `.claude/agents/docs-handoff.md` and
`.claude/skills/delegating-lanes/`. Removed from the workspace root: the
`session-kickoff.md` symlink.

**The paste prompt.** It names the absolute path and states the cycle, so it
works even for an agent that does not load `AGENTS.md` by itself or starts in
the wrong directory:

```text
Continue SpeechRelay in /home3/adnan/repos/SpeechRelay.
Read /home3/adnan/repos/SpeechRelay/AGENTS.md and follow its session
cycle: do the tasks docs/HANDOFF.md names and verify them. Before
finishing, choose the next session's tasks, ask me any questions needed
to unblock them with your recommended option, record my answers and
update the handoff yourself so I can reuse this exact prompt next time.
```

On another machine only the path changes.

**Instruction loading.** Claude Code loads `CLAUDE.md` from every parent
directory, so work inside a nested repository or a `wt-*` worktree also sees the
workspace file. opencode also walks up directories. Codex stops at the git root
and caps project instructions at about 32 KiB. Therefore:

- The workspace `AGENTS.md` opens with its scope: the session cycle applies to
  an orchestrator session started from the workspace. A delegated lane, or an
  agent asked to do one task inside one repository, follows that repository's
  `AGENTS.md` and never commits because of the workspace file.
- The session cycle says explicitly to read the `AGENTS.md` of every repository
  a task touches; no tool is relied on to load nested files.
- The workspace `AGENTS.md` stays under 16 KiB.

## 2. The session cycle

Moves into the workspace `AGENTS.md`, condensed, keeping every rule the old
cycle states. Each bullet below is one line there.

**Start**
1. Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/STANDING.md`, `docs/LESSONS.md`,
   and the `AGENTS.md` of every repository the named tasks touch.
2. Run `python scripts/workspace_doctor.py`. Preserve other work: never reset
   or overwrite a checkout to make it match the handoff.
3. Record any owner answer the handoff lists as pending, then finish any
   unfinished task from the last session.
4. Reality wins over the handoff: check each named task against the issue, its
   latest comments and `git log -- <owned paths>` before trusting it. History
   and archive notes are evidence to check, not instructions.

**Work**
5. Take the 2–5 tasks `HANDOFF.md` names, in order. Claim each with
   `status:in-progress`. Before editing, write down its acceptance criteria,
   owned paths, invariants, tests and required evidence.
6. Follow the owning repository's `AGENTS.md` and checks. Smallest complete
   change; test what matters; review the final files and diff; never
   `git add -A`; commit with explicit paths. Pushing reviewed commits to `main`
   in the seven repositories is a standing permission; deployment, public
   exposure, legal publication and spending keep their existing authorization.
   Where an issue's own text conflicts with that (for example "one PR per
   repo"), ask the owner rather than choosing silently.
7. Finish, verify and record each task before starting the next. Keep GitHub
   progress enough to recover if the session is interrupted.

**Choose the next session's tasks**
8. Pick 2–5, fewer when large: unfinished work first, then the highest priority
   ready issues, grouped so they are related (same repository and files, or one
   user-facing area). Work on shared files, such as
   `speechrelay-www/src/design/` and its vendored copies, stays in one session.
   Check each is ready or what it needs from the owner.

**Ask**
9. Ask only what the next session needs: a product choice, clarification,
   access or approval. Each question names the issue, the decision, the
   recommended option, a short reason and its effect. Never ask for credentials
   in chat; never ask about ordinary engineering details or anything already in
   `dicon_serve/docs/DECISIONS.md`. Use plain text questions when no question
   tool exists. With no questions, say "No owner input needed for the next
   session."
10. Silence and a recommendation are not approval. Without an answer, save the
    handoff with the exact pending question and a safe alternate task. A reply
    that arrives after the summary still updates `DECISIONS.md`, the issue and
    the handoff.

**Record and hand off**
11. Write answers to `dicon_serve/docs/DECISIONS.md` and the affected issues.
    Update each touched issue: outcome, checks run, revisions, deployed versus
    local state, next safe action.
12. Rewrite `HANDOFF.md` in place under its maintenance contract. Put new
    standing rules in `STANDING.md`, cross-repository lessons in `LESSONS.md`,
    and repository-specific traps in that repository's `AGENTS.md`. Delete
    what no longer applies.
13. Keep durable results out of agent-private memory and scratch paths. If
    GitHub is unavailable, keep the handoff locally and report that the queue
    is not synchronized; never claim it is.
14. Commit and push the workspace repository, record which commits were pushed,
    and end with a short summary and "Reuse the same kickoff prompt."

## 3. Handoff documents

**`HANDOFF.md`** holds only: `Last updated: **YYYY-MM-DD**`, the maintenance
contract, the measured baseline (each SHA and test count one the session ran
itself, dated), what the last session landed, the next session's tasks as a
numbered list with why they belong together, pending owner questions, and live
holds. Its maintenance contract keeps the old wording: every session leaves the
file true, not merely updated; rewrite from what you measured; the file points
at `DECISIONS.md` and is not the record; replace facts, do not append dated
updates.

**`STANDING.md`** holds rules and facts that stay true across sessions and are
not repository-specific: standing authorizations and their limits, the
summary of decisions already made (each pointing at its `DECISIONS.md` entry),
corrections that prevent repeated work, what the owner must eventually supply,
and environment notes.

**`LESSONS.md`** holds cross-repository traps and lane lessons only, each still
true.

Where each section of the old `SESSION_PROMPT.md` goes:

| old section | destination |
|---|---|
| Paste this same prompt; Repeatable session cycle | workspace `AGENTS.md` and `README.md` |
| Current next-session navigation; Start here; Baseline | `HANDOFF.md`, rewritten from live state |
| Maintenance contract; Ending the session | `HANDOFF.md` contract and `AGENTS.md` steps 11–14 |
| Decisions already made; Standing rules; Email; What the owner is handling; Waiting on the owner; What the owner must supply; Corrections; Environment notes | `STANDING.md`, if still true; anything not already in `DECISIONS.md` is added there |
| Traps learned (all dated sections); Traps this repo has already sprung | still-true repository-specific traps to that repository's `AGENTS.md`; cross-repository ones to `LESSONS.md` |
| Lane lessons, measured | `LESSONS.md` if still true; the measured history stays in `DELEGATION.md` |
| Historical session notes and dated plans | `docs/archive/` only |

Every section is carried or explicitly archived; the implementation records
which, so nothing current is lost silently.

## 4. The first handoff

Written from the live queue at migration time.

- **Next session's tasks:** #124 (P0: Next.js off 16.3.2 in all five front
  ends) and #136 (the remaining `vitest` and `js-yaml` findings). Both change
  `package.json`, lockfiles and checks in the same five repositories.
- **Not yet:** #137 (CI advisory gate and Dependabot), until the owner answers
  the questions below.
- **Pending owner questions,** asked by the migration session before it ends:
  1. #124 and #137 say "one PR per repo", while pushing reviewed commits to
     `main` is standing permission. Recommended: push to `main` after checks,
     as for all other work; ask again only for risky changes.
  2. #137 adds a daily scheduled workflow to five private repositories, which
     uses metered GitHub Actions minutes, and Dependabot is a setting only the
     owner can enable. Recommended: run the audit on push and pull request only,
     and weekly rather than daily; the owner enables Dependabot.
- **Live holds carried over:** the owner holds #107 until further notice; #35,
  #43 and #108 are in review.
- **Grouping notes for later choices:** six issues edit
  `speechrelay-www/src/design/` (#168, #113, #114, #135, #149, #143); #125 and
  #160 both edit every `next.config.ts`; #125's CSP depends on what #163 does
  with Auth.js images.

## 5. Design guidance

No new mechanism. #168 writes `speechrelay-www/src/design/DESIGN_PRINCIPLES.md`,
vendors it into the consumers and makes it required reading in each site's
`AGENTS.md`. The workspace `AGENTS.md` says front-end tasks read it once it
exists.

## 6. Workspace doctor

`scripts/workspace_doctor.py`, standard library only, read-only, never prints
credentials. For each repository it reports: present, current branch versus the
default branch named in that repository's manifest (a mismatch is a failure),
clean or dirty, ahead or behind `origin` (no fetch unless `--fetch`), HEAD, and
the result of that repository's own doctor run from its directory
(`python scripts/session_doctor.py` or `pnpm doctor`). It checks that the tasks
`HANDOFF.md` names are open issues when GitHub is reachable. Anything it cannot
check is `unknown`, never success. `--json` for machine output.

## 7. Guards

`tests/test_handoff.py`, ported from `dicon_serve/tests/test_session_prompt.py`:

- `HANDOFF.md` has a parseable `Last updated: **YYYY-MM-DD**`, states its
  maintenance contract, and names `dicon_serve/docs/DECISIONS.md`.
- Its next-session section is a numbered list of 2–5 items, or states why less
  ready work exists. The test counts list items, not issue numbers.
- `HANDOFF.md` and `LESSONS.md` each stay under 300 lines.
- `README.md` contains the paste prompt; `AGENTS.md` names `docs/HANDOFF.md`
  and `scripts/workspace_doctor.py`, and is under 16 KiB.

The SHA-resolution check needs the private checkouts, which CI does not have,
so it lives in the doctor and runs locally at the start and end of a session,
not in CI.

`tests/test_workspace_doctor.py` covers clean, dirty, missing, non-git and
wrong-branch checkouts with temporary repositories. CI runs both test files.

## 8. Migration

Order is chosen so no pushed state ever points at a file that does not exist.

1. `git init` in `~/repos/SpeechRelay` and write `.gitignore`. Commit locally.
2. Write `AGENTS.md`, `CLAUDE.md`, `README.md`.
3. Copy `DELEGATION.md`, `docs-handoff.md` and `delegating-lanes` in, updating
   internal paths. Record the source `dicon_serve` SHA in the commit message,
   since history does not cross repositories.
4. Copy `SESSION_PROMPT.md` verbatim to `docs/archive/`, then build
   `HANDOFF.md`, `STANDING.md` and `LESSONS.md` by the table in section 3.
5. Add the doctor, the tests and CI. Verify (section 9). Create the private
   GitHub repository and push.
6. The five site repositories: rewrite each "Session start and end" paragraph
   to point at the workspace cycle, and point the `DELEGATION.md` link at the
   workspace. Add the repository-specific traps from step 4. Verify and push.
   A push to `speechrelay-www` redeploys it; only `AGENTS.md` changes.
7. `dicon_serve`: remove the moved files; point `AGENTS.md` and `README.md` at
   the workspace; add its repository-specific traps; change
   `.speechrelay/repo.json` `governance_tests` and the CI governance step to the
   two-file command already allowed by `scripts/repo_manifest.py`; add a
   `DECISIONS.md` entry for this owner decision. Verify and push last.
8. Remove the `session-kickoff.md` symlink; archive
   `AGENTIC_REPO_TRANSFORMATION_PROMPT.md`; commit and push the workspace.
9. Ask the owner the two questions in section 4 and record the answers.

## 9. Verification

- Workspace: `pytest tests -q` passes, and each new check fails against a broken
  input (stale date, missing contract, oversized handoff, one or six next-session
  items, dirty or wrong-branch checkout).
- `dicon_serve`: the governance tests, the session doctor and the fast tier pass.
- Each site repository: `pnpm format:check` and `pnpm doctor`.
- Searching all seven repositories for `SESSION_PROMPT`, `session-kickoff` and
  `dicon_serve/docs/DELEGATION` finds nothing outside `docs/archive/` and
  `dicon_serve/docs/DECISIONS.md`.
- A read-only dry run with each available agent (Claude Code subagent, and
  `codex` and `opencode` if installed and within quota), started with only the
  paste prompt: each reports that it would take #124 and #136, would read the
  site repositories' `AGENTS.md`, and would choose the next tasks and ask its
  questions before handing off. A nested run inside `speechrelay-www` confirms
  the scope line stops a single-repo task from following the workspace cycle.

## Out of scope

Planning sessions beyond the next one, moving the issue queue, splitting
`DECISIONS.md`, parallel sessions, and implementing any of the 54 issues.
