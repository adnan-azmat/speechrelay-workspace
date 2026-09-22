"""Run local PostgreSQL primitive evidence; pass an installed PostgreSQL bin dir."""
import pathlib
import subprocess
import sys
import tempfile

base = pathlib.Path(sys.argv[1]).resolve()
evidence = pathlib.Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(prefix="sr213-") as directory:
    root = pathlib.Path(directory)
    data = root / "data"
    subprocess.run([str(base / "initdb"), "-D", str(data), "-A", "trust", "--no-locale"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    subprocess.run([str(base / "pg_ctl"), "-D", str(data), "-l", str(root / "server.log"),
                    "-o", f"-k {directory} -p 55439 -c listen_addresses=''", "-w", "start"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    try:
        result = subprocess.run(["node", str(evidence / "locking-213.cjs"), directory],
                                capture_output=True, text=True)
        (evidence / "213-locking.log").write_text(result.stdout + result.stderr)
        print(result.stdout + result.stderr, end="")
        result.check_returncode()
    finally:
        subprocess.run([str(base / "pg_ctl"), "-D", str(data), "-m", "fast", "-w", "stop"],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
