# Skills index

Workspace skills for any coding agent. The `skill-finder` skill reads this
table, and only the chosen skill's `SKILL.md`, to route a task. Keep one line
per skill; a test checks that every skill folder is listed here.

| skill | use when |
|---|---|
| [skill-finder](skill-finder/SKILL.md) | unsure which skill, if any, fits the task in hand |
| [skill-observer](skill-observer/SKILL.md) | a mistake, correction or repeated manual procedure should become a lesson, trap or skill change |
| [speechrelay-ui](speechrelay-ui/SKILL.md) | page, component, layout, interaction or interface-copy work in the five site repositories |
| [live-checks](live-checks/SKILL.md) | any live check on production: signed-in playground, sign-in return, history, cross-account, quota, rollout, soak, fleet window |
| [webapp-testing](webapp-testing/SKILL.md) | driving a site in a headless browser: screenshots at 375/768/1440px, focus, console errors, UI bug reproduction |
| [systematic-debugging](systematic-debugging/SKILL.md) | a test, build, CI job or service misbehaves, before proposing a fix |
| [verification-before-completion](verification-before-completion/SKILL.md) | about to call work done, commit, push, move an issue to review or accept a lane |
| [delegating-lanes](../../.claude/skills/delegating-lanes/SKILL.md) | handing work to Codex/opencode CLI models or subagents |

Source, pinned commit and licence of each adapted skill: [SOURCES.md](SOURCES.md).
