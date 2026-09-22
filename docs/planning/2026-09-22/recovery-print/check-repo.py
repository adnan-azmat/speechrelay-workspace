"""Run the repository's required checks and retain actual exit codes."""
import json
import os
from pathlib import Path
import subprocess
import sys
import time

root = Path(__file__).resolve().parents[4]
repo = sys.argv[1]
out = Path(__file__).resolve().parent
results = []
env = os.environ.copy()
if repo == "speechrelay-control":
    env["DATABASE_URL"] = "postgresql://replace-me"
checks = ["format:check", "lint", "typecheck", "test", "build", "text-hygiene"]
if "check-bundle" in json.loads((root / repo / "package.json").read_text())["scripts"]:
    checks.insert(-1, "check-bundle")
for check in checks:
    started = time.monotonic()
    with (out / f"{repo}-{check.replace(':', '-')}.log").open("w") as log:
        result = subprocess.run(["pnpm", check], cwd=root / repo, env=env, stdout=log, stderr=subprocess.STDOUT)
    results.append({"check": check, "exit": result.returncode, "seconds": round(time.monotonic()-started, 2)})
    (out / f"{repo}-checks.json").write_text(json.dumps(results, indent=2)+"\n")
    print(repo, check, result.returncode, flush=True)
    if result.returncode:
        sys.exit(result.returncode)
