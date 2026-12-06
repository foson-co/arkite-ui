#!/usr/bin/env python3
"""Round-05 verifier: mutations of the revision-5 mechanism that change what a
brand colour on a child of <body> gets, to check that the new resident test
`known limitation (F-4): ...` in src/theme/primary-hover.style.test.tsx is
load-bearing. Each run executes the style-browser files in src/theme/, records
the failing test names, and restores with `git checkout --`.

    python3 r05v-mutate.py <repo> <out.json> [ID ...]
"""
import json
import re
import subprocess
import sys

repo, out = sys.argv[1], sys.argv[2]
only = set(sys.argv[3:])
CSS = 'src/styles/index.css'
STYLE_T = 'src/theme/primary-hover.style.test.tsx'
LIGHTEN = '--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white);'
SEL = '    body > * {\n      --color-primary-hover: color-mix'
MUTS = [
    ('N6', '(round-04 N6) lighten rule mixes the --primary ink, not the painted --color-primary', CSS,
     LIGHTEN, '--color-primary-hover: color-mix(in oklab, hsl(var(--primary)) 88%, white);'),
    ('N10', 'lighten rule on body instead of body > * (inherited, computed from body\'s ink)', CSS,
     SEL, '    body {\n      --color-primary-hover: color-mix'),
    ('N11', 'lighten rule on every descendant (body *) instead of body > *', CSS,
     SEL, '    body * {\n      --color-primary-hover: color-mix'),
    ('N12', 'lighten rule mixes the probe (the colour <body> paints) — a remedy-(b)-like change', CSS,
     LIGHTEN, '--color-primary-hover: color-mix(in oklab, var(--arkite-primary-probe) 88%, white);'),
    ('N13', 'lighten rule removed entirely (whole feature off)', CSS,
     LIGHTEN, ''),
    # test load-bearing: the F-4 test without its own brand rule
    ('T3', 'test: F-4 case no longer writes the #root brand rule', STYLE_T,
     "addStyle('#root { --color-primary: #2563eb; }')", ''),
]
res = []
for mid, name, file, a, b in MUTS:
    if only and mid not in only:
        continue
    path = f'{repo}/{file}'
    src = open(path).read()
    assert src.count(a) == 1, (mid, src.count(a))
    open(path, 'w').write(src.replace(a, b))
    try:
        p = subprocess.run(
            ['pnpm', '-s', 'vitest', 'run', '--project', 'style-browser', 'src/theme/',
             '--reporter=verbose'], cwd=repo, capture_output=True, text=True)
    finally:
        subprocess.run(['git', 'checkout', '--', file], cwd=repo, check=True)
    text = p.stdout + p.stderr
    failed = sorted(set(m.strip() for m in re.findall(r'^\s*[×✗x] (.+?)(?: \d+ms)?$', text, re.M)))
    summary = re.findall(r'Tests\s+.*', text)
    f4 = [f for f in failed if 'known limitation (F-4)' in f]
    row = {'id': mid, 'mutation': name, 'file': file, 'exit': p.returncode,
           'summary': summary[-1] if summary else '', 'f4_test_failed': bool(f4),
           'failed': failed}
    res.append(row)
    print(mid, '|', row['summary'], '| F-4 test failed:', bool(f4))
    for f in failed[:10]:
        print('    ', f)
st = subprocess.run(['git', 'status', '--short', '--', 'src'], cwd=repo, capture_output=True, text=True)
assert st.stdout.strip() == '', st.stdout
json.dump(res, open(out, 'w'), indent=2, ensure_ascii=False)
