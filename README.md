# SpeechRelay

SpeechRelay transcribes live conversations on CPUs and identifies who said what. I built it with AI coding agents, from the first performance experiments through deployment and ongoing maintenance.

**How I worked with agents**

- **Research.** Agents compared CPU and GPU startup times using the same audio. The [experiment report](docs/planning/2026-10-20/modal-experiments/README.md) shows why a fast warm worker could still leave the first caller waiting.
- **Deployment.** Agents helped turn the streaming service into a [repeatable Azure deployment](https://github.com/adnan-azmat/speechrelay/tree/main/deploy/azure) with model integrity checks and worker health probes.
- **Maintenance.** Each session starts with a [handoff](docs/HANDOFF.md). Agents check issues, split work across repositories, run tests, and leave evidence for the next session. I keep product decisions, spending, and public releases under human review.

[How I delegate work](docs/DELEGATION.md) · [Agent instructions](AGENTS.md) · [Automated checks](scripts/workspace_doctor.py)

## Explore the code

| Component | What it does |
| --- | --- |
| [Streaming service](https://github.com/adnan-azmat/speechrelay) | Speech recognition, speaker tracking and infrastructure |
| [Control plane](https://github.com/adnan-azmat/speechrelay-control) | Accounts, API keys, usage and billing |
| [Playground](https://github.com/adnan-azmat/speechrelay-play) | Browser-based transcription |
| [Website](https://github.com/adnan-azmat/speechrelay-www) | Product pages and shared design system |
| [Documentation](https://github.com/adnan-azmat/speechrelay-docs) | Guides and API reference |
| [Status page](https://github.com/adnan-azmat/speechrelay-status) | Standalone scaffold |

## Set up a development workspace

With Git and Python 3.10 or newer, run

```bash
git clone https://github.com/adnan-azmat/speechrelay-workspace.git SpeechRelay
cd SpeechRelay
python3 scripts/restore_workspace.py
python3 scripts/workspace_doctor.py --no-repo-doctors
```

The setup script clones the six components inside this folder. It leaves existing checkouts untouched. See [Moving to another machine](docs/MIGRATION.md) for dependencies, private assets, and verification.

## Start an agent session

Open a coding agent in the workspace root and use this prompt.

```text
Continue SpeechRelay in this workspace.
Read AGENTS.md and follow its session cycle. Do the tasks docs/HANDOFF.md
names and verify them. Before finishing, choose the next session's tasks,
ask me any questions needed to unblock them, record my answers and update
the handoff so I can reuse this prompt next time.
```
