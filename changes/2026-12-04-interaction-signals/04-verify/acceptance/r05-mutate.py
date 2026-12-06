import json, re, subprocess
import os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
F = 'src/styles/index.css'
C1 = 'style(--primary: 24 10% 13%)'
C2 = 'style(--arkite-primary-probe: hsl(var(--primary)))'
C3 = 'style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black))'
src = open(f'{R}/{F}').read()
M = {
  'M1 drop condition 1 (--primary text)': lambda s: s.replace(f'{C1} and ', ''),
  'M2 drop condition 2 (painted primary probe) = old rev-4 behaviour': lambda s: s.replace(f'{C2} and ', ''),
  'M3 drop condition 3 (hover-override probe)': lambda s: s.replace(f' and {C3}', ''),
  'M4 probe compares --primary again (probe := hsl(var(--primary)))': lambda s: s.replace('--arkite-primary-probe: var(--color-primary);', '--arkite-primary-probe: hsl(var(--primary));'),
  'M5 probe set on :root,:host instead of <body>': lambda s: s.replace('  body {\n    --arkite-primary-probe: var(--color-primary);\n  }\n\n', '').replace('--arkite-primary-hover-probe: var(--color-primary-hover);', '--arkite-primary-hover-probe: var(--color-primary-hover);\n    --arkite-primary-probe: var(--color-primary);'),
  'M6 literal hsl(24 10% 13%) in condition 2': lambda s: s.replace(C2, 'style(--arkite-primary-probe: hsl(24 10% 13%))'),
  "M7 primary probe registered as '*'": lambda s: s.replace("@property --arkite-primary-probe {\n  syntax: '<color>';", "@property --arkite-primary-probe {\n  syntax: '*';"),
}
out = {}
for name, f in M.items():
  mutated = f(src)
  assert mutated != src, name
  open(f'{R}/{F}', 'w').write(mutated)
  res = {}
  for proj, files in [('style-browser', ['src/theme/']), ('unit', ['src/theme/primary-hover-stylesheet'])]:
    p = subprocess.run(['pnpm', '-s', 'vitest', 'run', '--project', proj, *files, '--reporter=json'], cwd=R, capture_output=True, text=True)
    j = json.loads(p.stdout[p.stdout.index('{'):])
    failed = [a['fullName'] for t in j['testResults'] for a in t['assertionResults'] if a['status'] == 'failed']
    res[proj] = {'failed': len(failed), 'names': failed}
  subprocess.run(['git', 'checkout', '--', F], cwd=R, check=True)
  out[name] = res
  print(name, {k: v['failed'] for k, v in res.items()})
  for k, v in res.items():
    for n in v['names'][:6]: print('   ', k, n)
print(subprocess.run(['git', 'status', '--short', '--', 'src'], cwd=R, capture_output=True, text=True).stdout or 'src clean')
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'results', 'r05-mutations.json'), 'w'), indent=1)
