#!/usr/bin/env python3
"""Directed mutations for legacy-preset-radius round-01.

Each mutation edits one product file in place, runs the implementer's lock tests
and the verifier's acceptance scripts, records pass/fail, then restores the file
with `git checkout`. Run from the repo root:  python3 mutate.py <repo>
"""
import json, subprocess, sys
from pathlib import Path

REPO = Path(sys.argv[1]).resolve()
ACC = REPO / "changes/2026-12-07-legacy-preset-radius/04-verify/acceptance"
PRESET = "src/tailwind-preset.ts"
STYLES = "src/styles/index.css"
MD = "max(calc(var(--radius) - 2px), min(var(--radius), 2px))"
SM = "max(calc(var(--radius) - 4px), min(var(--radius), 2px))"

MUTATIONS = [
    ("M1 preset lg -> var(--radius-lg)", PRESET, "lg: 'var(--radius)'", "lg: 'var(--radius-lg)'"),
    ("M2 preset md -> calc(var(--radius) - 2px) (floor dropped)", PRESET, f"md: '{MD}'", "md: 'calc(var(--radius) - 2px)'"),
    ("M3 preset sm -> max(calc(var(--radius) - 4px), 0px)", PRESET, f"sm: '{SM}'", "sm: 'max(calc(var(--radius) - 4px), 0px)'"),
    ("M4 preset md -> var(--radius-md)", PRESET, f"md: '{MD}'", "md: 'var(--radius-md)'"),
    ("M5 preset colors.primary changed (AC-03)", PRESET, "DEFAULT: 'hsl(var(--primary))'", "DEFAULT: 'hsl(var(--primary) / 0.9)'"),
    ("M6 styles @theme --radius-md floor changed (AC-01)", STYLES, f"--radius-md: {MD};", "--radius-md: max(calc(var(--radius) - 2px), min(var(--radius), 1px));"),
]

CMDS = {
    "impl-lock": ["pnpm", "vitest", "run", "--project", "unit", "src/tailwind-preset.compile.test.ts", "src/tailwind-preset.test.ts"],
    "v-compile": ["node", str(ACC / "ac01-07-compile.mjs"), str(REPO)],
    "v-preset": ["node", str(ACC / "ac03-preset-config.mjs"), str(REPO)],
    "v-browser": ["node", str(ACC / "browser-nested.mjs"), str(REPO)],
}


def run(cmd):
    p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    out = p.stdout + p.stderr
    fails = [l.strip() for l in out.splitlines() if l.strip().startswith(("FAIL", "×", "✗")) or " FAIL " in l]
    return p.returncode, fails[:6]


results = []
for name, path, old, new in MUTATIONS:
    f = REPO / path
    src = f.read_text()
    assert src.count(old) >= 1, (name, old)
    f.write_text(src.replace(old, new, 1))
    try:
        row = {"mutation": name}
        for k, cmd in CMDS.items():
            code, fails = run(cmd)
            row[k] = {"red": code != 0, "fails": fails}
        results.append(row)
        print(name, {k: ("RED" if v["red"] else "green") for k, v in row.items() if k != "mutation"}, flush=True)
    finally:
        subprocess.run(["git", "checkout", "--", path], cwd=REPO, check=True)

diff = subprocess.run(["git", "diff", "--stat", "--", "src"], cwd=REPO, capture_output=True, text=True).stdout
print("git diff -- src after restore:", repr(diff))
(ACC / "results/mutations.json").write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")
