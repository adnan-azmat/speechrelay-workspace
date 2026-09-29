#!/bin/bash
# One dry-run of each ship subcommand, three times, with an empty spool and
# journal: CPU seconds (user+sys), wall seconds and max RSS from wait4 rusage.
set -u
cd "$1"
PY=/home3/adnan/conda-envs/dicon-cpu/bin/python
W=$(mktemp -d)
mkdir -p $W/spool; : > $W/usage.jsonl
export DICON_CONTENT_SPOOL=$W/spool DICON_CONTENT_BLOB_ACCOUNT=x DICON_USAGE_JOURNAL=$W/usage.jsonl DICON_USAGE_BLOB_ACCOUNT=x
$PY - "$PY" <<'PYEOF'
import os, subprocess, sys, time
py = sys.argv[1]
for cmd in (["usage", "ship", "--dry-run"], ["content", "ship", "--dry-run"]):
    for run in range(1, 4):
        start = time.monotonic()
        proc = subprocess.Popen([py, "-m", "dicon_serve", *cmd], stdout=subprocess.DEVNULL)
        _, status, ru = os.wait4(proc.pid, 0)
        print(f"{' '.join(cmd)}\trun{run}\tcpu_s={ru.ru_utime + ru.ru_stime:.2f}\t"
              f"wall_s={time.monotonic() - start:.2f}\tmaxrss_mb={ru.ru_maxrss / 1024:.0f}\t"
              f"exit={os.waitstatus_to_exitcode(status)}", flush=True)
PYEOF
$PY -c "import sys; from dicon_serve import cli; print('torch imported by cli:', 'torch' in sys.modules, 'modules:', len(sys.modules))"
rm -rf $W
