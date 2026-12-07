#!/usr/bin/env python3
"""hover-signals round-02: targeted mutations for the rev 3 fixes (S6, S7).

Source mutations are applied to the working tree, the listed suites run, and
the file is restored byte-for-byte in a finally block. Browser mutations of
the shipped stylesheet go to a throwaway app built from the packed tarball
(mut-browser.mjs, one work dir per mutation), never to src; the AC-35 sweep
(r02-ac35-sweep.mjs) also runs on that app.

  python3 r02-mutate.py <cand.tgz> <work root> [id ...]
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '../../../..'))
CSS = 'src/styles/index.css'
STORY = 'src/stories/primitives/HoverSignals.stories.tsx'

IMPL_UNIT = ['pnpm', 'exec', 'vitest', 'run', '--project', 'unit', 'src/theme/primary-hover-stylesheet.test.ts']
IMPL_STYLE = ['pnpm', 'exec', 'vitest', 'run', '--project', 'style-browser', 'src/theme/primary-hover.style.test.tsx']
IMPL_STORY = ['pnpm', 'exec', 'vitest', 'run', '--project', 'style-browser',
              'src/stories/primitives/HoverSignals.style.test.tsx']
MINE = [os.path.join(HERE, 'r01-run.sh')]

R1_REDECL = '        var(--color-primary-hover-mix)\n'
Q_DARKEN = '88%, var(--color-primary-hover-mix))) or'
ROOT_DECL = '  --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));\n'
THEME_ANCHOR = '  --color-destructive-hover: color-mix(in oklab, var(--color-destructive) 88%, black);\n'
ROOT_SEL = ':root {\n  --arkite-ink: 24 10% 13%;\n'
THEME_HOVER = '    var(--color-primary) 88%,\n    var(--color-primary-hover-mix)\n  );'


def move_to_theme(src):
    assert ROOT_DECL in src and THEME_ANCHOR in src
    return src.replace(ROOT_DECL, '', 1).replace(THEME_ANCHOR, THEME_ANCHOR + ROOT_DECL, 1)


# id, description, file, transform(src)->src, suites, browser: (find, replace, sweep?) | None
M = [
    ('R1', '[impl 1] rule 1 re-declaration reads raw hsl(var(--primary-hover-mix, 0 0% 0%)) (rev 2)', CSS,
     lambda s: s.replace(R1_REDECL, '        hsl(var(--primary-hover-mix, 0 0% 0%))\n', 1),
     ['impl-unit', 'impl-style', 'mine'], (R1_REDECL, '        hsl(var(--primary-hover-mix, 0 0% 0%))\n', True)),
    ('R2', '[impl 2] both queries\' darkening form reads the raw token', CSS,
     lambda s: s.replace(Q_DARKEN, '88%, hsl(var(--primary-hover-mix, 0 0% 0%)))) or'),
     ['impl-unit', 'impl-style', 'mine'], (Q_DARKEN, '88%, hsl(var(--primary-hover-mix, 0 0% 0%)))) or', True)),
    ('R3', '[impl 3] delete the :root --color-primary-hover-mix', CSS,
     lambda s: s.replace(ROOT_DECL, '', 1),
     ['impl-unit', 'mine'], (ROOT_DECL, '', False)),
    ('R4', '[impl 4] move the declaration into @theme', CSS, move_to_theme,
     ['impl-unit', 'impl-style', 'mine'], None),
    ('R5', '[own] resolve again on .dark (:root, .dark)', CSS,
     lambda s: s.replace(ROOT_SEL, ':root,\n.dark {\n  --arkite-ink: 24 10% 13%;\n', 1),
     ['impl-unit', 'impl-style', 'mine'], (ROOT_SEL, ':root,\n.dark {\n  --arkite-ink: 24 10% 13%;\n', True)),
    ('R6', '[own] resolve on every element (:root, body *)', CSS,
     lambda s: s.replace(ROOT_SEL, ':root,\nbody * {\n  --arkite-ink: 24 10% 13%;\n', 1),
     ['impl-unit', 'impl-style', 'mine'], (ROOT_SEL, ':root,\nbody * {\n  --arkite-ink: 24 10% 13%;\n', True)),
    ('R7', '[own] fallback direction white (0 0% 100%)', CSS,
     lambda s: s.replace(ROOT_DECL, ROOT_DECL.replace('0 0% 0%', '0 0% 100%'), 1),
     ['impl-unit', 'mine'], (ROOT_DECL, ROOT_DECL.replace('0 0% 0%', '0 0% 100%'), False)),
    ('R8', '[own] @theme hover ignores the mix (black)', CSS,
     lambda s: s.replace(THEME_HOVER, '    var(--color-primary) 88%,\n    black\n  );', 1),
     ['impl-unit', 'mine'], (THEME_HOVER, '    var(--color-primary) 88%,\n    black\n  );', False)),
    ('S7', '[impl S7] story: theme === null only toggles .dark (pre-fix)', STORY,
     lambda s: s.replace(
         "    const tokens = theme ?? defaultTheme\n    root.classList.toggle('dark', mode === 'dark')\n"
         "    if (mode === 'dark') applyDarkTheme(tokens)\n    else applyTheme(tokens)\n",
         "    const tokens = theme\n    root.classList.toggle('dark', mode === 'dark')\n"
         "    if (tokens) {\n      if (mode === 'dark') applyDarkTheme(tokens)\n      else applyTheme(tokens)\n    }\n"
         "    void defaultTheme\n", 1),
     ['impl-story'], None),
]

SUITES = {'impl-unit': IMPL_UNIT, 'impl-style': IMPL_STYLE, 'impl-story': IMPL_STORY, 'mine': MINE}


def run(cmd):
    p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    out = p.stdout + p.stderr
    summary = [l.strip() for l in out.splitlines() if l.strip().startswith(('Tests ', 'Test Files'))]
    return p.returncode, ' | '.join(summary)


def main():
    tgz, work = sys.argv[1], sys.argv[2]
    pick = set(sys.argv[3:])
    for mid, desc, f, tf, suites, browser in M:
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
        if browser:
            find, repl, sweep = browser
            wd = os.path.join(work, 'mut-' + mid)
            p = subprocess.run(['node', os.path.join(HERE, 'mut-browser.mjs'), '--work', wd, '--cand', tgz,
                                '--file', 'src/styles/index.css', '--find', find, '--replace', repl],
                               capture_output=True, text=True)
            lines = [l for l in p.stdout.splitlines() if l.strip()]
            print(f'{mid} browser hover20: rc={p.returncode} ' + ' / '.join(lines[:2] + lines[-1:]))
            fails = {}
            for l in lines:
                if l.strip().startswith('FAIL'):
                    ac = l.split()[1]
                    fails[ac] = fails.get(ac, 0) + 1
            if fails:
                print(f'{mid} browser failing scenarios by AC: {fails}')
            caught.append(p.returncode != 0)
            if sweep:
                q = subprocess.run(['node', os.path.join(HERE, 'r02-ac35-sweep.mjs'), '--work', wd, '--tag', 'mut'],
                                   capture_output=True, text=True)
                print(f'{mid} AC-35 sweep: rc={q.returncode} ' + q.stdout.splitlines()[0][:260])
                caught.append(q.returncode != 0)
        print(f'{mid} {desc}: {"CAUGHT" if any(caught) else "NOT CAUGHT"}')
    d = subprocess.run(['git', 'diff', '--stat', '--', 'src'], cwd=REPO, capture_output=True, text=True).stdout
    print('git diff -- src:', d.strip() or '(empty)')


main()
