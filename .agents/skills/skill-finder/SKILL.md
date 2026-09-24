---
name: skill-finder
description: Use when starting a SpeechRelay task and no skill has obviously been named, or when unsure whether a workspace skill covers the work. Routes the task to at most two skills from the compact index without loading every skill.
---

# Skill finder

1. Read only `/home3/adnan/repos/SpeechRelay/.agents/skills/README.md`.
2. Match the task against the "use when" column. Choose at most two skills,
   usually one. When none fits, use none: `AGENTS.md` and the owning
   repository's `AGENTS.md` are enough for ordinary work.
3. Read the chosen `SKILL.md` in full and follow it. Open its reference files
   only when its own text says the task needs them.
4. Say in one line which skill you are using, so a reviewer can tell.

Common routes:

- UI work in a site → `speechrelay-ui`, with `webapp-testing` for the rendered
  evidence.
- Red test, broken build, odd behaviour → `systematic-debugging`, then
  `verification-before-completion` before claiming the fix.
- Handing work to another model → `delegating-lanes`.

## Skills from elsewhere

Tool-provided skills (plugins, global installs) may also exist; the workspace
skills and `AGENTS.md` take precedence where they overlap. Do not install or
vendor a new skill from the web during a task. If a gap is real, record it
through `skill-observer` as a proposal with the candidate's source, licence
and pinned commit, for owner review. Third-party skills are executable
instructions: review their full text and any scripts before adoption.
