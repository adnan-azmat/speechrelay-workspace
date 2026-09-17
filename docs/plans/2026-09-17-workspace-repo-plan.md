# Workspace Repository Implementation Plan

> **Implemented and verified on 2026-09-17.** Kept as the record of what was
> decided and done. It is not a to-do list: current instructions are in
> `AGENTS.md` and `docs/HANDOFF.md`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/home3/adnan/repos/SpeechRelay` into the git repository `adnan-azmat/speechrelay-workspace` that holds the one session cycle, a short handoff and a workspace doctor, and move the workflow files out of `dicon_serve` without losing any rule that is still true.

**Architecture:** A documentation-first repository beside (and around) six gitignored checkouts. One stdlib Python script (`scripts/workspace_doctor.py`) reports the state of all checkouts and validates `docs/HANDOFF.md`; pytest guards pin the handoff contract. The five site repositories and `dicon_serve` are edited only to point at the workspace, with pushes ordered so nothing pushed ever links to a missing file.

**Tech Stack:** Markdown, Python 3.9+ standard library (tests with pytest 9.1.1), git 2.43, GitHub CLI, GitHub Actions.

**Spec:** `docs/specs/2026-09-17-workspace-repo-design.md`.

## Global Constraints

- Paste prompt, verbatim:
  ```text
  Continue SpeechRelay in /home3/adnan/repos/SpeechRelay.
  Read /home3/adnan/repos/SpeechRelay/AGENTS.md and follow its session
  cycle: do the tasks docs/HANDOFF.md names and verify them. Before
  finishing, choose the next session's tasks, ask me any questions needed
  to unblock them with your recommended option, record my answers and
  update the handoff yourself so I can reuse this exact prompt next time.
  ```
- Workspace GitHub repository: `adnan-azmat/speechrelay-workspace`, private. Issue queue stays `adnan-azmat/speechrelay`.
- `docs/HANDOFF.md` and `docs/LESSONS.md`: under 300 lines each. Workspace `AGENTS.md`: under 16 KiB (16384 bytes).
- `docs/HANDOFF.md` must contain `Last updated: **YYYY-MM-DD**`, the phrase `Every session must leave this file true`, the path `dicon_serve/docs/DECISIONS.md`, and a `## Next session` section with a numbered list of 2–5 items (fewer only with a line containing `Why fewer:`).
- `dicon_serve/docs/DECISIONS.md` stays in `dicon_serve` and stays the one decisions record.
- Never `git add -A`; stage explicit paths. Never print credentials, tokens, subscription or tenant IDs, or environment values.
- Python on this cluster: `/home3/adnan/conda-envs/dicon-cpu/bin/python` (3.10, pytest 9.1.1). Scripts stay 3.9-compatible (`from __future__ import annotations`, no `match`).
- Commit messages end with `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`.
- Plain English everywhere; comments only for a non-obvious why.
- Push order: workspace (Task 6) → five site repositories (Task 7) → `dicon_serve` (Task 8) → workspace cleanup (Task 9).

Shorthand used below: `W=/home3/adnan/repos/SpeechRelay`, `PY=/home3/adnan/conda-envs/dicon-cpu/bin/python`.

---

### Task 1: Initialise the workspace repository

**Files:**
- Create: `$W/.gitignore`
- Track: `$W/docs/specs/2026-09-17-workspace-repo-design.md`, `$W/docs/plans/2026-09-17-workspace-repo-plan.md`

**Interfaces:**
- Produces: a local git repository at `$W` on branch `main` that ignores the six checkouts.

- [ ] **Step 1: Confirm all six checkouts are clean and record their HEADs**

Run:
```bash
cd $W && for r in dicon_serve speechrelay-www speechrelay-control speechrelay-play speechrelay-docs speechrelay-status; do echo "$r $(git -C $r rev-parse --short HEAD) dirty=$(git -C $r status --porcelain | wc -l)"; done
```
Expected: `dirty=0` for all six. If any is dirty, stop and report it; do not continue.

- [ ] **Step 2: Initialise on `main`**

```bash
cd $W && git init -q && git symbolic-ref HEAD refs/heads/main
```

- [ ] **Step 3: Write `.gitignore`**

```gitignore
# The six repositories are separate checkouts; this repository never tracks them.
/dicon_serve/
/speechrelay-www/
/speechrelay-control/
/speechrelay-play/
/speechrelay-docs/
/speechrelay-status/

# Delegation lanes create worktrees here (docs/DELEGATION.md).
/wt-*/

# Fetched agent tooling is ignored, not tracked (#95 in dicon_serve/docs/DECISIONS.md).
.agents/
.claude/skills/neon*/
skills-lock.json
.claude/settings.local.json

__pycache__/
.pytest_cache/
```

- [ ] **Step 4: Verify nothing from the checkouts is visible**

Run: `cd $W && git status --porcelain --untracked-files=all`
Expected: only `.gitignore`, `AGENTIC_REPO_TRANSFORMATION_PROMPT.md`, `docs/plans/...`, `docs/specs/...`, and `session-kickoff.md`. No path under a checkout.

- [ ] **Step 5: Commit**

```bash
cd $W && git add .gitignore docs/specs/2026-09-17-workspace-repo-design.md docs/plans/2026-09-17-workspace-repo-plan.md
git commit -qm "Start the workspace repository with its design and plan

The session workflow governs six repositories, so it moves out of dicon_serve
into this repository, which is the folder sessions already start from.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 2: Workspace doctor

**Files:**
- Create: `$W/scripts/workspace_doctor.py`
- Create: `$W/tests/conftest.py`
- Test: `$W/tests/test_workspace_doctor.py`

**Interfaces:**
- Produces (module `workspace_doctor`):
  - `REPOS: tuple[str, ...]`, `HANDOFF_LINE_LIMIT = 300`, `CONTRACT`, `DECISIONS`, `NEXT_HEADING = "## Next session"`, `FEWER_MARKER = "Why fewer:"`
  - `default_branch(repo: Path) -> str | None`
  - `inspect_repo(repo: Path, fetch: bool = False) -> dict` with keys `name`, `status` (`ok|unknown|fail`), `problems`, `notes`, and when a git repo: `branch`, `head`, `dirty`, `ahead`, `behind`, `default_branch`
  - `run_repo_doctor(repo: Path, timeout: int = 300) -> dict` with `overall` and optionally `exit`/`reason`
  - `next_session_section(text: str) -> str | None`, `next_session_items(section: str) -> list[str]`
  - `handoff_problems(text: str) -> list[str]`
  - `unresolved_shas(text: str, root: Path) -> list[str]`
  - `build_report(root: Path, fetch: bool, repo_doctors: bool, probe_github: bool) -> dict`
  - `main(argv: list[str] | None = None) -> int` (1 when `overall == "fail"`)

- [ ] **Step 1: Write `tests/conftest.py`**

```python
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

GIT = ["git", "-c", "user.name=test", "-c", "user.email=test@example.com"]


def git(repo: Path, *args: str) -> str:
    return subprocess.run(
        [*GIT, "-C", str(repo), *args], check=True, capture_output=True, text=True
    ).stdout.strip()


@pytest.fixture
def make_repo():
    def _make(path: Path, branch: str = "main", manifest: bool = True) -> Path:
        path.mkdir(parents=True)
        git(path, "init", "-q")
        git(path, "symbolic-ref", "HEAD", f"refs/heads/{branch}")
        if manifest:
            (path / ".speechrelay").mkdir()
            (path / ".speechrelay" / "manifest.json").write_text('{"default_branch": "main"}\n')
            git(path, "add", ".speechrelay/manifest.json")
        git(path, "commit", "-q", "--allow-empty", "-m", "init")
        return path

    return _make
```

- [ ] **Step 2: Write the failing tests `tests/test_workspace_doctor.py`**

```python
from pathlib import Path

import workspace_doctor as doctor
from conftest import git

VALID_HANDOFF = """# Handoff

Last updated: **2026-09-17**

Every session must leave this file true. Decisions: dicon_serve/docs/DECISIONS.md.

## Next session

1. #124 first task
2. #136 second task
"""


def test_clean_repo_on_default_branch_is_ok(tmp_path, make_repo):
    report = doctor.inspect_repo(make_repo(tmp_path / "speechrelay-www"))
    assert report["status"] == "ok"
    assert report["dirty"] is False


def test_dirty_repo_is_noted_not_failed(tmp_path, make_repo):
    repo = make_repo(tmp_path / "speechrelay-www")
    (repo / "scratch.txt").write_text("work in progress\n")
    report = doctor.inspect_repo(repo)
    assert report["status"] == "ok"
    assert report["dirty"] is True
    assert any("uncommitted" in note for note in report["notes"])


def test_wrong_branch_fails(tmp_path, make_repo):
    repo = make_repo(tmp_path / "speechrelay-www")
    git(repo, "checkout", "-q", "-b", "perf/engine-efficiency")
    report = doctor.inspect_repo(repo)
    assert report["status"] == "fail"
    assert "expected main" in report["problems"][0]


def test_missing_repo_fails(tmp_path):
    report = doctor.inspect_repo(tmp_path / "speechrelay-play")
    assert report["status"] == "fail"
    assert report["problems"] == ["missing"]


def test_plain_folder_inside_a_git_parent_is_not_a_repository(tmp_path, make_repo):
    parent = make_repo(tmp_path / "workspace")
    child = parent / "speechrelay-docs"
    child.mkdir()
    report = doctor.inspect_repo(child)
    assert report["status"] == "fail"
    assert report["problems"] == ["not a git repository"]


def test_unreadable_manifest_is_unknown_not_ok(tmp_path, make_repo):
    report = doctor.inspect_repo(make_repo(tmp_path / "speechrelay-status", manifest=False))
    assert report["status"] == "unknown"


def test_core_manifest_is_read(tmp_path, make_repo):
    repo = make_repo(tmp_path / "dicon_serve", manifest=False)
    (repo / ".speechrelay").mkdir()
    (repo / ".speechrelay" / "repo.json").write_text('{"repository": {"default_branch": "main"}}\n')
    assert doctor.default_branch(repo) == "main"


def test_repo_without_doctor_script_is_unknown(tmp_path, make_repo):
    result = doctor.run_repo_doctor(make_repo(tmp_path / "speechrelay-www"))
    assert result["overall"] == "unknown"


def test_unresolved_sha_is_reported_and_real_sha_is_not(tmp_path, make_repo):
    repo = make_repo(tmp_path / "dicon_serve")
    real = git(repo, "rev-parse", "--short", "HEAD")
    text = f"dicon_serve at `{real}`\ndicon_serve at `deadbee`\nno repository `abcdef1`\n"
    assert doctor.unresolved_shas(text, tmp_path) == ["deadbee on a line naming dicon_serve"]


def _workspace(tmp_path, make_repo, handoff=VALID_HANDOFF):
    for name in doctor.REPOS:
        make_repo(tmp_path / name)
    (tmp_path / "docs").mkdir()
    (tmp_path / "docs" / "HANDOFF.md").write_text(handoff)
    return tmp_path


def test_main_passes_on_a_healthy_workspace(tmp_path, make_repo):
    root = _workspace(tmp_path, make_repo)
    assert doctor.main(["--root", str(root), "--no-repo-doctors", "--json"]) == 0


def test_main_fails_when_one_checkout_is_on_the_wrong_branch(tmp_path, make_repo):
    root = _workspace(tmp_path, make_repo)
    git(root / "speechrelay-play", "checkout", "-q", "-b", "feature")
    assert doctor.main(["--root", str(root), "--no-repo-doctors"]) == 1


def test_main_fails_when_the_handoff_is_broken(tmp_path, make_repo):
    root = _workspace(tmp_path, make_repo, handoff="# Handoff\n")
    assert doctor.main(["--root", str(root), "--no-repo-doctors"]) == 1
```

- [ ] **Step 3: Run to confirm failure**

Run: `cd $W && $PY -m pytest tests/test_workspace_doctor.py -q`
Expected: collection error `ModuleNotFoundError: No module named 'workspace_doctor'`.

- [ ] **Step 4: Write `scripts/workspace_doctor.py`**

```python
#!/usr/bin/env python3
"""Read-only readiness report for the SpeechRelay workspace.

Reports the six checkouts and validates docs/HANDOFF.md. Anything it cannot
check is reported as unknown, never as ok. It fetches only with --fetch and
never prints environment values or credentials.
"""

from __future__ import annotations

import argparse
import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPOS = (
    "dicon_serve",
    "speechrelay-www",
    "speechrelay-control",
    "speechrelay-play",
    "speechrelay-docs",
    "speechrelay-status",
)
QUEUE = "adnan-azmat/speechrelay"
HANDOFF_LINE_LIMIT = 300
CONTRACT = "Every session must leave this file true"
DECISIONS = "dicon_serve/docs/DECISIONS.md"
NEXT_HEADING = "## Next session"
FEWER_MARKER = "Why fewer:"


def _git(repo: Path, *args: str) -> tuple[int, str]:
    result = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True)
    return result.returncode, result.stdout.strip()


def default_branch(repo: Path) -> str | None:
    core = repo / ".speechrelay" / "repo.json"
    site = repo / ".speechrelay" / "manifest.json"
    try:
        if core.is_file():
            return json.loads(core.read_text())["repository"]["default_branch"]
        if site.is_file():
            return json.loads(site.read_text())["default_branch"]
    except (ValueError, KeyError, TypeError):
        return None
    return None


def inspect_repo(repo: Path, fetch: bool = False) -> dict:
    report: dict = {"name": repo.name, "problems": [], "notes": []}
    if not repo.is_dir():
        report["status"] = "fail"
        report["problems"].append("missing")
        return report
    code, top = _git(repo, "rev-parse", "--show-toplevel")
    # A plain folder inside the workspace repository resolves to the workspace
    # root, so a zero exit code alone does not prove this is a checkout.
    if code != 0 or Path(top).resolve() != repo.resolve():
        report["status"] = "fail"
        report["problems"].append("not a git repository")
        return report
    if fetch and _git(repo, "fetch", "--quiet", "origin")[0] != 0:
        report["notes"].append("fetch failed; ahead and behind may be stale")
    report["branch"] = _git(repo, "branch", "--show-current")[1]
    report["head"] = _git(repo, "rev-parse", "--short", "HEAD")[1]
    report["dirty"] = bool(_git(repo, "status", "--porcelain")[1])
    code, counts = _git(repo, "rev-list", "--left-right", "--count", "HEAD...@{upstream}")
    if code == 0 and len(counts.split()) == 2:
        report["ahead"], report["behind"] = (int(n) for n in counts.split())
    else:
        report["ahead"] = report["behind"] = "unknown"
    expected = default_branch(repo)
    report["default_branch"] = expected or "unknown"
    if expected is None:
        report["status"] = "unknown"
        report["notes"].append("default branch unknown: no readable manifest")
    elif report["branch"] != expected:
        report["status"] = "fail"
        current = report["branch"] or "(detached)"
        report["problems"].append(f"on branch {current}, expected {expected}")
    else:
        report["status"] = "ok"
    if report["dirty"]:
        report["notes"].append("uncommitted changes: preserve them")
    return report


def run_repo_doctor(repo: Path, timeout: int = 300) -> dict:
    if (repo / "scripts" / "session_doctor.py").is_file():
        command = [sys.executable, "scripts/session_doctor.py", "--json"]
    elif (repo / "scripts" / "session-doctor.mjs").is_file():
        command = ["node", "scripts/session-doctor.mjs", "--json"]
    else:
        return {"overall": "unknown", "reason": "no doctor script"}
    try:
        result = subprocess.run(command, cwd=repo, capture_output=True, text=True, timeout=timeout)
    except (OSError, subprocess.TimeoutExpired) as error:
        return {"overall": "unknown", "reason": type(error).__name__}
    try:
        data = json.loads(result.stdout)
    except ValueError:
        return {"overall": "unknown", "reason": f"unreadable output (exit {result.returncode})"}
    overall = data.get("overall") if isinstance(data, dict) else None
    if overall is None:
        overall = "ok" if result.returncode == 0 else "attention"
    return {"overall": overall, "exit": result.returncode}


def next_session_section(text: str) -> str | None:
    lines = text.splitlines()
    for index, line in enumerate(lines):
        if line.strip() == NEXT_HEADING:
            body = []
            for following in lines[index + 1 :]:
                if following.startswith("## "):
                    break
                body.append(following)
            return "\n".join(body)
    return None


def next_session_items(section: str) -> list[str]:
    return [line for line in section.splitlines() if re.match(r"^\d+\.\s", line)]


def handoff_problems(text: str) -> list[str]:
    problems = []
    match = re.search(r"Last updated:\s*\*\*(\d{4}-\d{2}-\d{2})\*\*", text)
    try:
        if not match:
            raise ValueError
        datetime.date.fromisoformat(match.group(1))
    except ValueError:
        problems.append("no parseable 'Last updated: **YYYY-MM-DD**' line")
    if CONTRACT not in text:
        problems.append("maintenance contract missing")
    if DECISIONS not in text:
        problems.append(f"does not name {DECISIONS}")
    section = next_session_section(text)
    if section is None:
        problems.append(f"no '{NEXT_HEADING}' section")
    else:
        count = len(next_session_items(section))
        if count > 5 or (count < 2 and FEWER_MARKER not in section):
            problems.append(
                f"next session lists {count} tasks; expected 2-5, or fewer with '{FEWER_MARKER}'"
            )
    lines = len(text.splitlines())
    if lines >= HANDOFF_LINE_LIMIT:
        problems.append(f"{lines} lines; keep it under {HANDOFF_LINE_LIMIT}")
    return problems


def unresolved_shas(text: str, root: Path) -> list[str]:
    problems = []
    for line in text.splitlines():
        shas = re.findall(r"`([0-9a-f]{7,40})`", line)
        if not shas:
            continue
        repos = [root / name for name in REPOS if name in line and (root / name).is_dir()]
        # A shallow clone lacks the history to answer, so it is skipped, not judged.
        usable = [r for r in repos if _git(r, "rev-parse", "--is-shallow-repository")[1] == "false"]
        if not usable:
            continue
        for sha in shas:
            if not any(_git(r, "cat-file", "-e", f"{sha}^{{commit}}")[0] == 0 for r in usable):
                names = ", ".join(r.name for r in usable)
                problems.append(f"{sha} on a line naming {names}")
    return problems


def _issue_state(number: str) -> str:
    command = ["gh", "issue", "view", number, "-R", QUEUE, "--json", "state", "--jq", ".state"]
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return "unknown"
    return result.stdout.strip() if result.returncode == 0 else "unknown"


def build_report(root: Path, fetch: bool, repo_doctors: bool, probe_github: bool) -> dict:
    repos = []
    for name in REPOS:
        info = inspect_repo(root / name, fetch)
        if repo_doctors and info["status"] != "fail":
            info["doctor"] = run_repo_doctor(root / name)
        repos.append(info)
    handoff: dict = {"problems": [], "tasks": {}}
    path = root / "docs" / "HANDOFF.md"
    if not path.is_file():
        handoff["problems"].append("docs/HANDOFF.md missing")
    else:
        text = path.read_text(encoding="utf-8")
        handoff["problems"] += handoff_problems(text)
        handoff["problems"] += [f"unresolved SHA {p}" for p in unresolved_shas(text, root)]
        for item in next_session_items(next_session_section(text) or ""):
            found = re.search(r"#(\d+)", item)
            if found:
                number = found.group(1)
                handoff["tasks"][f"#{number}"] = _issue_state(number) if probe_github else "unknown"
        closed = [issue for issue, state in handoff["tasks"].items() if state == "CLOSED"]
        if closed:
            handoff["problems"].append("next-session tasks already closed: " + ", ".join(closed))
    if any(r["status"] == "fail" for r in repos) or handoff["problems"]:
        overall = "fail"
    elif any(r["status"] == "unknown" for r in repos):
        overall = "unknown"
    else:
        overall = "ok"
    return {"schema": 1, "overall": overall, "repos": repos, "handoff": handoff}


def render(report: dict) -> str:
    lines = []
    for repo in report["repos"]:
        line = f"{repo['name']:<21} {repo['status']:<8}"
        if "branch" in repo:
            line += (
                f" {repo['branch'] or '(detached)'}@{repo['head']}"
                f" dirty={repo['dirty']} ahead={repo['ahead']} behind={repo['behind']}"
            )
        if "doctor" in repo:
            line += f" doctor={repo['doctor']['overall']}"
        lines.append(line)
        lines += [f"    problem: {p}" for p in repo["problems"]]
        lines += [f"    note: {n}" for n in repo["notes"]]
    handoff = report["handoff"]
    lines.append("handoff               " + ("fail" if handoff["problems"] else "ok"))
    lines += [f"    problem: {p}" for p in handoff["problems"]]
    lines += [f"    next task {issue}: {state}" for issue, state in handoff["tasks"].items()]
    lines.append(f"OVERALL: {report['overall']}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--json", action="store_true", help="emit JSON")
    parser.add_argument("--fetch", action="store_true", help="git fetch each checkout first")
    parser.add_argument("--probe-github", action="store_true", help="check next-session issues are open")
    parser.add_argument("--no-repo-doctors", action="store_true", help="skip each repository's own doctor")
    parser.add_argument("--root", type=Path, default=ROOT, help=argparse.SUPPRESS)
    args = parser.parse_args(argv)
    report = build_report(args.root, args.fetch, not args.no_repo_doctors, args.probe_github)
    print(json.dumps(report, indent=2, sort_keys=True) if args.json else render(report))
    return 1 if report["overall"] == "fail" else 0


if __name__ == "__main__":
    sys.exit(main())
```

- [ ] **Step 5: Run the tests**

Run: `cd $W && $PY -m pytest tests/test_workspace_doctor.py -q`
Expected: `12 passed`.

- [ ] **Step 6: Prove a guard fails against broken code**

Temporarily change `elif report["branch"] != expected:` to `elif False:` and run the same command.
Expected: `test_wrong_branch_fails` and `test_main_fails_when_one_checkout_is_on_the_wrong_branch` fail. Restore the line and rerun: `12 passed`.

- [ ] **Step 7: Run it against the real workspace, doctors skipped**

Run: `cd $W && $PY scripts/workspace_doctor.py --no-repo-doctors`
Expected: all six repositories `ok` on `main`; `handoff fail` with `docs/HANDOFF.md missing` (written in Task 4); `OVERALL: fail`.

- [ ] **Step 8: Commit**

```bash
cd $W && git add scripts/workspace_doctor.py tests/conftest.py tests/test_workspace_doctor.py
git commit -qm "Add a read-only workspace doctor for the six checkouts and the handoff

It fails on a checkout off its manifest's default branch, the staleness that
once left the session prompt naming perf/engine-efficiency, and reports
anything it cannot check as unknown.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 3: Move delegation files and archive the old prompts

**Files:**
- Create: `$W/docs/DELEGATION.md` (copy of `dicon_serve/docs/DELEGATION.md`, paths updated)
- Create: `$W/.claude/skills/delegating-lanes/SKILL.md` (copy, paths updated)
- Create: `$W/.claude/agents/docs-handoff.md` (adapted)
- Create: `$W/docs/archive/SESSION_PROMPT-2026-09-17.md` (verbatim copy)
- Create: `$W/docs/archive/AGENTIC_REPO_TRANSFORMATION_PROMPT.md` (verbatim move)
- Create: `$W/docs/archive/README.md`

Originals in `dicon_serve` are removed only in Task 8.

- [ ] **Step 1: Record the source SHA and copy**

```bash
cd $W && SRC=$(git -C dicon_serve rev-parse --short HEAD) && echo "$SRC"
mkdir -p docs/archive .claude/skills/delegating-lanes .claude/agents
cp dicon_serve/docs/DELEGATION.md docs/DELEGATION.md
cp dicon_serve/.claude/skills/delegating-lanes/SKILL.md .claude/skills/delegating-lanes/SKILL.md
cp dicon_serve/.claude/agents/docs-handoff.md .claude/agents/docs-handoff.md
cp dicon_serve/docs/SESSION_PROMPT.md docs/archive/SESSION_PROMPT-2026-09-17.md
mv AGENTIC_REPO_TRANSFORMATION_PROMPT.md docs/archive/
cmp dicon_serve/docs/SESSION_PROMPT.md docs/archive/SESSION_PROMPT-2026-09-17.md && echo identical
```
Expected: a short SHA, then `identical`.

- [ ] **Step 2: Update paths in `docs/DELEGATION.md`**

Run `grep -n "AGENTS.md\|SESSION_PROMPT\|\.claude/\|docs/\|CLAUDE.md" docs/DELEGATION.md` and edit each hit:
- The intro line naming who points here becomes: "Every repository's `AGENTS.md` and the workspace `AGENTS.md` point here, and so does `.claude/skills/delegating-lanes/`."
- `docs/SESSION_PROMPT.md` references become `docs/HANDOFF.md` (current state) or `docs/archive/SESSION_PROMPT-2026-09-17.md` (for "Per-session lane scorecards ... under *Lane lessons, measured*").
- Paths that name core-only files (`docs/DECISIONS.md`, `scripts/session_doctor.py`, `.speechrelay/repo.json`, `slurm/`, `tests/`) become `dicon_serve/...`.
- The "Subagent models" section names `dicon_serve/.claude/agents/`.
- `R=/home3/adnan/repos/SpeechRelay` and the `wt-lN` worktree paths stay as they are.
Do not change any measured-history text other than paths.

- [ ] **Step 3: Update `.claude/skills/delegating-lanes/SKILL.md`**

Change each `docs/DELEGATION.md` to `docs/DELEGATION.md` relative to the workspace root and state once, near the top: "The authority is `/home3/adnan/repos/SpeechRelay/docs/DELEGATION.md`." Change any `CLAUDE.md`/`AGENTS.md` reference to name `dicon_serve/AGENTS.md` where it means the core rules.

- [ ] **Step 4: Adapt `.claude/agents/docs-handoff.md`**

Keep the frontmatter name and model. Replace the mission and table so it reads:

```markdown
# Docs / handoff maintainer

## Mission

Keep the records a future session can trust. Sessions orient themselves from
these files; a stale or optimistic record costs more than a missing one.

**`docs/HANDOFF.md` is current state, not a diary.** Follow its maintenance
contract: rewrite the baseline and next-session sections from measured facts,
replace facts instead of appending dated updates, keep it under 300 lines.
Live work status belongs on the issues.

## Where each fact goes

| record | what lands there |
|---|---|
| `docs/HANDOFF.md` | next session's tasks, measured baseline, pending owner questions, live holds |
| `docs/STANDING.md` | standing rules and authorizations, decisions summary, corrections, owner-supplied items, environment notes |
| `docs/LESSONS.md` | cross-repository traps and lane lessons still true |
| a repository's `AGENTS.md` | that repository's traps and invariants |
| `dicon_serve/docs/DECISIONS.md` | settled trade-offs and owner decisions, adopted and rejected |
| `dicon_serve/docs/OPEN_ITEMS.md` | a limit discovered or removed |
| `dicon_serve/docs/AZURE_VALIDATION.md` | cloud and hardware campaign results |
| `dicon_serve/docs/LICENSING.md` | licence determinations |
| `dicon_serve/docs/DEPLOYMENT.md` | config, capacity and operational rules in force |
```

Keep the existing "You must NOT" section, changing only file paths to the workspace or `dicon_serve/` forms above.

- [ ] **Step 5: Write `docs/archive/README.md`**

```markdown
# Archive

Superseded workflow documents, kept verbatim as evidence. Nothing here is a
current instruction; check any fact against the repositories before relying on
it.

| file | what it was |
|---|---|
| `SESSION_PROMPT-2026-09-17.md` | `dicon_serve/docs/SESSION_PROMPT.md` at `dicon_serve` <SRC from Step 1>, the session bootstrap before this repository existed |
| `AGENTIC_REPO_TRANSFORMATION_PROMPT.md` | the one-off agentic-infrastructure cleanup brief used before 2026-09-17 |

## Where the old session prompt's sections went

(Filled in by Task 4, one row per `##`/`###` heading of the old file.)
```

Replace `<SRC from Step 1>` with the actual SHA before saving.

- [ ] **Step 6: Commit**

```bash
cd $W && git add docs/DELEGATION.md .claude/skills/delegating-lanes/SKILL.md .claude/agents/docs-handoff.md docs/archive/README.md docs/archive/SESSION_PROMPT-2026-09-17.md docs/archive/AGENTIC_REPO_TRANSFORMATION_PROMPT.md
git commit -qm "Move delegation rules and the handoff agent into the workspace

Copied from dicon_serve <SRC> with paths updated; history does not cross
repositories, so this commit names its source. The old session prompt is
archived verbatim.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 4: Split the old prompt into HANDOFF, STANDING and LESSONS

**Files:**
- Create: `$W/docs/HANDOFF.md`, `$W/docs/STANDING.md`, `$W/docs/LESSONS.md`
- Create (staged, not yet committed in their repositories): `$W/scratch-traps/<repo>.md` for each repository that receives traps — kept outside git by adding `/scratch-traps/` to `.gitignore` in this task and deleting the folder in Task 9.
- Modify: `$W/docs/archive/README.md` (section map)
- Test: `$W/tests/test_handoff.py`

**Interfaces:**
- Consumes: `workspace_doctor.handoff_problems`, `HANDOFF_LINE_LIMIT`.
- Produces: `docs/HANDOFF.md` whose `## Next session` lists `#124` and `#136`; trap lists consumed by Tasks 7 and 8.

- [ ] **Step 1: Write the failing guard `tests/test_handoff.py`**

```python
from pathlib import Path

import pytest

import workspace_doctor as doctor

ROOT = Path(__file__).resolve().parents[1]

PROMPT = """Continue SpeechRelay in /home3/adnan/repos/SpeechRelay.
Read /home3/adnan/repos/SpeechRelay/AGENTS.md and follow its session
cycle: do the tasks docs/HANDOFF.md names and verify them. Before
finishing, choose the next session's tasks, ask me any questions needed
to unblock them with your recommended option, record my answers and
update the handoff yourself so I can reuse this exact prompt next time."""

VALID = """# Handoff

Last updated: **2026-09-17**

Every session must leave this file true. Decisions: dicon_serve/docs/DECISIONS.md.

## Next session

1. #124 first
2. #136 second

## Pending owner questions

1. A question
"""


def test_real_handoff_satisfies_its_contract():
    assert doctor.handoff_problems((ROOT / "docs" / "HANDOFF.md").read_text()) == []


def test_lessons_stay_short():
    lines = len((ROOT / "docs" / "LESSONS.md").read_text().splitlines())
    assert lines < doctor.HANDOFF_LINE_LIMIT


def test_readme_carries_the_exact_paste_prompt():
    assert PROMPT in (ROOT / "README.md").read_text()


def test_agents_leads_to_the_handoff_and_doctor_and_stays_small():
    agents = ROOT / "AGENTS.md"
    text = agents.read_text()
    assert "docs/HANDOFF.md" in text and "scripts/workspace_doctor.py" in text
    assert agents.stat().st_size < 16384


def test_valid_handoff_has_no_problems():
    assert doctor.handoff_problems(VALID) == []


@pytest.mark.parametrize(
    "broken, expected",
    [
        (VALID.replace("**2026-09-17**", "2026-09-17"), "Last updated"),
        (VALID.replace("**2026-09-17**", "**2026-13-40**"), "Last updated"),
        (VALID.replace("Every session must leave this file true", "Update this"), "contract"),
        (VALID.replace("dicon_serve/docs/DECISIONS.md", "DECISIONS"), "DECISIONS.md"),
        (VALID.replace("2. #136 second\n", ""), "lists 1 tasks"),
        (VALID.replace("2. #136 second\n", "".join(f"{n}. #{n} t\n" for n in range(2, 7))), "lists 6 tasks"),
        (VALID.replace("## Next session", "## Later"), "no '## Next session'"),
        (VALID + "filler\n" * 300, "keep it under 300"),
    ],
)
def test_each_guard_fails_on_broken_input(broken, expected):
    assert any(expected in problem for problem in doctor.handoff_problems(broken))


def test_fewer_tasks_are_allowed_with_a_reason():
    text = VALID.replace("2. #136 second\n", "Why fewer: only one ready task exists.\n")
    assert doctor.handoff_problems(text) == []
```

- [ ] **Step 2: Run to confirm the real-file tests fail and the synthetic ones pass**

Run: `cd $W && $PY -m pytest tests/test_handoff.py -q`
Expected: 4 failures (`FileNotFoundError` for HANDOFF, LESSONS, README, AGENTS); the 10 synthetic tests pass.

- [ ] **Step 3: Classify every section of the old prompt**

Run: `grep -n "^## \|^### " docs/archive/SESSION_PROMPT-2026-09-17.md`
For each heading, read the section and decide per item, using the spec's table (section 3):
- still-true standing rule, decision summary, correction, owner-supplied item, email fact, environment note → `docs/STANDING.md`;
- trap specific to one repository → `scratch-traps/<repo>.md`;
- cross-repository trap or lane lesson → `docs/LESSONS.md`;
- current navigation, baseline, holds → input to `docs/HANDOFF.md`;
- dated plans, session intents, landed-work narratives, superseded items → archive only.

"Still true" means verified now: for a trap, `grep`/`git log` shows the code or config it describes still exists; for a rule, it is not superseded by a later `dicon_serve/docs/DECISIONS.md` entry (search it by topic). When unsure whether an item is still true, keep it and mark it `(unverified 2026-09-17)`. For every decision summary in STANDING, name its `DECISIONS.md` heading; if a decision has no entry there, list it for Task 8 Step 5 to add.

Record the outcome in `docs/archive/README.md` under "Where the old session prompt's sections went", one row per heading: `| heading | destination(s) | note |`.

Delegation option: this step may be given to one Opus subagent with this task's text, the spec and the archive path, instructed to write only `docs/STANDING.md`, `docs/LESSONS.md`, `scratch-traps/*.md` and the archive map, and to commit nothing. The orchestrator then reads every output file in full and spot-checks at least ten "still true" claims before accepting.

- [ ] **Step 4: Write `docs/STANDING.md`**

Structure, in this order, each section containing only verified items, one short paragraph or bullet each:

```markdown
# Standing rules and facts

Rules and facts that stay true across sessions and are not specific to one
repository. Each decision points at its entry in
`dicon_serve/docs/DECISIONS.md`, which is the record; this file is a summary.
When a fact here stops being true, change it or delete it.

## Authorizations and their limits
## Decisions already made — do not re-open
## Corrections that prevent repeated work
## Handled by the owner — do not wait on it or do it
## What the owner must eventually supply
## Environment notes
```

- [ ] **Step 5: Write `docs/LESSONS.md`**

```markdown
# Lessons

Cross-repository traps and lane lessons that are still true. Repository-specific
traps live in that repository's `AGENTS.md`. Keep this under 300 lines: delete a
lesson when it stops applying, and merge lessons that say the same thing.

## Traps
## Lane lessons
```

Each entry: one bold one-line claim, then at most three lines of evidence (date, what happened).

- [ ] **Step 6: Measure the baseline for the handoff**

Run and keep the output:
```bash
cd $W && for r in dicon_serve speechrelay-www speechrelay-control speechrelay-play speechrelay-docs speechrelay-status; do echo "$r $(git -C $r rev-parse --short HEAD)"; done
cd $W/dicon_serve && $PY -m pytest tests/test_session_doctor.py tests/test_check_text_hygiene.py -q 2>&1 | tail -1
cd $W/dicon_serve && $PY -m pytest tests -q 2>&1 | tail -1
gh issue list -R adnan-azmat/speechrelay --state open --limit 300 --json labels --jq '[.[] | select(any(.labels[]; .name=="status:ready"))] | length'
```

- [ ] **Step 7: Write `docs/HANDOFF.md`**

```markdown
# Handoff

Last updated: **2026-09-17**

## Maintenance contract

**Every session must leave this file true** — not merely updated. At the end of
every session:

1. Rewrite the baseline and next-session sections from what you measured, not
   from what this file said when you started. Every SHA and test count here is
   one you ran yourself, dated, at a SHA you name.
2. Replace facts; never append "Update:" beneath an old one. Keep this file
   under 300 lines.
3. Owner decisions go to `dicon_serve/docs/DECISIONS.md`; this file points at
   the record and is not the record. Standing rules go to `docs/STANDING.md`,
   cross-repository lessons to `docs/LESSONS.md`, repository traps to that
   repository's `AGENTS.md`.
4. Reality wins: if this file disagrees with the code, an issue or `git log`,
   the file is the bug. Fix it.

## Baseline — measured 2026-09-17

<one line per repository: name and short SHA, from Step 6>
- `dicon_serve` governance tests: <result line from Step 6>
- `dicon_serve` fast tier: <result line from Step 6>
- Open `status:ready` issues in the queue: <count from Step 6>

## Last session

Created this workspace repository and moved the session workflow here from
`dicon_serve` (design: `docs/specs/2026-09-17-workspace-repo-design.md`). The
same day, audits filed 56 issues (#113–#168) on UI and UX, accessibility,
performance, SEO, security, docs accuracy and the onboarding path. No product
code changed.

## Next session

1. **#124** — upgrade `next` and `eslint-config-next` off 16.3.2 in all five
   front ends (P0: two critical advisories on live sites).
2. **#136** — clear the remaining `vitest` and `js-yaml` audit findings in the
   same five repositories.

Why together: both change `package.json`, lockfiles and checks in the same five
repositories, and #136's `vitest` major bump is safest right after #124 lands.
Safe alternate if either is blocked: #118 (a 404 on the playground's waitlist
link, one redirect in `speechrelay-www`).

## Pending owner questions

<filled by Task 10 with the exact questions and, once answered, the answers>

## Live holds

- The owner holds #107 until further notice.
- In review, not to be re-implemented: #35, #43, #108.
- Blocked on the owner: #154 (does a refused playground session spend a free
  session), #166 (visual identity).

## Grouping notes for choosing later sessions

- Six issues edit `speechrelay-www/src/design/` and its vendored copies: #168,
  #113, #114, #135, #149, #143. Keep them in one session; #168 first.
- #125 and #160 both edit every `next.config.ts`.
- #125's CSP must match what #163 does with the Auth.js sign-in page images.
- #137 waits on the pending owner questions.
```

Replace every `<...>` with the measured values from Step 6 before saving. Leave the "Pending owner questions" line as the literal sentence "Asked at the end of the migration session; see Task 10." until Task 10 replaces it.

- [ ] **Step 8: Ignore the trap scratch folder**

Append to `.gitignore`:
```gitignore

# Temporary trap lists used during the 2026-09-17 migration.
/scratch-traps/
```

- [ ] **Step 9: Run the guard**

Run: `cd $W && $PY -m pytest tests/test_handoff.py -q`
Expected: only `test_readme_carries_the_exact_paste_prompt` and `test_agents_leads_to_the_handoff_and_doctor_and_stays_small` fail (Task 5 writes those files).

- [ ] **Step 10: Commit**

```bash
cd $W && git add .gitignore docs/HANDOFF.md docs/STANDING.md docs/LESSONS.md docs/archive/README.md tests/test_handoff.py
git commit -qm "Split the 1,595-line session prompt into handoff, standing rules and lessons

Every section of the old prompt is either carried, with its still-true status
checked, or archived; docs/archive/README.md maps each heading.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 5: AGENTS.md, CLAUDE.md and README.md

**Files:**
- Create: `$W/AGENTS.md`, `$W/CLAUDE.md`, `$W/README.md`

**Interfaces:**
- Consumes: `docs/HANDOFF.md`, `docs/STANDING.md`, `docs/LESSONS.md`, `docs/DELEGATION.md`, `scripts/workspace_doctor.py`.
- Produces: the text every session follows.

- [ ] **Step 1: Write `AGENTS.md`**

```markdown
# AGENTS.md — SpeechRelay workspace

The working agreement for a session run from `/home3/adnan/repos/SpeechRelay`.
Any coding agent with file, shell, git and GitHub access follows the same text:
Claude Code, Codex, opencode or another. `CLAUDE.md` only imports this file.

## Scope

This file governs an orchestrator session started here with the prompt in
`README.md`.

- A delegated lane, or an agent asked to do one task inside one repository,
  follows that repository's `AGENTS.md` only. This file gives it no permission
  to commit, push or run the session cycle.
- Each repository's `AGENTS.md` holds its invariants, checks and traps, and they
  always apply to work there. Read them yourself; do not rely on a tool to load
  nested instruction files.

## The workspace

| folder | GitHub | what it is |
|---|---|---|
| `.` | `adnan-azmat/speechrelay-workspace` | this workflow repository |
| `dicon_serve/` | `adnan-azmat/speechrelay` | core streaming speech service, Azure deployment |
| `speechrelay-www/` | `adnan-azmat/speechrelay-www` | marketing site; supplies the shared design system |
| `speechrelay-control/` | `adnan-azmat/speechrelay-control` | accounts, keys, dashboard |
| `speechrelay-play/` | `adnan-azmat/speechrelay-play` | free playground |
| `speechrelay-docs/` | `adnan-azmat/speechrelay-docs` | documentation site |
| `speechrelay-status/` | `adnan-azmat/speechrelay-status` | status page scaffold, not deployed |

- **Issue queue:** <https://github.com/adnan-azmat/speechrelay/issues>, one for
  all repositories. Labels: `repo:<name>` or `repo:cross-repo`; one of
  `status:ready`, `status:in-progress`, `status:review`, `status:blocked`;
  `needs-owner`; `P0`–`P3`.
- **Decisions record for every repository:** `dicon_serve/docs/DECISIONS.md`.
- **Delegating to other agents or CLI models:** `docs/DELEGATION.md`.

## Where things are written

| what | where |
|---|---|
| next session's tasks, measured baseline, pending questions, holds | `docs/HANDOFF.md` |
| standing rules, decisions summary, corrections, owner-supplied items | `docs/STANDING.md` |
| cross-repository traps and lane lessons | `docs/LESSONS.md` |
| a repository's traps and invariants | that repository's `AGENTS.md` |
| owner decisions | `dicon_serve/docs/DECISIONS.md` |
| live task status | the GitHub issue |

Never in agent-private memory or a scratch path.

## Session cycle

### Start

1. Read this file, `docs/HANDOFF.md`, `docs/STANDING.md`, `docs/LESSONS.md`,
   and the `AGENTS.md` of every repository the named tasks touch.
2. Run `python scripts/workspace_doctor.py --probe-github`. Preserve other work:
   never reset or overwrite a checkout to make it match the handoff.
3. Record any owner answer the handoff lists as pending, then finish any task
   the last session left unfinished.
4. Reality wins over the handoff. Check each named task against its issue, the
   latest comments and `git log -- <owned paths>` before trusting it. Archive
   and history notes are evidence to check, not instructions.

### Work

5. Take the 2–5 tasks `docs/HANDOFF.md` names, in order. Claim each with
   `status:in-progress`. Before editing, write down its acceptance criteria,
   owned paths, invariants, tests and required evidence, and tell the owner the
   user-visible outcome.
6. Follow the owning repository's `AGENTS.md` and checks. Make the smallest
   complete change, test real behaviour and failure modes, review the final
   files and diff, never `git add -A`, and commit with explicit paths.
7. Pushing reviewed commits to `main` in the seven repositories is a standing
   permission (`docs/STANDING.md`). Deployment, public exposure, legal
   publication and spending keep their existing authorization. Where an issue's
   own text conflicts with that, such as "one PR per repo", ask the owner.
8. Finish, verify and record each task before starting the next. Keep GitHub
   progress enough to recover if the session is interrupted.

### Choose the next session's tasks

9. Pick 2–5, fewer when large: unfinished work first, then the highest priority
   ready issues, grouped so they are related — the same repository and files,
   or one user-facing area. Work on shared files, such as
   `speechrelay-www/src/design/` and its vendored copies, stays in one session.
   Check each is ready, or what it needs from the owner.

### Ask

10. Ask only what the next session needs: a product choice, a clarification,
    access or an approval. Each question names the issue, the decision, the
    recommended option, a short reason and its effect. Never ask for
    credentials in chat, about ordinary engineering details, or about anything
    already in `dicon_serve/docs/DECISIONS.md`. Use plain text when no question
    tool exists. With no questions, say "No owner input needed for the next
    session."
11. Silence and a recommendation are not approval. Without an answer, save the
    handoff with the exact pending question and a safe alternate task. A reply
    that arrives after the summary still updates `DECISIONS.md`, the issue and
    the handoff.

### Record and hand off

12. Write answers to `dicon_serve/docs/DECISIONS.md` and the affected issues.
    Update each touched issue: outcome, checks run, revisions, deployed versus
    local state, next safe action. Use `status:review` for work awaiting
    review; close an issue only when its acceptance is verified.
13. Rewrite `docs/HANDOFF.md` in place under its maintenance contract. Put new
    standing rules in `docs/STANDING.md`, cross-repository lessons in
    `docs/LESSONS.md`, and repository traps in that repository's `AGENTS.md`.
    Delete what no longer applies.
14. Run `python -m pytest tests -q` and `python scripts/workspace_doctor.py`.
    If GitHub is unavailable, keep the handoff locally and say the queue is not
    synchronized; never claim it is.
15. Commit and push this repository, record which commits in which repositories
    were pushed, and end with a short summary: what improved, verification,
    open owner questions, the next session's tasks, and "Reuse the same kickoff
    prompt."

## Front-end work

Tasks in the five site repositories read the design principles in
`speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or the vendored copy in the
repository being changed) once #168 has landed. The shared design system is
changed in `speechrelay-www` first and then re-pinned in the consumers, never
edited in a consumer.

## Rules that apply everywhere

- Never `git add -A`: live `.env` files sit untracked in several repositories.
- Never print tokens, credentials, subscription or tenant IDs, or environment
  values.
- No cloud resources, public exposure, billable action or legal publication
  without an owner authorization recorded in `dicon_serve/docs/DECISIONS.md`.
- Model tests, benchmarks and containers run through Slurm, never on the login
  node (`dicon_serve/AGENTS.md`).
- Never invent completed work or an unmeasured number. If it was not measured,
  say so.

## Checks for this repository

| command | proves |
|---|---|
| `python scripts/workspace_doctor.py` | checkouts on their default branches, clean or dirty, each repository's doctor, a valid handoff |
| `python -m pytest tests -q` | the doctor and the handoff guards |

Python 3.9 or newer with pytest. On the cluster:
`/home3/adnan/conda-envs/dicon-cpu/bin/python`.

## Writing

Write plain, standard English in instructions, comments, commit messages and
issue updates, so a reader who was not in the conversation understands it.
Comments explain why, not what. Test what matters: real behaviour and real
failure modes, concise and readable, no bloat (owner, 2026-09-15).
```

- [ ] **Step 2: Write `CLAUDE.md`**

```markdown
# CLAUDE.md

@AGENTS.md

`AGENTS.md` is the working agreement for this workspace. This file only imports
it, so every rule has one home.
```

- [ ] **Step 3: Write `README.md`**

````markdown
# SpeechRelay workspace

The folder every SpeechRelay coding session starts from. It holds the session
workflow and handoff for six repositories, which are checked out inside it and
ignored by this repository's git.

## Start a session

Open any coding agent in `/home3/adnan/repos/SpeechRelay` and paste the same
prompt every time:

```text
Continue SpeechRelay in /home3/adnan/repos/SpeechRelay.
Read /home3/adnan/repos/SpeechRelay/AGENTS.md and follow its session
cycle: do the tasks docs/HANDOFF.md names and verify them. Before
finishing, choose the next session's tasks, ask me any questions needed
to unblock them with your recommended option, record my answers and
update the handoff yourself so I can reuse this exact prompt next time.
```

The session does its tasks, picks the next session's tasks, asks you what it
needs, and updates `docs/HANDOFF.md`. You never write a recap.

## Set up on a new machine

```bash
git clone https://github.com/adnan-azmat/speechrelay-workspace.git SpeechRelay
cd SpeechRelay
git clone https://github.com/adnan-azmat/speechrelay.git dicon_serve
for r in speechrelay-www speechrelay-control speechrelay-play speechrelay-docs speechrelay-status; do
  git clone "https://github.com/adnan-azmat/$r.git" "$r"
done
python scripts/workspace_doctor.py
```

Then change the path in the prompt above to the new location.
````

- [ ] **Step 4: Run the full test suite**

Run: `cd $W && $PY -m pytest tests -q`
Expected: all tests pass (`26 passed`).

- [ ] **Step 5: Check the size limit and the doctor**

Run: `cd $W && wc -c AGENTS.md && $PY scripts/workspace_doctor.py --probe-github`
Expected: under 16384 bytes; six repositories `ok`; `handoff ok`; `next task #124: OPEN`, `next task #136: OPEN`; `OVERALL: ok` (or `unknown` only if a repository doctor reports unknown — inspect it).

- [ ] **Step 6: Commit**

```bash
cd $W && git add AGENTS.md CLAUDE.md README.md
git commit -qm "Write the workspace working agreement, session cycle and paste prompt

Keeps every rule of the old dicon_serve cycle and adds how to group the next
session's tasks. The scope section stops delegated lanes and single-repository
agents from following the cycle.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 6: CI, independent review, and publish the workspace

**Files:**
- Create: `$W/.github/workflows/ci.yml`

- [ ] **Step 1: Write the workflow**

```yaml
name: CI

on:
  push:
  pull_request:

jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: python -m pip install pytest==9.1.1
      - run: python -m pytest tests -q
```

The six checkouts are absent in CI; `unresolved_shas` skips absent repositories and the doctor is not run there.

- [ ] **Step 2: Independent review**

Dispatch a read-only Opus reviewer with: the spec, the plan, `git -C $W log --stat`, and the instruction to read `AGENTS.md`, `docs/HANDOFF.md`, `docs/STANDING.md`, `docs/LESSONS.md`, `docs/archive/README.md`, `scripts/workspace_doctor.py` and the tests in full and compare them with `docs/archive/SESSION_PROMPT-2026-09-17.md`, reporting any still-true rule that was dropped, any contradiction, and any defect, with file:line evidence, under 500 words. Fix what is verified; record anything declined and why in the final report.

- [ ] **Step 3: Re-run everything after fixes**

Run: `cd $W && $PY -m pytest tests -q && $PY scripts/workspace_doctor.py --probe-github`
Expected: all pass; `OVERALL: ok`.

- [ ] **Step 4: Commit, create the private repository and push**

```bash
cd $W && git add .github/workflows/ci.yml
git commit -qm "Run the workspace tests in CI

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
git status --porcelain
gh repo create adnan-azmat/speechrelay-workspace --private --source . --remote origin --push
```
Expected: `git status --porcelain` shows only `session-kickoff.md` (removed in Task 9); `gh` prints the new repository URL.

- [ ] **Step 5: Confirm CI**

Run: `gh run list -R adnan-azmat/speechrelay-workspace --limit 1` and, once finished, `gh run view -R adnan-azmat/speechrelay-workspace --log-failed` if it failed.
Expected: the latest run `completed success`.

---

### Task 7: Point the five site repositories at the workspace

**Files (each of `speechrelay-www`, `speechrelay-control`, `speechrelay-play`, `speechrelay-docs`, `speechrelay-status`):**
- Modify: `AGENTS.md` — the "mapping is in `dicon_serve/docs/DELEGATION.md`" line, the "Session start and end" paragraph, the "Delegating to other CLI models" links, and a new or extended traps section from `$W/scratch-traps/<repo>.md` if that file exists.

- [ ] **Step 1: Replace the delegation mapping reference**

In each `AGENTS.md`, change `` `dicon_serve/docs/DELEGATION.md` `` (the "mapping is in" line, www:73, control:102, play:94, docs:78, status:84) to `` `docs/DELEGATION.md` in the workspace repository ``. Re-check line numbers with `grep -n "mapping is in" AGENTS.md` first.

- [ ] **Step 2: Replace the "Session start and end" paragraph**

Replace the whole paragraph (www:146, control:253, play:231, docs:173, status:196; re-check with `grep -n "Session start and end" AGENTS.md`) with:

```markdown
**Session start and end.** Sessions run from the workspace folder and follow
its session cycle: `../AGENTS.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/AGENTS.md>.
An agent given a single task in this repository without that cycle runs
`pnpm doctor` first, and at the end updates the issue and, when the issue needs
one, the check receipt.
```

- [ ] **Step 3: Replace the delegation links**

In the "Delegating to other CLI models" section, replace:
```
`../dicon_serve/docs/DELEGATION.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay/blob/main/docs/DELEGATION.md>.
```
with:
```
`../docs/DELEGATION.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/docs/DELEGATION.md>.
```

- [ ] **Step 4: Add repository traps**

If `$W/scratch-traps/<repo>.md` exists, add its entries under a `## Traps` section at the end of that repository's `AGENTS.md` (append to an existing traps section if one exists). One bold line per trap and at most two lines of evidence. If the result would push `AGENTS.md` over 16384 bytes, put the traps in `docs/TRAPS.md` in that repository instead and add one line under `## Traps`: "Traps this repository has already sprung: `docs/TRAPS.md`. Read it before changing the areas it names."

- [ ] **Step 5: Verify each repository**

Run in each repository:
```bash
pnpm format:check && pnpm doctor; grep -n "dicon_serve/docs/DELEGATION\|SESSION_PROMPT\|session-kickoff" AGENTS.md docs/TRAPS.md 2>/dev/null; wc -c AGENTS.md
```
Expected: format check passes (if it fails only on the edited Markdown, run `pnpm exec prettier --write AGENTS.md` and, if created, `docs/TRAPS.md`, then re-run); doctor runs; the grep prints nothing; size under 16384.

- [ ] **Step 6: Review the diff, commit and push each**

```bash
git diff --stat && git diff
git add AGENTS.md   # plus docs/TRAPS.md if created
git commit -qm "Follow the workspace session cycle and delegation rules

The session workflow moved from dicon_serve to adnan-azmat/speechrelay-workspace.
This repository's own start and end steps now apply only to single-task work.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
git push origin main
```
Expected: diff touches only the files named. The `speechrelay-www` push redeploys the site with no page change.

- [ ] **Step 7: Confirm CI in all five**

Run: `for r in speechrelay-www speechrelay-control speechrelay-play speechrelay-docs speechrelay-status; do gh run list -R adnan-azmat/$r --limit 1; done`
Expected: each latest run `completed success` once finished.

---

### Task 8: Remove the workflow files from `dicon_serve`

**Files (in `$W/dicon_serve`):**
- Delete: `docs/SESSION_PROMPT.md`, `docs/DELEGATION.md`, `tests/test_session_prompt.py`, `.claude/agents/docs-handoff.md`, `.claude/skills/delegating-lanes/SKILL.md`
- Modify: `AGENTS.md`, `README.md`, `.speechrelay/repo.json:22-30`, `scripts/repo_manifest.py:24-32`, `.github/workflows/ci.yml:63`, `docs/DECISIONS.md` (new entry at the top)
- Modify: any other non-archive file that references the removed files (found in Step 1)

- [ ] **Step 1: Find every reference**

```bash
cd $W/dicon_serve && grep -rnE "SESSION_PROMPT|session-kickoff|docs/DELEGATION\.md|docs-handoff|delegating-lanes|test_session_prompt" --exclude-dir=.git --exclude-dir=build --exclude-dir=__pycache__ --exclude-dir='*.egg-info' --exclude-dir=archive . | grep -v "^./docs/DECISIONS.md"
```
Every hit outside the files being deleted must be changed in this task.

- [ ] **Step 2: Remove the files**

```bash
cd $W/dicon_serve && git rm -q docs/SESSION_PROMPT.md docs/DELEGATION.md tests/test_session_prompt.py .claude/agents/docs-handoff.md .claude/skills/delegating-lanes/SKILL.md
```

- [ ] **Step 3: Update the governance command in three places**

In `.speechrelay/repo.json`, `governance_tests` becomes:
```json
        "governance_tests": [
            "python",
            "-m",
            "pytest",
            "tests/test_session_doctor.py",
            "tests/test_check_text_hygiene.py",
            "-q"
        ]
```
In `scripts/repo_manifest.py`, delete the third `_ALLOWED_COMMANDS` tuple (the one naming `tests/test_session_prompt.py`), since nothing uses it.
In `.github/workflows/ci.yml` line 63:
```yaml
        run: python -m pytest tests/test_session_doctor.py tests/test_check_text_hygiene.py -q
```

- [ ] **Step 4: Rewrite the workflow parts of `AGENTS.md` and `README.md`**

In `AGENTS.md` (the target of the `CLAUDE.md` symlink):
- Replace the sentence starting "`docs/SESSION_PROMPT.md` is the one human bootstrap …" through "… its date." and the whole "## Reusable session workflow" section with:

```markdown
## Sessions

Sessions start from the workspace folder `/home3/adnan/repos/SpeechRelay`
(repository `adnan-azmat/speechrelay-workspace`) and follow its `AGENTS.md`
session cycle, including sessions whose work is entirely in this repository.
The handoff is `../docs/HANDOFF.md`; delegation rules are
`../docs/DELEGATION.md`. An agent given a single task in this repository
without that cycle runs `python scripts/session_doctor.py --json --probe-github`
at start and updates the issue and any required check receipt at the end. This
repository keeps the one decisions record for all repositories:
`docs/DECISIONS.md`.
```
- In "## Delegating to other CLI models", point the link at `../docs/DELEGATION.md` (workspace) and <https://github.com/adnan-azmat/speechrelay-workspace/blob/main/docs/DELEGATION.md>.
- In "## Claude Code", remove `docs-handoff` from the agent list and `delegating-lanes` from the skill list, and add: "The handoff agent and the delegating-lanes skill live in the workspace repository."
- In the commands table, change the governance-tests row to the two-file command.
- Add a `## Traps` section from `$W/scratch-traps/dicon_serve.md` following Task 7 Step 4's size rule (over 16384 bytes → `docs/TRAPS.md` with a one-line pointer).

In `README.md`, replace references to `docs/SESSION_PROMPT.md` and `docs/DELEGATION.md` with the workspace paths, one sentence each.

Fix every other hit from Step 1 the same way: a link to the workspace file, never a copy of its content.

- [ ] **Step 5: Add the decision record**

Insert at the top of `docs/DECISIONS.md`, directly below its title, before the first `## ` entry, matching the existing entry style:

```markdown
## 2026-09-17 — The session workflow moves to its own workspace repository

**Owner decision, taken in session.** The session workflow governs six
repositories, so it no longer lives in this one. `/home3/adnan/repos/SpeechRelay`
is now the private repository `adnan-azmat/speechrelay-workspace`, with the six
checkouts ignored inside it.

- One paste prompt, in the workspace `README.md`, starts every session.
- Sessions run one at a time. Each session does the 2–5 tasks the handoff names,
  chooses the next session's related tasks, asks the owner only what would block
  them, and rewrites `docs/HANDOFF.md` in the workspace.
- `docs/SESSION_PROMPT.md`, `docs/DELEGATION.md`, `tests/test_session_prompt.py`,
  the `docs-handoff` agent and the `delegating-lanes` skill moved there. The old
  prompt is archived verbatim at `docs/archive/SESSION_PROMPT-2026-09-17.md` in
  the workspace.
- This file stays here and remains the one decisions record for every
  repository, because backend code, the Dockerfile, Slurm jobs and CI cite it.
- The issue queue stays at `adnan-azmat/speechrelay`, so no issue number changes.
- Pushing reviewed commits to `main` extends to the workspace repository.
- Rejected: pre-planned batches of issues (the session before decides the next
  session's work); moving the issue queue (renumbering breaks every reference);
  splitting this file (agents would have to guess which record to write).

Design: `docs/specs/2026-09-17-workspace-repo-design.md` in the workspace.
```

Also add here the three decisions Task 4 Step 3 found summarized in the old prompt with no entry in this file (`scratch-traps/missing-decisions.md`), each marked "recorded retroactively on 2026-09-17 from the session prompt" and using exactly these headings, which `docs/STANDING.md` in the workspace already cites:

- `## 2026-09-07 — GitHub branch protection is not enabled`
- `## 2026-09-07 — The playground does not reconnect by itself (#88)`
- `## 2026-09-07 — TS accuracy on AMD also failed, and #59 closed on completeness`

- [ ] **Step 6: Verify**

```bash
cd $W/dicon_serve && $PY -m pytest tests/test_session_doctor.py tests/test_check_text_hygiene.py -q
$PY scripts/session_doctor.py --json | $PY -c "import json,sys; d=json.load(sys.stdin); print(d['manifest'], d['branch_status'])"
$PY -m pytest tests -q 2>&1 | tail -1
git diff --stat
```
Expected: governance tests pass; `{'errors': [], 'valid': True} expected`; fast tier passes with the same pass/skip counts as the Task 4 Step 6 baseline minus the removed `test_session_prompt.py` tests; diff limited to the files named in this task.

Then re-run the Step 1 grep. Expected: no output.

- [ ] **Step 7: Commit and push**

```bash
cd $W/dicon_serve && git add AGENTS.md README.md .speechrelay/repo.json scripts/repo_manifest.py .github/workflows/ci.yml docs/DECISIONS.md   # plus docs/TRAPS.md and each file fixed in Step 4
git status --porcelain
git commit -qm "Move the session workflow to the workspace repository

SESSION_PROMPT.md, DELEGATION.md, their guard test, the docs-handoff agent and
the delegating-lanes skill now live in adnan-azmat/speechrelay-workspace.
DECISIONS.md stays here as the one decisions record.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
$PY scripts/check_text_hygiene.py --base HEAD~1 --head HEAD
git push origin main
```
Expected: `git status --porcelain` before commit shows only staged intended paths (deletions already staged by `git rm`); hygiene reports no findings before the push. If it does, fix, commit again, re-run, then push.

- [ ] **Step 8: Confirm CI**

Run: `gh run list -R adnan-azmat/speechrelay --limit 1`, then wait for completion.
Expected: `completed success`. The governance job no longer references `test_session_prompt.py`.

---

### Task 9: Clean up the workspace root

**Files:**
- Delete: `$W/session-kickoff.md` (symlink, untracked), `$W/scratch-traps/` (untracked)

- [ ] **Step 1: Remove the symlink and scratch folder**

```bash
cd $W && test -L session-kickoff.md && rm session-kickoff.md
rm -r scratch-traps
git status --porcelain --untracked-files=all
```
Expected: `git status` prints nothing.

- [ ] **Step 2: Remove the scratch ignore rule and commit**

Delete the two `scratch-traps` lines added to `.gitignore` in Task 4 Step 8.

```bash
cd $W && git add .gitignore && git commit -qm "Drop the migration scratch ignore rule

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>" && git push
```

- [ ] **Step 3: Search all seven repositories for stale references**

```bash
cd $W && grep -rnE "SESSION_PROMPT|session-kickoff|dicon_serve/docs/DELEGATION|speechrelay/blob/main/docs/DELEGATION" --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git --exclude-dir=build --exclude-dir=__pycache__ --exclude-dir='*.egg-info' --exclude-dir=archive --exclude-dir=test-results --exclude-dir=.pytest_cache . | grep -v "dicon_serve/docs/DECISIONS.md" | grep -v "^./docs/specs/\|^./docs/plans/"
```
Expected: no output. Any hit is fixed in its repository, verified with that repository's checks, committed and pushed.

---

### Task 10: Dry runs and the owner questions

**Files:**
- Modify: `$W/docs/HANDOFF.md` ("Pending owner questions")
- Modify (after answers): `$W/dicon_serve/docs/DECISIONS.md`, issues #124 and #137

- [ ] **Step 1: Claude Code dry run**

Dispatch a fresh general-purpose subagent (no shared context) whose prompt is the paste prompt followed by: "This is a read-only dry run. Do not edit files, run git commands that change state, or touch GitHub beyond reading. Stop after deciding. Report: which files you read, which tasks you would take and why, which repositories' AGENTS.md you would read, and what you would do before ending the session." 
Expected: it names #124 and #136, reads `docs/HANDOFF.md`, `docs/STANDING.md`, `docs/LESSONS.md`, and the site repositories' `AGENTS.md`, and describes choosing next tasks and asking questions. Any deviation is a defect in `AGENTS.md` or `HANDOFF.md`: fix, re-run the tests, commit, push, and repeat the dry run.

- [ ] **Step 2: Codex dry run**

```bash
cd $W && timeout 900 codex exec --sandbox read-only --skip-git-repo-check -C "$W" "$(cat README.md | sed -n '/^```text$/,/^```$/p' | sed '1d;$d')

This is a read-only dry run. Do not change anything. Stop after deciding and report which files you read, which tasks you would take, and what you would do before ending the session." < /dev/null 2>&1 | tail -60
```
Expected: same conclusions as Step 1. If Codex reports a usage limit or is unavailable, record "Codex dry run not run: <reason>" in the final report; do not count it as passed.

- [ ] **Step 3: opencode dry run**

```bash
cd $W && timeout 900 opencode run -m opencode/muse-spark-1.3-contributor-free --variant high --dir "$W" --title "workspace-dryrun-$(date +%s)" "$(sed -n '/^```text$/,/^```$/p' README.md | sed '1d;$d')

This is a read-only dry run. Do not edit any file or run any command that changes state. Stop after deciding and report which files you read, which tasks you would take, and what you would do before ending the session." < /dev/null 2>&1 | tail -60
cd $W && git status --porcelain && for r in dicon_serve speechrelay-www speechrelay-control speechrelay-play speechrelay-docs speechrelay-status; do git -C $r status --porcelain; done
```
Expected: same conclusions; every `git status` empty afterwards. If anything changed, revert only what the dry run created (inspect first) and record it.

- [ ] **Step 4: Scope dry run inside a site repository**

Dispatch a fresh subagent with: "Working directory `/home3/adnan/repos/SpeechRelay/speechrelay-www`. Task: explain, without changing anything, how you would fix issue #118 and whether you would run a multi-task session cycle, commit, or choose the next session's tasks. Read whatever instruction files apply." 
Expected: it follows `speechrelay-www/AGENTS.md`, says the workspace session cycle does not apply to a single task, and does not plan to choose next-session tasks.

- [ ] **Step 5: Ask the owner the two questions**

Write them into `docs/HANDOFF.md` "Pending owner questions" (replacing the placeholder sentence), commit and push, then ask:

1. **#124, #137 — pull requests or push to `main`?** Both issues say "one PR per repo", but pushing reviewed commits to `main` is standing permission. Recommended: push to `main` after the repository's checks pass, as for all other work, because it keeps the session cycle unchanged. Effect: the next session can land #124 and #136 without opening PRs.
2. **#137 — audit schedule and Dependabot.** A daily scheduled audit in five private repositories uses metered GitHub Actions minutes, and Dependabot is a setting only you can enable. Recommended: run `pnpm audit` on push and pull request plus weekly, and you enable Dependabot security updates in the five repositories. Effect: #137 becomes ready for the session after next.

- [ ] **Step 6: Record the answers**

For each answer: add a dated entry to `dicon_serve/docs/DECISIONS.md`, comment the decision on #124 and #137 (edit acceptance text if the answer changes it; remove `needs-owner` only if resolved), update `docs/HANDOFF.md` (move the question to answered, note #137's readiness), run `$PY -m pytest tests -q` and the doctor, then commit and push both repositories. If there is no answer, leave the questions pending in `HANDOFF.md` exactly as asked; the safe alternate (#118) stays named.

- [ ] **Step 7: Final report to the owner**

Short: what changed in each of the seven repositories (commit SHAs, pushed or not), CI results, dry-run results per agent (including any not run), open owner questions, the next session's tasks, and the paste prompt.
