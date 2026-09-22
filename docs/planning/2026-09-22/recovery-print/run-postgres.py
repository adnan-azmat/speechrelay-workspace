"""Standalone actual-handler races; never connects to production or loads env files."""
import os
import pathlib
import subprocess
import sys
import tempfile
base = pathlib.Path(sys.argv[1]).resolve()
evidence = pathlib.Path(__file__).resolve().parent
workspace = evidence.parents[3]
with tempfile.TemporaryDirectory(prefix='sr213-') as directory:
    root = pathlib.Path(directory)
    data = root / 'data'
    subprocess.run([str(base / 'initdb'), '-D', str(data), '-A', 'trust', '--no-locale'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    subprocess.run([str(base / 'pg_ctl'), '-D', str(data), '-l', str(root / 'server.log'), '-o', f"-k {directory} -p 55439 -c listen_addresses=''", '-w', 'start'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    try:
        env = dict(os.environ, SR213_SOCKET=directory)
        with (evidence / 'concurrency.log').open('w') as log:
            result = subprocess.run(['pnpm', 'exec', 'vitest', 'run', '--config', str(evidence / 'vitest.config.mts'), 'concurrency.test.ts'], cwd=workspace / 'speechrelay-control', env=env, stdout=log, stderr=subprocess.STDOUT)
        print(f'Actual-handler PostgreSQL suite exit: {result.returncode}')
        result.check_returncode()
    finally:
        subprocess.run([str(base / 'pg_ctl'), '-D', str(data), '-m', 'fast', '-w', 'stop'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
