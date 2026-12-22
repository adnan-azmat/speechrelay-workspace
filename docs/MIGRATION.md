# Moving SpeechRelay to another machine

The [workspace setup](../README.md#set-up-a-development-workspace) restores the
source of all seven repositories from GitHub. It does not require SSH access to
the old host. The component directories are independent Git checkouts. Rerunning
the setup command skips existing checkouts, including ones with local work.

## Verify the source

1. In a fresh directory, follow the workspace setup. Use a full clone so the
   handoff checks can find historical revisions.
2. Run `git status -sb` and `git fetch origin` in the workspace. Check
   `git rev-list --left-right --count HEAD...origin/main` for two zeros.
3. Run `python3 scripts/workspace_doctor.py --fetch --probe-github` from the
   workspace with GitHub CLI authenticated. Check each component's branch,
   ahead/behind counts, local changes and CI result. An unknown local doctor
   result on a new machine often means check receipts have not been generated.
   Regenerate them using the repository instructions after installing dependencies.
4. In a Python environment with pytest 9, run `python3 -m pytest tests -q`.
   Each component has its own checks in its AGENTS.md and CI workflow.

## Restore the development tools

- **Web apps.** Use the Node version in each `.nvmrc` and the pnpm version in
  its package.json. Run `pnpm install --frozen-lockfile` inside each site.
  The website, docs and status scaffold are static. The playground and control
  plane provide `.env.example` files. Use isolated development credentials.
- **Streaming service.** Follow the [core setup](https://github.com/adnan-azmat/speechrelay#readme)
  for CPU dependencies. Historical cluster paths in experiment records are
  provenance. Adjust scheduler paths and data mounts for a new compute host.
  Use an approved compute node for model work.
- **Maintenance.** The live-check scripts resolve the core and playground from
  their own location. Activate the core Python environment or set
  `SPEECHRELAY_PYTHON` to its interpreter. Regenerate browser state on the new
  host. Keep test-login material out of the checkout. Restoring source does
  not authorize a fleet window or deployment.

## Verify private assets before retiring the old machine

| Dependency | Recovery check |
| --- | --- |
| Service artifacts | Confirm access to the private Azure model container and the deployed model version. In a separate private directory, verify both int8 manifests, the diarizer and SHA256SUMS following [worker provisioning](https://github.com/adnan-azmat/speechrelay/blob/main/deploy/azure/cloud-init.yaml). Verify the pinned worker image is available in the registry. |
| Accounts and stored sessions | Confirm access to the production Neon project, Azure Table and Blob storage. Review the [restore drill](https://github.com/adnan-azmat/speechrelay/blob/main/docs/RESTORE.md). The database restore does not recover keys, audio or usage journals. Check the current retention window separately. |
| Sites, DNS and auth | Reauthenticate to GitHub, the hosting projects, DNS, Azure and OAuth providers. Confirm access to signing and service secrets through their private stores. Relink hosting projects without deploying. Keep account recovery methods independent of the old host. |
| Research inputs | Checkpoint sources, training data, evaluation audio and some experiment outputs are separate from the serving artifacts. Preserve any unique, authorized inputs in private storage before deleting the originals. |
| Local development | Review `git worktree list`, `git status --short` and `git stash list` in every checkout. Preserve unfinished work separately. Never upload whole worktrees, local login state, raw logs or environment files to a public repository. |

The workspace branch `archive/modal-measurements` holds experiment evidence.
The core branches `archive/benchmark-driver-isolation` and
`research/heat4-serving-20260924` preserve earlier work. The control plane tag
`archive/issue-215-checkpoint` preserves an intermediate implementation.
None is needed to check out the current main branches.
