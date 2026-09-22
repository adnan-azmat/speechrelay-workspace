## Outcome

Future implementation agents can plan and critique UI work against SpeechRelay’s approved identity without depending on a particular agent provider.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `workspace 813f522; core eb29c64; docs 619fb8a`.

Workspace frontend instructions require suitable skills but other agents fall back to principles. The audit found repeated routine visual review holds. Owner approved routine UI acceptance and invited skill improvements. Impeccable source inspected at `83c2c735777c68e30ea536ab9cc97f7843456945`: https://github.com/pbakaus/impeccable/tree/83c2c735777c68e30ea536ab9cc97f7843456945 . Its launcher can download a binary; copying that setup blindly is unnecessary here.

## Scope and owned paths

Owner: `cross-repo`. `.agents/skills/speechrelay-ui/`, workspace `AGENTS.md` frontend section and `docs/DELEGATION.md`; update references in standing records only when changed. Product files and global/personal agent configuration excluded.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Create one repository-local skill with YAML name/description and focused references for flow planning, copy clarity, responsive adaptation, failure states and screenshot critique. Follow available skill-creator guidance.
- Adapt only relevant Impeccable prose at the inspected SHA, retain Apache licence/attribution and identify adaptations. Do not install its launcher, binaries, automatic downloads or hooks.
- Existing DECISIONS and DESIGN_PRINCIPLES remain authorities; no competing PRODUCT.md/DESIGN.md or second token system.
- Workspace AGENTS points to the canonical skill so Claude/Codex/other agents can read the same Markdown. A standalone site checkout retains the existing principles fallback; absence of an optional provider is not a blocker.
- Route ordinary page/component work through plan → implement → rendered critique; reserve brand alternatives for actual owner decisions. Preserve owner gates and producer-before-consumer pinning.
- Do not reinterpret Impeccable severity scores as this queue’s priority labels.

## Acceptance criteria

- A fresh agent given workspace AGENTS can locate the skill and select only applicable references.
- A playback layout task preserves Transcript identity and requests all three screenshot widths and keyboard evidence.
- A settings task covers unknown mutation outcomes; a static pricing task does not acquire auth/network dependencies.
- Skill installation cannot authorize public exposure, storage, legal wording or commercial access.

## Design and visual evidence

No visual change required; do not modify application UI.

## Verification

Workspace checks: `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q` and `PATH=/home3/adnan/conda-envs/dicon-cpu/bin:$PATH python scripts/workspace_doctor.py --probe-github`. Run affected repositories’ existing checks if applicable; do not create check receipts for dirty trees.

Validate with the available skill-creator `scripts/quick_validate.py <skill-path>` and manually forward-test the two example task prompts without editing products. Record portability/fallback results. No browser extension or paid tool required.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency or owner input. Recheck shared-path ownership before claiming.

Small/medium; bounded documentation/skill implementer. Orchestrator reviews authority boundaries and realistic forward-test output.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
