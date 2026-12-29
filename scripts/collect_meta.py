#!/usr/bin/env python3
"""Collect live facts about the portfolio repositories into data/meta.json.

Reads the repository list from data/projects/index.json and each project's
"repo" field, then asks GitHub (through the `gh` CLI, which must be signed in)
for commit counts, recent commits and CI status, and counts tests and lines
of code in a local clone of each repository.

Usage:
    python3 scripts/collect_meta.py --clones /home/claude          # clones already exist
    python3 scripts/collect_meta.py --clones /tmp/clones --fetch   # clone or update them first

The page reads data/meta.json; nothing else in the site needs to change when
the repositories move. Project texts (data/projects/*.json) are edited by hand.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

CODE_EXT = re.compile(r"\.(py|go|ts|tsx|sql)$")
SKIP = re.compile(r"(lock|fixtures|corpus)")
TEST_PATTERNS = {
    ".py": re.compile(r"^\s*(async\s+)?def test_", re.M),
    ".go": re.compile(r"^func (Test|Fuzz|Bench)", re.M),
    ".ts": re.compile(r"^\s*(it|test)\(", re.M),
    ".tsx": re.compile(r"^\s*(it|test)\(", re.M),
}


def gh(path: str) -> object:
    out = subprocess.run(["gh", "api", path], check=True, capture_output=True, text=True)
    return json.loads(out.stdout)


def gh_count_commits(repo: str, branch: str) -> int:
    out = subprocess.run(
        ["gh", "api", "-i", f"repos/{repo}/commits?sha={branch}&per_page=1"],
        check=True, capture_output=True, text=True,
    ).stdout
    m = re.search(r'page=(\d+)>; rel="last"', out)
    return int(m.group(1)) if m else 1


def git(clone: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(clone), *args], check=True, capture_output=True, text=True).stdout


def ensure_clone(repo: str, clone: Path, branch: str) -> None:
    if (clone / ".git").exists():
        git(clone, "fetch", "--depth", "1", "origin", branch)
        git(clone, "checkout", "-q", "-B", branch, "FETCH_HEAD")
    else:
        subprocess.run(
            ["git", "clone", "--depth", "1", "--branch", branch, f"https://github.com/{repo}", str(clone)],
            check=True,
        )


def count_code(clone: Path) -> tuple[int, int]:
    files = [f for f in git(clone, "ls-files").splitlines() if CODE_EXT.search(f) and not SKIP.search(f)]
    lines = tests = 0
    for f in files:
        try:
            text = (clone / f).read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        lines += text.count("\n")
        pat = TEST_PATTERNS.get(Path(f).suffix)
        if pat:
            tests += len(pat.findall(text))
    return lines, tests


def ci_status(repo: str, branch: str) -> dict[str, str] | None:
    # Ask for the CI workflow itself: Dependabot runs can push it off the repository's run list.
    runs = gh(f"repos/{repo}/actions/workflows/ci.yml/runs?branch={branch}&per_page=20")["workflow_runs"]  # type: ignore[index]
    for run in runs:
        if run["status"] == "completed":
            return {"conclusion": run["conclusion"], "date": run["updated_at"]}
    return None


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--clones", type=Path, required=True, help="folder holding one clone per repo")
    ap.add_argument("--fetch", action="store_true", help="clone or update the repos before counting")
    args = ap.parse_args()

    slugs = json.loads((DATA / "projects" / "index.json").read_text())
    repos = {}
    total_lines = total_tests = 0
    for slug in slugs:
        project = json.loads((DATA / "projects" / f"{slug}.json").read_text())
        repo = project["repo"]
        info = gh(f"repos/{repo}")
        branch = info["default_branch"]  # type: ignore[index]
        clone = args.clones / repo.split("/")[1]
        if args.fetch:
            ensure_clone(repo, clone, branch)
        commits = gh(f"repos/{repo}/commits?sha={branch}&per_page=20")
        lines, tests = count_code(clone) if clone.exists() else (0, 0)
        total_lines += lines
        total_tests += tests
        repos[slug] = {
            "repo": repo,
            "branch": branch,
            "private": info["private"],  # type: ignore[index]
            "pushedAt": info["pushed_at"],  # type: ignore[index]
            "createdAt": info["created_at"],  # type: ignore[index]
            "commits": gh_count_commits(repo, branch),
            "head": commits[0]["sha"][:7],  # type: ignore[index]
            "recent": [
                {
                    "message": c["commit"]["message"].splitlines()[0][:140],
                    "date": c["commit"]["committer"]["date"],
                }
                for c in commits  # type: ignore[union-attr]
                if not c["commit"]["message"].startswith(("Merge ", "build(deps", "Bump "))
            ][:3],
            "ci": ci_status(repo, branch),
            "lines": lines,
            "tests": tests,
        }
        print(f"{slug}: {repos[slug]['commits']} commits, {lines} lines, {tests} tests")

    meta = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "totals": {"projects": len(slugs), "lines": total_lines, "tests": total_tests},
        "repos": repos,
    }
    (DATA / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
    print("wrote", DATA / "meta.json")


if __name__ == "__main__":
    main()
