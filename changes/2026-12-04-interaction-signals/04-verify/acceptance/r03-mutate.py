#!/usr/bin/env python3
"""Round-03 verifier: targeted mutations of the F-2 mechanism against the
resident tests in src/theme/primary-hover.style.test.tsx. Each mutation edits
src/styles/index.css, runs the style-browser file, records failing test names,
and restores with `git checkout --`.

    python3 r03-mutate.py <repo> <out.json>
"""
import json
import re
import subprocess
import sys

repo, out = sys.argv[1], sys.argv[2]
CSS = 'src/styles/index.css'
COND1 = 'style(--primary: 24 10% 13%) and '
COND2 = ' and style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black))'
MUTS = {
    'M1 drop style(--primary) condition': (COND1, ''),
    'M2 drop probe condition': (COND2, ''),
    # Parenthesised: a bare `not style(a) and style(b)` is invalid grammar and
    # drops the whole rule (first attempt; recorded in the round-03 report).
    'M3 condition one true for any primary': (
        'style(--primary: 24 10% 13%)', '(not style(--primary: r03-never))'),
    'M4 lighten rule mixes black (no lightening at all)': (
        '--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white);',
        '--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black);'),
    'M5 probe never set (a fake #18 "fix": every override and none look different)': (
        '    --arkite-primary-hover-probe: var(--color-primary-hover);\n', ''),
    'M6 probe registered as text (syntax "*")': ("syntax: '<color>';", "syntax: '*';"),
}
TEST = 'src/theme/primary-hover.style.test.tsx'
res = []
for name, (a, b) in MUTS.items():
    src = open(f'{repo}/{CSS}').read()
    assert src.count(a) == 1, (name, src.count(a))
    open(f'{repo}/{CSS}', 'w').write(src.replace(a, b))
    p = subprocess.run(
        ['pnpm', '-s', 'vitest', 'run', '--project', 'style-browser', TEST, '--reporter=verbose'],
        cwd=repo, capture_output=True, text=True)
    subprocess.run(['git', 'checkout', '--', CSS], cwd=repo, check=True)
    text = p.stdout + p.stderr
    failed = sorted(set(m.strip() for m in re.findall(r'^\s*[×✗x] (.+?)(?: \d+ms)?$', text, re.M)))
    summary = re.findall(r'Tests\s+.*', text)
    res.append({'mutation': name, 'exit': p.returncode, 'failed': failed,
                'summary': summary[-1] if summary else ''})
    print(name, p.returncode, summary[-1] if summary else '', len(failed))
    for f in failed:
        print('   ', f)
st = subprocess.run(['git', 'status', '--short', '--', 'src'], cwd=repo, capture_output=True, text=True)
assert st.stdout.strip() == '', st.stdout
json.dump(res, open(out, 'w'), indent=2, ensure_ascii=False)
