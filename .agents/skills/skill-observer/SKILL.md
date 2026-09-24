---
name: skill-observer
description: Use at the end of a SpeechRelay task, or when the owner corrects you, a check catches your mistake, or you repeat the same manual procedure a second time. Turns the observation into a proposed lesson, repository trap or skill change in the existing record, never into private memory.
---

# Skill observer

Capture only what would change a future agent's behaviour. Most tasks produce
nothing; say "no observation" and move on.

## Worth recording

- An owner correction, or a mistake that a check, reviewer or CI caught.
- A procedure done by hand twice that will recur.
- A skill that misrouted, was missing a step, or wasted context.

Not worth recording: one-off facts, anything already in `AGENTS.md`,
`docs/STANDING.md`, `docs/LESSONS.md`, a repository's `AGENTS.md` or
`dicon_serve/docs/DECISIONS.md`. Search those first (`grep -ri`).

## Where it goes

| observation | home |
|---|---|
| a trap in one repository | that repository's `AGENTS.md` |
| a cross-repository or lane lesson | `docs/LESSONS.md` |
| a standing rule from the owner | `docs/STANDING.md`, only when the owner stated it |
| a new skill, or a change to an existing one | a proposal for owner review (below) |

Never write to agent-private memory, scratch paths or tool-specific memory
files. In an orchestrator session the session cycle decides when these files
are written; a delegated lane reports its observation to the orchestrator
instead of editing them.

## Skill proposals

Do not create or edit a skill as a side effect of other work. Write the
proposal on the relevant GitHub issue (or a new `repo:cross-repo` issue
labelled `needs-owner`) with:

1. the evidence: what happened, how often, and the cost;
2. the change: the skill name, a one-line "use when", and the proposed text or
   diff, kept short with detail in reference files;
3. for a skill from the web: source URL, licence, pinned commit, and a note
   that its full text and scripts were read;
4. how it will be checked: the task that should trigger it and the one that
   should not.

A skill change lands only after review, with its `README.md` index line and a
`SOURCES.md` entry when it adapts outside work.
