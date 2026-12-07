#!/usr/bin/env python3
"""hover-signals round-03: targeted mutations for S8 (rev 4, AC-38).

Each mutation edits one file in the working tree, runs the listed suites and
restores the file byte-for-byte in a finally block.

  python3 r03-mutate.py [id ...]
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '../../../..'))
CSS = 'src/styles/index.css'
STYLE_TEST = 'src/theme/primary-hover.style.test.tsx'

IMPL_STYLE = ['pnpm', 'exec', 'vitest', 'run', '--project', 'style-browser', STYLE_TEST]
IMPL_UNIT = ['pnpm', 'exec', 'vitest', 'run', '--project', 'unit', 'src/theme/primary-hover-stylesheet.test.ts']
MINE = [os.path.join(HERE, 'r01-run.sh')]
SUITES = {'impl-style': IMPL_STYLE, 'impl-unit': IMPL_UNIT, 'mine': MINE}

INIT = '--primary-hover-mix: initial; '
FB = 'hsl(var(--primary-hover-mix, 0 0% 0%));'
Q_DARKEN = '88%, var(--color-primary-hover-mix))) or'

M = [
    ('T1', 'style test recipe without `initial` (fallback only)', STYLE_TEST,
     lambda s: s.replace("'" + INIT + '--color-primary:', "'--color-primary:", 1), ['impl-style']),
    ('T2', 'style test recipe without the fallback (initial kept)', STYLE_TEST,
     lambda s: s.replace("--color-primary-hover-mix: " + FB + "'", "--color-primary-hover-mix: hsl(var(--primary-hover-mix));'", 1),
     ['impl-style']),
    ('R2', '[O-7] both @container queries read the raw token (round-02 R2)', CSS,
     lambda s: s.replace(Q_DARKEN, '88%, hsl(var(--primary-hover-mix, 0 0% 0%)))) or'),
     ['impl-unit', 'impl-style']),
    ('D1', 'DESIGN.md recipe without `initial`', 'DESIGN.md',
     lambda s: s.replace('`' + INIT + '--color-primary: hsl', '`--color-primary: hsl', 1), ['mine']),
    ('D2', 'MIGRATION.md CSS block without the fallback', 'MIGRATION.md',
     lambda s: s.replace('    --color-primary-hover-mix: ' + FB, '    --color-primary-hover-mix: hsl(var(--primary-hover-mix));', 1),
     ['mine']),
    ('D3', 'ThemeSystem.mdx CSS block without the `initial` line', 'src/stories/docs/ThemeSystem.mdx',
     lambda s: s.replace('  --primary-hover-mix: initial;\n', '', 1), ['mine']),
    ('D4', 'llms-full.txt recipe back to rev 3', 'llms-full.txt',
     lambda s: s.replace('`' + INIT, '`', 1).replace('--color-primary-hover-mix: ' + FB + '`', '--color-primary-hover-mix: hsl(var(--primary-hover-mix));`', 1),
     ['mine']),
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
        src = orig.decode()
        mutated = tf(src)
        if mutated == src:
            print(mid, 'TARGET NOT FOUND')
            continue
        caught = []
        try:
            open(path, 'w').write(mutated)
            for s in suites:
                rc, summ = run(SUITES[s])
                caught.append(rc != 0)
                print(f'{mid} {s}: rc={rc} {summ}')
        finally:
            open(path, 'wb').write(orig)
        assert open(path, 'rb').read() == orig
        print(f'{mid} {desc}: {"CAUGHT" if any(caught) else "NOT CAUGHT"}')
    d = subprocess.run(['git', 'diff', '--stat', '--', 'src', 'DESIGN.md', 'MIGRATION.md', 'llms-full.txt'],
                       cwd=REPO, capture_output=True, text=True).stdout
    print('git diff (src, docs):', d.strip() or '(empty)')


main()
