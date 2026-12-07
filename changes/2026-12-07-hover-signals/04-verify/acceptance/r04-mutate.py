#!/usr/bin/env python3
"""hover-signals round-04: targeted mutations for S9 (rev 5, D20).

Each mutation edits one file in the working tree, runs the listed suites and
restores the file byte-for-byte in a finally block. Browser-level mutations of
the packed package run through mut-browser.mjs (see round-04 record).

  python3 r04-mutate.py [id ...]
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '../../../..'))
APPLY = 'src/theme/apply-theme.ts'

IMPL_UNIT = ['pnpm', 'exec', 'vitest', 'run', '--project', 'unit', 'src/theme/apply-theme.test.ts']
IMPL_STYLE = ['pnpm', 'exec', 'vitest', 'run', '--project', 'style-browser',
              'src/theme/primary-hover.style.test.tsx']
MINE = [os.path.join(HERE, 'r01-run.sh')]
SUITES = {'impl-unit': IMPL_UNIT, 'impl-style': IMPL_STYLE, 'mine': MINE}
ALL = ['impl-unit', 'impl-style', 'mine']


def sub(a, b):
    def f(s):
        assert a in s, a
        return s.replace(a, b, 1)
    return f


M = [
    ('M1', 'drop the element branch (no literals on el)', APPLY,
     sub('    applySubtreePrimary(element, tokens)\n', ''), ALL),
    ('M2', 'invert the <html> check', APPLY,
     sub('element !== element.ownerDocument.documentElement', 'element === element.ownerDocument.documentElement'), ALL),
    ('M3', 'direction ignores the key (always black)', APPLY,
     sub("`hsl(${tokens['primary-hover-mix'] ?? '0 0% 0%'})`", "'hsl(0 0% 0%)'"), ALL),
    ('M4a', 'only two values: drop --color-primary-hover-mix', APPLY,
     sub("  style.setProperty('--color-primary-hover-mix', `hsl(${tokens['primary-hover-mix'] ?? '0 0% 0%'})`)\n", ''), ALL),
    ('M4b', 'only two values: drop --color-primary-foreground', APPLY,
     sub("  style.setProperty('--color-primary-foreground', `hsl(${tokens['primary-foreground']})`)\n", ''), ALL),
    ('M5', 'hsl(var(--primary)) instead of literals', APPLY,
     lambda s: sub("`hsl(${tokens.primary})`", "'hsl(var(--primary))'")(
         sub("`hsl(${tokens['primary-foreground']})`", "'hsl(var(--primary-foreground))'")(
             sub("`hsl(${tokens['primary-hover-mix'] ?? '0 0% 0%'})`", "'hsl(var(--primary-hover-mix, 0 0% 0%))'")(s))), ALL),
    ('M6', 'compare with the global document, not ownerDocument (iframe)', APPLY,
     sub('element !== element.ownerDocument.documentElement', 'element !== document.documentElement'), ALL),
    ('D1', 'MIGRATION.md plain-CSS block: wrong violet primary', 'MIGRATION.md',
     sub('    --color-primary: hsl(250 100% 65%);', '    --color-primary: hsl(250 100% 60%);'), ['mine']),
    ('D2', 'ThemeSystem.mdx block: rev 4 `initial` line back', 'src/stories/docs/ThemeSystem.mdx',
     sub('.tenant {\n', '.tenant {\n  --primary-hover-mix: initial;\n'), ['mine']),
    ('D3', 'DESIGN.md drops "No CSS of your own is needed."', 'DESIGN.md',
     sub(' No CSS of your own is needed.', ''), ['mine']),
]


def run(cmd):
    p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    out = p.stdout + p.stderr
    summary = [l.strip() for l in out.splitlines() if l.strip().startswith(('Tests ', 'Test Files'))]
    return p.returncode, ' | '.join(summary)


def main():
    pick = set(sys.argv[1:])
    for mid, desc, f, tf, suites in M:
        if pick and mid not in pick:
            continue
        path = os.path.join(REPO, f)
        orig = open(path, 'rb').read()
        try:
            open(path, 'w').write(tf(orig.decode()))
            res = []
            caught = False
            for s in suites:
                code, summ = run(SUITES[s])
                res.append(f'{s}: exit {code} [{summ}]')
                caught = caught or code != 0
            print(f'{mid} {"CAUGHT" if caught else "NOT CAUGHT"} — {desc}')
            for r in res:
                print('   ', r)
        finally:
            open(path, 'wb').write(orig)
    d = subprocess.run(['git', 'diff', '--stat', '--', 'src', 'DESIGN.md', 'MIGRATION.md'], cwd=REPO,
                       capture_output=True, text=True).stdout
    print('git diff after restore:', d.strip() or '(empty)')


if __name__ == '__main__':
    main()
