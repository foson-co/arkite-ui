#!/usr/bin/env python3
"""contrast-focus round-01: targeted mutations of the product code.

Each mutation edits one product file, runs the verifier specs that should
catch it (Chromium / jsdom), records whether at least one test failed, and
restores the file with `git checkout`. Writes results/mutations.txt.
    python3 changes/2026-12-07-contrast-focus/04-verify/acceptance/r01-mutate.py
"""
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[3]
RUN = str(HERE / "r01-run.sh")
V = "src/__verify_r01__/"

MUTATIONS = [
    ("M1 ensureContrast() returns its input", "src/theme/contrast.ts",
     "  if (passes(hsl)) return hsl\n", "  return hsl\n",
     [("unit", V + "r01-theme.test.ts", "AC-11|AC-12|AC-32|ensureContrast")]),
    ("M2 Breadcrumb item link loses focusRing", "src/components/breadcrumb/Breadcrumb.tsx",
     "'text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors',\n            focusRing\n",
     "'text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors'\n",
     [("style", V + "r01-appendix-a.style.test.tsx", "row 1 "), ("unit", V + "r01-theme.test.ts", "AC-10")]),
    ("M3 DropdownMenu frame keyed to focus-visible instead of data-[highlighted]", "src/utils/focus.ts",
     "'outline-ring data-[highlighted]:outline-ring data-[highlighted]:outline-2 data-[highlighted]:outline-offset-0'",
     "'outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-0'",
     [("style", V + "r01-menus.style.test.tsx", "AC-18")]),
    ("M4 default light input back to 0.24 (presets + index.css)", "src/theme/presets.ts",
     "    input: '35 10% 53%',", "    input: '35 10% 80%',",
     [("unit", V + "r01-theme.test.ts", "AC-23|AC-26"), ("style", V + "r01-components.style.test.tsx", "AC-25")],
     ("src/styles/index.css", "  --input: 35 10% 53%;", "  --input: 35 10% 80%;")),
    ("M5 ocean light link removed", "src/theme/presets.ts",
     "    link: '210 100% 43%',\n", "",
     [("unit", V + "r01-theme.test.ts", "AC-27|AC-29"), ("style", V + "r01-components.style.test.tsx", "AC-28")]),
    ("M5b --color-link removed from @theme", "src/styles/index.css",
     "  --color-link: hsl(var(--link, var(--primary)));\n", "",
     [("style", V + "r01-components.style.test.tsx", "AC-28|AC-34"), ("unit", V + "r01-theme.test.ts", "AC-34")]),
    ("M6 createTheme ring = primary (light)", "src/theme/create-theme.ts",
     "ring: ringFor(primaryHsl, violetTheme.light, 'darker'),", "ring: primaryHsl,",
     [("unit", V + "r01-theme.test.ts", "AC-11|AC-13"), ("style", V + "r01-components.style.test.tsx", "AC-14")]),
    ("M7 applyTheme no longer removes a stale --link", "src/theme/apply-theme.ts",
     "const OPTIONAL_TOKENS = ['primary-hover-mix', 'link'] as const", "const OPTIONAL_TOKENS = ['primary-hover-mix'] as const",
     [("unit", V + "r01-theme.test.ts", "AC-33")]),
    ("M8 Toast close stays 70% on keyboard focus", "src/components/toast/Toast.tsx",
     "'shrink-0 rounded-md p-1 opacity-70 hover:opacity-100 focus-visible:opacity-100',", "'shrink-0 rounded-md p-1 opacity-70 hover:opacity-100',",
     [("style", V + "r01-components.style.test.tsx", "AC-09")]),
    ("M9 ImageUpload scrim ignores keyboard focus", "src/components/file-upload/ImageUpload.tsx",
     "'has-[:focus-visible]:opacity-100 has-[:focus-visible]:transition-none'", "''",
     [("style", V + "r01-components.style.test.tsx", "AC-08|AC-07")]),
    ("M10 inset geometry offset -2 → 0", "src/utils/focus.ts",
     "focus-visible:outline-2 focus-visible:-outline-offset-2'", "focus-visible:outline-2 focus-visible:outline-offset-0'",
     [("style", V + "r01-appendix-a.style.test.tsx", "row (6|12|41|43) ")]),
    ("M11 Tree selected-row expand button uses ring", "src/components/tree/Tree.tsx",
     "isSelected ? focusRingOnAccent : focusRing", "focusRing",
     [("style", V + "r01-components.style.test.tsx", "Tree expand")]),
    ("M12 Combobox active option frame removed", "src/components/combobox/Combobox.tsx",
     "                        isHighlighted && activeItemRing\n", "",
     [("style", V + "r01-menus.style.test.tsx", "AC-19")]),
    ("M13 createTheme never emits link", "src/theme/create-theme.ts",
     # round-02: withLink() was refactored in e5519cc (linkFor/needsLink); same mutation, new site
     "  const needsLink = lightLink !== lightBase.primary || darkLink !== darkBase.primary\n",
     "  const needsLink = false\n",
     [("unit", V + "r01-theme.test.ts", "AC-32")]),
    ("M14 ImageUpload multi-remove halo removed", "src/components/file-upload/ImageUpload.tsx",
     "'focus-visible:shadow-[0_0_0_4px_rgb(0_0_0/0.5)]'", "''",
     [("style", V + "r01-components.style.test.tsx", "multi-image")]),
    ("M15 Toast action loses focusRing", "src/components/toast/Toast.tsx",
     "className={cn('mt-2 text-sm font-medium underline hover:no-underline', focusRing)}",
     "className={cn('mt-2 text-sm font-medium underline hover:no-underline')}",
     [("style", V + "r01-walk.style.test.tsx", "AC-04"), ("unit", V + "r01-theme.test.ts", "AC-10")]),
]


def sh(args, **kw):
    import os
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
    for m in MUTATIONS:
        name, path, old, new, runs = m[:5]
        extra = m[5] if len(m) > 5 else None
        if only and not any(name.startswith(o) for o in only):
            continue
        apply(path, old, new)
        if extra:
            apply(*extra)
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
            if extra:
                sh(["git", "checkout", "--", extra[0]])
    diff = sh(["git", "diff", "--stat", "--", "src"]).stdout.strip()
    lines.append(f"git diff -- src after restore: {diff or '(empty)'}")
    (HERE / "results" / ("mutations.txt" if not only else "mutations-partial.txt")).write_text("\n".join(lines) + "\n")
    print(lines[-1])


main()
