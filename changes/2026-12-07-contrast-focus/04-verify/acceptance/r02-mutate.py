#!/usr/bin/env python3
"""contrast-focus round-02: targeted mutations of the rev 4 fix (S8, e5519cc).

Same mechanics as r01-mutate.py: edit one product file, run the verifier specs
that should catch it, record whether at least one test failed, restore with
`git checkout`. Writes results/mutations-r02.txt.
    python3 changes/2026-12-07-contrast-focus/04-verify/acceptance/r02-mutate.py
"""
import os
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[3]
RUN = str(HERE / "r01-run.sh")
V = "src/__verify_r01__/"

PAIR = ("  const light = withLink(lightBase, needsLink ? lightLink : undefined)\n"
        "  const dark = withLink(darkBase, needsLink ? darkLink : undefined)\n")
AC45 = ("style", V + "r02-ac45.style.test.tsx", "AC-45|D16")
FIX1 = ("unit", V + "r01-fix1-link-leak.test.ts", "FIX-1")

MUTATIONS = [
    ("R1 createTheme back to rev 1-3: link only in the mode that needs it", "src/theme/create-theme.ts",
     PAIR,
     "  const light = withLink(lightBase, lightLink !== lightBase.primary ? lightLink : undefined)\n"
     "  const dark = withLink(darkBase, darkLink !== darkBase.primary ? darkLink : undefined)\n",
     [AC45, FIX1, ("unit", V + "r01-theme.test.ts", "AC-32|AC-33")]),
    ("R2 ocean dark loses its paired link", "src/theme/presets.ts",
     "    ring: '210 100% 60%',\n    link: '210 100% 60%',\n", "    ring: '210 100% 60%',\n",
     [AC45, FIX1, ("unit", V + "r01-theme.test.ts", "AC-29|AC-33")]),
    ("R2b violet light loses its paired link", "src/theme/presets.ts",
     "    ring: '250 100% 65%',\n    link: '250 100% 65%',\n", "    ring: '250 100% 65%',\n",
     [AC45, ("unit", V + "r01-theme.test.ts", "AC-29|AC-26")]),
    ("R3 violet.css :root loses --link", "src/styles/themes/violet.css",
     "  --ring: 250 100% 65%;\n  --link: 250 100% 65%;\n", "  --ring: 250 100% 65%;\n",
     [("unit", V + "r01-theme.test.ts", "AC-26|AC-36")]),
    ("R4 linkFor direction reversed (light lighter, dark darker)", "src/theme/create-theme.ts",
     "  const lightLink = linkFor(lightBase, 'darker')\n  const darkLink = linkFor(darkBase, 'lighter')\n",
     "  const lightLink = linkFor(lightBase, 'lighter')\n  const darkLink = linkFor(darkBase, 'darker')\n",
     [AC45, ("unit", V + "r01-theme.test.ts", "AC-32")]),
    ("R5 the passing mode writes the other mode's link instead of its primary", "src/theme/create-theme.ts",
     PAIR,
     "  const light = withLink(lightBase, needsLink ? lightLink : undefined)\n"
     "  const dark = withLink(darkBase, needsLink ? (darkLink !== darkBase.primary ? darkLink : lightLink) : undefined)\n",
     [AC45, FIX1, ("unit", V + "r01-theme.test.ts", "AC-32")]),
    ("R6 themeToCSS drops --link from the .dark block", "src/theme/apply-theme.ts",
     "  const darkVars = Object.entries(theme.dark)\n",
     "  const darkVars = Object.entries(theme.dark)\n    .filter(([key]) => key !== 'link')\n",
     [AC45, FIX1]),
]


def sh(args, **kw):
    env = {**os.environ, "VITE_R01_TAG": "mut"}
    return subprocess.run(args, cwd=REPO, capture_output=True, text=True, env=env, **kw)


def apply(path, old, new):
    p = REPO / path
    s = p.read_text()
    if old not in s:
        raise SystemExit(f"pattern not found in {path}: {old!r}")
    p.write_text(s.replace(old, new, 1))


def main():
    only = sys.argv[1:]
    lines = []
    for name, path, old, new, runs in MUTATIONS:
        if only and not any(name.startswith(o) for o in only):
            continue
        apply(path, old, new)
        try:
            caught = []
            for mode, spec, pattern in runs:
                r = sh([RUN, mode, spec, "-t", pattern], timeout=1500)
                out = r.stdout + r.stderr
                summary = [l.strip() for l in out.splitlines() if l.strip().startswith("Tests ")]
                failed = r.returncode != 0
                caught.append(f"{mode}:{spec.split('/')[-1]} -t '{pattern}' → {'FAILED (caught)' if failed else 'passed (missed)'} {summary[-1] if summary else ''}")
            verdict = "CAUGHT" if any("caught" in c for c in caught) else "MISSED"
            lines.append(f"{verdict}  {name}\n    " + "\n    ".join(caught))
            print(lines[-1], flush=True)
        finally:
            sh(["git", "checkout", "--", path])
    diff = sh(["git", "diff", "--stat", "--", "src"]).stdout.strip()
    lines.append(f"git diff -- src after restore: {diff or '(empty)'}")
    (HERE / "results" / ("mutations-r02.txt" if not only else "mutations-r02-partial.txt")).write_text("\n".join(lines) + "\n")
    print(lines[-1])


main()
