#!/usr/bin/env python3
"""Round-04 verifier (independent of the builder's r05-mutate.py): targeted
mutations of the revision-5 mechanism, and of the new resident tests.

CSS mutations edit src/styles/index.css; test mutations edit the test file
itself (to check the tests are load-bearing). Each run executes the
style-browser files in src/theme/ plus the unit stylesheet test, records the
failing test names, and restores with `git checkout --`.

    python3 r04-mutate.py <repo> <out.json> [ID ...]
"""
import json
import re
import subprocess
import sys

repo, out = sys.argv[1], sys.argv[2]
only = set(sys.argv[3:])
CSS = 'src/styles/index.css'
STYLE_T = 'src/theme/primary-hover.style.test.tsx'
UNIT_T = 'src/theme/primary-hover-stylesheet.test.ts'
COND2 = 'style(--arkite-primary-probe: hsl(var(--primary)))'
PROBE_DECL = '  body {\n    --arkite-primary-probe: var(--color-primary);\n  }\n'
LIGHTEN = '--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white);'
MUTS = [
    # --- mechanism
    ('N1', 'condition two compares the probe with var(--color-primary) (tautology)', CSS,
     COND2, 'style(--arkite-primary-probe: var(--color-primary))'),
    ('N2', 'primary probe set on body > * instead of body (container never sees it)', CSS,
     PROBE_DECL, '  body > * {\n    --arkite-primary-probe: var(--color-primary);\n  }\n'),
    ('N3', 'probe never assigned, initial-value is the ink (condition two always true)', CSS,
     PROBE_DECL, ''),
    ('N3b', '(paired with N3) initial-value of the primary probe = hsl(24 10% 13%)', CSS,
     None, None),
    ('N4', 'primary probe registered with inherits: false', CSS,
     "@property --arkite-primary-probe {\n  syntax: '<color>';\n  inherits: true;",
     "@property --arkite-primary-probe {\n  syntax: '<color>';\n  inherits: false;"),
    ('N5', '@property --arkite-primary-probe removed (unregistered, text compare)', CSS,
     "@property --arkite-primary-probe {\n  syntax: '<color>';\n  inherits: true;\n  initial-value: transparent;\n}\n", ''),
    ('N6', 'lighten rule mixes the --primary ink, not the painted --color-primary', CSS,
     LIGHTEN, '--color-primary-hover: color-mix(in oklab, hsl(var(--primary)) 88%, white);'),
    ('N7', 'condition one dropped AND condition two kept (probe vs hsl(var(--primary)) only)', CSS,
     'style(--primary: 24 10% 13%) and ', ''),
    ('N8', 'condition two negated: (not style(--arkite-primary-probe: ...))', CSS,
     COND2, '(not ' + COND2 + ')'),
    ('N9', 'probe reads --primary channels in hsl() (painted colour ignored; = revision 4)', CSS,
     '--arkite-primary-probe: var(--color-primary);', '--arkite-primary-probe: hsl(var(--primary));'),
    # --- tests (load-bearing?)
    ('T1', 'test: "before the library stylesheet" no longer prepends (runs after)', STYLE_T,
     'if (before) document.head.prepend(extraStyles[extraStyles.length - 1])', ''),
    ('T2', 'test: brand cases use the ink as "brand" (expectBaseline would be vacuous?)', STYLE_T,
     "const brand = '--color-primary: #2563eb;'", "const brand = '--color-primary: hsl(24 10% 13%);'"),
]
res = []
for mid, name, file, a, b in MUTS:
    if only and mid not in only:
        continue
    path = f'{repo}/{file}'
    src = open(path).read()
    if mid == 'N3b':
        # N3 + initial-value ink: the probe is always the ink on every element
        assert src.count(PROBE_DECL) == 1
        src2 = src.replace(PROBE_DECL, '')
        tgt = "@property --arkite-primary-probe {\n  syntax: '<color>';\n  inherits: true;\n  initial-value: transparent;"
        assert src2.count(tgt) == 1
        src2 = src2.replace(tgt, tgt.replace('transparent', 'hsl(24 10% 13%)'))
    else:
        assert src.count(a) == 1, (mid, src.count(a))
        src2 = src.replace(a, b)
    open(path, 'w').write(src2)
    try:
        p = subprocess.run(
            ['pnpm', '-s', 'vitest', 'run', '--project', 'style-browser', 'src/theme/',
             '--reporter=verbose'], cwd=repo, capture_output=True, text=True)
        u = subprocess.run(
            ['pnpm', '-s', 'vitest', 'run', '--project', 'unit', UNIT_T, '--reporter=verbose'],
            cwd=repo, capture_output=True, text=True)
    finally:
        subprocess.run(['git', 'checkout', '--', file], cwd=repo, check=True)
    row = {'id': mid, 'mutation': name, 'file': file}
    for tag, proc in (('style', p), ('unit', u)):
        text = proc.stdout + proc.stderr
        failed = sorted(set(m.strip() for m in re.findall(r'^\s*[×✗x] (.+?)(?: \d+ms)?$', text, re.M)))
        summary = re.findall(r'Tests\s+.*', text)
        row[tag] = {'exit': proc.returncode, 'failed': failed,
                    'summary': summary[-1] if summary else ''}
    res.append(row)
    print(mid, name, '| style', row['style']['summary'], '| unit', row['unit']['summary'])
    for f in row['style']['failed'][:12]:
        print('    S', f)
    for f in row['unit']['failed'][:6]:
        print('    U', f)
st = subprocess.run(['git', 'status', '--short', '--', 'src'], cwd=repo, capture_output=True, text=True)
assert st.stdout.strip() == '', st.stdout
json.dump(res, open(out, 'w'), indent=2, ensure_ascii=False)
