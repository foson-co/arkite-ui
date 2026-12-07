#!/usr/bin/env python3
"""Verify round 02: targeted mutations of the FIX-1 rewrite (53670a1).

Each mutation edits one production file in place, runs the checks, then restores the file with
`git checkout -- <file>` (also on failure). A mutation is "caught" when at least one check fails.
Run from the repository root:  python3 changes/.../acceptance/r02-mutate.py [M1 M2 ...]
Results go to stdout and r02-mutations.json next to this script.
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[3]
FA = 'src/utils/field-a11y.ts'
CB = 'src/components/checkbox/Checkbox.tsx'
TG = 'src/components/toggle/Toggle.tsx'

MUTATIONS = {
    'M1': ('activatePreviousInput only clicks, no focus()', [(FA, '    input.focus()\n', '')]),
    'M2': ('activatePreviousInput clicks twice', [(FA, '    input.click()\n', '    input.click()\n    input.click()\n')]),
    'M3': ('Checkbox: restore aria-labelledby -> text label id', [
        (CB, 'className="peer sr-only"\n            {...props}',
             'className="peer sr-only"\n            aria-labelledby={label ? `${stableId}-label` : undefined}\n            {...props}'),
        (CB, '              <label\n                htmlFor={checkboxId}',
             '              <label\n                id={`${stableId}-label`}\n                htmlFor={checkboxId}'),
    ]),
    'M4': ('Checkbox: box label gets htmlFor back (onClick kept)', [
        (CB, '<label\n            onClick={activatePreviousInput}', '<label\n            htmlFor={checkboxId}\n            onClick={activatePreviousInput}'),
    ]),
    'M5': ('Toggle: track label gets htmlFor back', [
        (TG, '        <label\n          className={cn(\n            \'bg-input', '        <label\n          htmlFor={toggleId}\n          className={cn(\n            \'bg-input'),
    ]),
    'M6': ('activatePreviousInput looks at nextElementSibling', [(FA, 'previousElementSibling', 'nextElementSibling')]),
    'P1': ('(fix probe, not a mutation) focus({ focusVisible: false })', [
        (FA, '    input.focus()\n', '    input.focus({ focusVisible: false } as FocusOptions)\n')]),
}

CHECKS = {
    'component-unit': ['pnpm', 'exec', 'vitest', 'run', '--project', 'unit',
                       'src/components/checkbox', 'src/components/radio', 'src/components/toggle'],
    'r01-unit+fix1': ['env', 'WITH_FIX1=1', str(HERE / 'r01-run.sh'), 'unit'],
    'r02-unit': [str(HERE / 'r02-run.sh'), 'unit'],
    'r02-style': [str(HERE / 'r02-run.sh'), 'style'],
    'focus.style': ['pnpm', 'exec', 'vitest', 'run', '--project', 'style-browser', 'src/theme/focus.style.test.tsx',
                    'src/theme/radius.style.test.tsx'],
}


def run(cmd):
    p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    out = p.stdout + p.stderr
    tail = [l for l in out.splitlines() if 'Tests ' in l]
    return p.returncode, (tail[-1].strip() if tail else out[-300:])


def main(ids):
    results = {}
    base = {name: run(cmd) for name, cmd in CHECKS.items()}
    results['BASE'] = {'desc': 'unmutated 37e35fe', 'checks': {n: {'failed': c != 0, 'summary': t} for n, (c, t) in base.items()}}
    print('BASE', {n: t for n, (c, t) in base.items()})
    for mid in ids:
        desc, edits = MUTATIONS[mid]
        files = sorted({f for f, _, _ in edits})
        try:
            for f, old, new in edits:
                path = REPO / f
                s = path.read_text()
                assert s.count(old) == 1, f'{mid}: pattern not unique in {f}: {old!r}'
                path.write_text(s.replace(old, new))
            res = {}
            for name, cmd in CHECKS.items():
                code, tail = run(cmd)
                res[name] = {'failed': code != 0, 'summary': tail}
            # Caught = some check's result differs from the unmutated run (r02-unit already has the
            # 50 AC-35 strict failures at 37e35fe, so "failed" alone is not enough).
            caught = any(r['failed'] and r['summary'] != base[n][1] for n, r in res.items())
            results[mid] = {'desc': desc, 'caught': caught, 'checks': res}
            print(mid, desc, '=> caught' if caught else '=> NOT caught')
            for n, r in res.items():
                print('   ', n, 'FAIL' if r['failed'] else 'pass', '|', r['summary'])
        finally:
            subprocess.run(['git', 'checkout', '--', *files], cwd=REPO, check=True)
    prev = {}
    out = HERE / 'r02-mutations.json'
    if out.exists():
        prev = json.loads(out.read_text())
    prev.update(results)
    out.write_text(json.dumps(prev, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main(sys.argv[1:] or list(MUTATIONS))
