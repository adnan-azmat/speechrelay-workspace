# #265 ship units without the model stack: CPU measurement (session 23)

`measure.sh` runs `usage ship --dry-run` and `content ship --dry-run` three
times each with an empty journal and spool, and reads CPU, wall time and max
RSS from `wait4`. `job.sbatch` ran it on a compute node (Slurm 16534,
`job-16534.out`) for dicon_serve `e5a7064` (a worktree) and for the lazy
import (committed as `adf4cec`), then ran the new
`tests/test_cli_imports.py` against the old `cli.py`, where it fails.

| tree | CPU s per run | max RSS | modules after `import cli` |
| --- | --- | --- | --- |
| before (`e5a7064`) | 1.81–1.87 | 400–406 MB | 1082, torch imported |
| after (`adf4cec`) | 0.08 | 23 MB | 156, no torch |

This is the conda environment on a compute node, not the container; the
container's own effect is measured on the fleet in `../window-265/`.
`job-16533.out` is the first attempt, which failed because `/usr/bin/time`
is absent on the node.
