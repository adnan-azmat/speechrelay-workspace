#!/bin/bash
#SBATCH --partition=defq
#SBATCH --cpus-per-task=4
#SBATCH --time=00:20:00
#SBATCH --job-name=sr265
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-29/ship-265/job-%j.out
echo "== before (dicon_serve e5a7064)"; bash /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-29/ship-265/measure.sh /home3/adnan/.cache/sr265-before
echo "== after (working tree with the lazy import)"; bash /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-29/ship-265/measure.sh /home3/adnan/repos/SpeechRelay/dicon_serve
echo "== new test against the old cli.py (must fail)"; cd /home3/adnan/.cache/sr265-before && /home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests/test_cli_imports.py -q 2>&1 | tail -4
