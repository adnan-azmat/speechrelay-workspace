"""Clone missing SpeechRelay components without changing existing checkouts."""

import subprocess
from pathlib import Path

from workspace_doctor import REPOS, ROOT


def restore(root: Path) -> None:
    for folder in REPOS:
        path = root / folder
        if path.exists() or path.is_symlink():
            if not (path / ".git").exists():
                raise SystemExit(f"{folder} already exists without Git metadata. Left untouched.")
            print(f"Keeping existing checkout at {folder}")
            continue
        repo = "speechrelay" if folder == "dicon_serve" else folder
        subprocess.run(
            ["git", "clone", f"https://github.com/adnan-azmat/{repo}.git", str(path)],
            check=True,
        )


if __name__ == "__main__":
    restore(ROOT)
