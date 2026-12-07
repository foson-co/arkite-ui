#!/usr/bin/env python3
"""hover-signals round-05: targeted mutations for S10 (rev 6, D20 <body>).

Each mutation edits one file in the working tree, runs the listed suites and
restores the file byte-for-byte in a finally block. Browser-level mutations of
the packed package: r05-mutate-browser.sh.

  python3 r05-mutate.py [id ...]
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

COND = 'if (element !== documentElement && element !== body) {'


def sub(a, b):
    def f(s):
        assert a in s, a
        return s.replace(a, b, 1)
    return f


M = [
    ('N1', 'drop the <body> exclusion (= rev 5)', APPLY,
     sub(COND, 'if (element !== documentElement) {'), ALL),
    ('N2', 'judge with the global document, not ownerDocument (iframe)', APPLY,
     sub('const { documentElement, body } = element.ownerDocument', 'const { documentElement, body } = document'), ALL),
    ('N3', 'invert the <html> check', APPLY,
     sub(COND, 'if (element === documentElement && element !== body) {'), ALL),
    ('N4', 'invert the <body> check', APPLY,
     sub(COND, 'if (element !== documentElement && element === body) {'), ALL),
    ('D4', 'DESIGN.md drops the portal sentence', 'DESIGN.md',
     sub(', and portals mounted on `<body>` (Modal, Popover, Toast) are outside `el`\'s subtree, so they keep the page\'s primary and hover', ''), ['mine']),
    ('D5', 'MIGRATION.md item 7 back to "<html> 以外的元素"', 'MIGRATION.md',
     sub('套在 `<body>` 內的元素時，連同子樹的主色一起換', '套在 `<html>` 以外的元素時，連同子樹的主色一起換'), ['mine']),
    ('D6', 'ThemeSystem.mdx drops "and on <body> itself"', 'src/stories/docs/ThemeSystem.mdx',
     sub('On `<html>`\nand on `<body>` itself it writes', 'On `<html>`\nit writes'), ['mine']),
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
            print(f'{mid} {"CAUGHT" if caught else "NOT CAUGHT"} — {desc}', flush=True)
            for r in res:
                print('   ', r, flush=True)
        finally:
            open(path, 'wb').write(orig)
    d = subprocess.run(['git', 'diff', '--stat', '--', 'src', 'DESIGN.md', 'MIGRATION.md'], cwd=REPO,
                       capture_output=True, text=True).stdout
    print('git diff after restore:', d.strip() or '(empty)')


if __name__ == '__main__':
    main()
