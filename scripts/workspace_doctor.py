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
# Owner, 2026-09-25: at least 3 tasks (big work), 4 (medium) or 5 (small).
# Size is a judgement the doctor cannot make, so it enforces the floor and cap.
MIN_TASKS, MAX_TASKS = 3, 5


def _git(repo: Path, *args: str) -> tuple[int, str]:
    try:
        result = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True)
    except OSError:
        return 127, ""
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
        if not MIN_TASKS <= count <= MAX_TASKS:
            problems.append(
                f"next session lists {count} tasks; expected {MIN_TASKS}-{MAX_TASKS}"
            )
    lines = len(text.splitlines())
    if lines >= HANDOFF_LINE_LIMIT:
        problems.append(f"{lines} lines; keep it under {HANDOFF_LINE_LIMIT}")
    return problems


def unresolved_shas(text: str, root: Path) -> list[str]:
    """Check backticked SHAs on lines that name a checkout.

    A SHA on a line naming no repository is not checked, because there is no
    way to tell which history it belongs to.
    """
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


def _slug(repo: Path) -> str | None:
    """`owner/name` from the checkout's origin, or None."""
    code, url = _git(repo, "remote", "get-url", "origin")
    if code != 0 or not url:
        return None
    parts = url.removesuffix(".git").replace(":", "/").split("/")
    return "/".join(parts[-2:]) if len(parts) >= 2 else None


def _ci_conclusion(repo: Path, branch: str) -> str:
    """The newest completed workflow run's conclusion on `branch`.

    A red default branch is invisible to every local check: on 2026-09-18 the
    core repository's CI had been failing since the previous session's docs
    commit, while every checkout was clean and every receipt was green. The
    checkout cannot answer this, so the probe asks GitHub.
    """
    slug = _slug(repo)
    if slug is None or not branch:
        return "unknown"
    command = [
        "gh", "run", "list", "-R", slug, "--branch", branch, "--status", "completed",
        "--limit", "1", "--json", "conclusion", "--jq", ".[0].conclusion",
    ]  # fmt: skip
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return "unknown"
    if result.returncode != 0:
        return "unknown"
    return result.stdout.strip() or "unknown"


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
        if probe_github and info["status"] != "fail":
            info["ci"] = _ci_conclusion(root / name, info.get("default_branch", ""))
            if info["ci"] == "failure":
                info["status"] = "fail"
                info["problems"].append(f"CI is failing on {info['default_branch']}")
            elif info["ci"] != "success":
                info["status"] = "unknown"
                info["notes"].append(f"latest CI conclusion: {info['ci']}")
        repos.append(info)
    handoff: dict = {"problems": [], "tasks": {}}
    path = root / "docs" / "HANDOFF.md"
    if not path.is_file():
        handoff["problems"].append("docs/HANDOFF.md missing")
    else:
        text = path.read_text(encoding="utf-8")
        handoff["problems"] += handoff_problems(text)
        for record in ("HANDOFF.md", "STANDING.md", "LESSONS.md"):
            record_path = root / "docs" / record
            if record_path.is_file():
                shas = unresolved_shas(record_path.read_text(encoding="utf-8"), root)
                handoff["problems"] += [f"unresolved SHA in {record}: {p}" for p in shas]
        for item in next_session_items(next_session_section(text) or ""):
            found = re.search(r"#(\d+)", item)
            if found:
                number = found.group(1)
                handoff["tasks"][f"#{number}"] = _issue_state(number) if probe_github else "unknown"
        closed = [issue for issue, state in handoff["tasks"].items() if state == "CLOSED"]
        if closed:
            handoff["problems"].append("next-session tasks already closed: " + ", ".join(closed))
    doctor_states = [r["doctor"]["overall"] for r in repos if "doctor" in r]
    if any(r["status"] == "fail" for r in repos) or handoff["problems"] or "fail" in doctor_states:
        overall = "fail"
    elif (
        any(r["status"] == "unknown" for r in repos)
        or not repo_doctors
        or any(state != "ok" for state in doctor_states)
        or "unknown" in handoff["tasks"].values()
    ):
        # Something went unchecked: a stale receipt, a skipped doctor, or an
        # issue state GitHub did not return. That is never reported as ok.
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
        if "ci" in repo:
            line += f" ci={repo['ci']}"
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
    parser.add_argument(
        "--probe-github",
        action="store_true",
        help="check the next-session issues are open and CI is green on each default branch",
    )
    parser.add_argument(
        "--no-repo-doctors", action="store_true", help="skip each repository's own doctor"
    )
    parser.add_argument("--root", type=Path, default=ROOT, help=argparse.SUPPRESS)
    args = parser.parse_args(argv)
    report = build_report(args.root, args.fetch, not args.no_repo_doctors, args.probe_github)
    print(json.dumps(report, indent=2, sort_keys=True) if args.json else render(report))
    return 1 if report["overall"] == "fail" else 0


if __name__ == "__main__":
    sys.exit(main())
