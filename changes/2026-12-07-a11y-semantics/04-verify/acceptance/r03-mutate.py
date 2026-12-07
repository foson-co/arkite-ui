#!/usr/bin/env python3
"""Verify round 03: targeted mutations of 032b917 (Checkbox / Radio / Toggle DOM back to 0.24.0,
#14 aria-* kept, axe label-title-only off on two stories).

Each mutation edits files in place, runs the checks, then restores them with
`git checkout -- <file>` (also on failure). A mutation is caught when any check's pass/fail
summary differs from the unmutated run. Run from the repository root:
  python3 changes/2026-12-07-a11y-semantics/04-verify/acceptance/r03-mutate.py [M1 M2 ...]
Results go to stdout and r03-mutations.json next to this script.
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[3]
CB = 'src/components/checkbox/Checkbox.tsx'
RD = 'src/components/radio/Radio.tsx'
TG = 'src/components/toggle/Toggle.tsx'
PV = '.storybook/preview.ts'
CBS = 'src/stories/form/Checkbox.stories.tsx'
TGS = 'src/stories/primitives/Toggle.stories.tsx'
DESC = "aria-describedby={mergeDescribedBy(ariaDescribedBy, errorMessage && errorId)}"

MUTATIONS = {
    'M1': ('Checkbox: drawn box <label> loses htmlFor',
           [(CB, '          <label\n            htmlFor={checkboxId}\n', '          <label\n')]),
    'M2': ('Radio: drawn circle <label> loses htmlFor',
           [(RD, '          <label\n            htmlFor={radioId}\n', '          <label\n')]),
    'M3': ('Toggle: track <label> loses htmlFor',
           [(TG, '        <label\n          htmlFor={toggleId}\n', '        <label\n')]),
    'M4': ('Checkbox: aria-describedby keeps only the consumer tokens (error id dropped)',
           [(CB, DESC, 'aria-describedby={ariaDescribedBy}')]),
    'M5': ('Toggle: aria-describedby removed',
           [(TG, '            ' + DESC + '\n', '')]),
    'M6': ('RadioGroup: aria-describedby removed from role=radiogroup',
           [(RD, '        aria-describedby={mergeDescribedBy(errorMessage && errorId)}\n', '')]),
    'M7': ('axe label-title-only disabled globally in .storybook/preview.ts',
           [(PV, "      test: 'error-based',\n",
             "      test: 'error-based',\n      config: { rules: [{ id: 'label-title-only', enabled: false }] },\n")]),
    'M8': ('Checkbox Error story: disable widened to the label rule too',
           [(CBS, "rules: [{ id: 'label-title-only', enabled: false }]",
             "rules: [{ id: 'label-title-only', enabled: false }, { id: 'label', enabled: false }]")]),
    'M9': ('Toggle WithError story: the label-title-only disable removed',
           [(TGS, "        rules: [{ id: 'label-title-only', enabled: false }],\n", '        rules: [],\n')]),
    'M10': ('Checkbox: input gets aria-labelledby -> text label (round-01 FIX-1 regression)',
            [(CB, 'className="peer sr-only"\n            {...props}',
              'className="peer sr-only"\n            aria-labelledby={label ? `${stableId}-label` : undefined}\n            {...props}'),
             (CB, '              <label\n                htmlFor={checkboxId}',
              '              <label\n                id={`${stableId}-label`}\n                htmlFor={checkboxId}')]),
    'M11': ('RadioGroup: error id differs between server and client render (hydration mismatch)',
            [(RD, '    const errorId = useId()\n', '    const [errorId] = useState(() => `e${Math.random()}`)\n'),
             (RD, 'import { forwardRef, useId, type InputHTMLAttributes }',
              'import { forwardRef, useId, useState, type InputHTMLAttributes }')]),
}

STORYBOOK = ['env', 'CI=1', 'pnpm', 'exec', 'vitest', 'run', '--project', 'storybook',
             'src/stories/form/Checkbox.stories.tsx', 'src/stories/primitives/Toggle.stories.tsx',
             'src/stories/form/Radio.stories.tsx']
CHECKS = {
    'component-unit': ['pnpm', 'exec', 'vitest', 'run', '--project', 'unit',
                       'src/components/checkbox', 'src/components/radio', 'src/components/toggle',
                       'src/components/form'],
    'r01-unit+fix1': ['env', 'WITH_FIX1=1', str(HERE / 'r01-run.sh'), 'unit'],
    'r02-unit': [str(HERE / 'r02-run.sh'), 'unit'],
    'r03-unit+static': [str(HERE / 'r03-run.sh'), 'jsdom'],
    'storybook(3 files)': STORYBOOK,
}
ONLY = {  # checks irrelevant to a mutation are skipped to save time
    'M7': ['r03-unit+static', 'storybook(3 files)'],
    'M8': ['r03-unit+static', 'storybook(3 files)'],
    'M9': ['r03-unit+static', 'storybook(3 files)'],
}


def run(cmd):
    p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    out = p.stdout + p.stderr
    tail = [l.strip() for l in out.splitlines() if l.strip().startswith('Tests ')]
    return p.returncode, (' | '.join(tail) if tail else out[-300:])


def main(ids):
    out = HERE / 'r03-mutations.json'
    results = json.loads(out.read_text()) if out.exists() else {}  # merge with earlier runs
    base = {name: run(cmd) for name, cmd in CHECKS.items()}
    results['BASE'] = {'desc': 'unmutated 032b917', 'checks': {n: t for n, (c, t) in base.items()}}
    print('BASE', results['BASE']['checks'], flush=True)
    for mid in ids:
        desc, edits = MUTATIONS[mid]
        files = sorted({f for f, _, _ in edits})
        try:
            for f, old, new in edits:
                path = REPO / f
                s = path.read_text()
                assert s.count(old) == 1, f'{mid}: pattern not unique in {f}: {old!r}'
                path.write_text(s.replace(old, new))
            checks = {}
            for name, cmd in CHECKS.items():
                if mid in ONLY and name not in ONLY[mid]:
                    continue
                code, tail = run(cmd)
                checks[name] = {'summary': tail, 'changed': tail != base[name][1]}
            caught = [n for n, v in checks.items() if v['changed']]
            results[mid] = {'desc': desc, 'caught_by': caught, 'checks': checks}
            print(mid, desc, '->', 'CAUGHT by ' + ', '.join(caught) if caught else 'NOT CAUGHT', flush=True)
            for n, v in checks.items():
                print('   ', n, v['summary'], flush=True)
        finally:
            subprocess.run(['git', 'checkout', '--', *files], cwd=REPO, check=True)
    out.write_text(json.dumps(results, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main(sys.argv[1:] or list(MUTATIONS))
