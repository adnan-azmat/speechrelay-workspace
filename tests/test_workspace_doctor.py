import os

import workspace_doctor as doctor
from conftest import git

VALID_HANDOFF = """# Handoff

Last updated: **2026-09-17**

Every session must leave this file true. Decisions: dicon_serve/docs/DECISIONS.md.

## Next session

1. #124 first task
2. #136 second task
3. #137 third task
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


def _stub_doctor(repo, overall):
    (repo / "scripts").mkdir()
    (repo / "scripts" / "session_doctor.py").write_text(
        f"import json\nprint(json.dumps({{'overall': {overall!r}}}))\n"
    )


def test_a_failing_repository_doctor_fails_the_workspace(tmp_path, make_repo):
    root = _workspace(tmp_path, make_repo)
    _stub_doctor(root / "speechrelay-docs", "fail")
    report = doctor.build_report(root, fetch=False, repo_doctors=True, probe_github=False)
    assert report["overall"] == "fail"


def test_unchecked_parts_make_the_workspace_unknown_not_ok(tmp_path, make_repo):
    root = _workspace(tmp_path, make_repo)
    report = doctor.build_report(root, fetch=False, repo_doctors=True, probe_github=False)
    assert report["overall"] == "unknown"


def test_missing_git_is_reported_not_raised(tmp_path, make_repo, monkeypatch):
    repo = make_repo(tmp_path / "speechrelay-www")
    monkeypatch.setenv("PATH", "")
    assert doctor.inspect_repo(repo)["status"] == "fail"


# 2026-09-18: the core repository's CI had been red since the previous
# session's commit while every checkout was clean and every receipt green.
def _fake_gh(tmp_path, conclusion: str, monkeypatch, exit_code: int = 0):
    binary = tmp_path / "bin"
    binary.mkdir(exist_ok=True)
    (binary / "gh").write_text(f"#!/bin/sh\necho {conclusion}\nexit {exit_code}\n")
    (binary / "gh").chmod(0o755)
    monkeypatch.setenv("PATH", f"{binary}:{os.environ['PATH']}")


def test_a_red_default_branch_fails_the_workspace(tmp_path, make_repo, monkeypatch):
    repo = make_repo(tmp_path / "speechrelay-www")
    git(repo, "remote", "add", "origin", "https://github.com/adnan-azmat/speechrelay-www.git")
    _fake_gh(tmp_path, "failure", monkeypatch)
    assert doctor._ci_conclusion(repo, "main") == "failure"
    report = doctor.build_report(
        tmp_path, fetch=False, repo_doctors=False, probe_github=True
    )
    www = next(r for r in report["repos"] if r["name"] == "speechrelay-www")
    assert www["status"] == "fail"
    assert "CI is failing on main" in www["problems"]


def test_an_unavailable_ci_answer_is_unknown_not_ok(tmp_path, make_repo, monkeypatch):
    repo = make_repo(tmp_path / "speechrelay-www")
    git(repo, "remote", "add", "origin", "git@github.com:adnan-azmat/speechrelay-www.git")
    _fake_gh(tmp_path, "", monkeypatch, exit_code=1)
    assert doctor._ci_conclusion(repo, "main") == "unknown"


def test_a_checkout_without_a_remote_is_not_judged(tmp_path, make_repo):
    assert doctor._slug(make_repo(tmp_path / "speechrelay-www")) is None
