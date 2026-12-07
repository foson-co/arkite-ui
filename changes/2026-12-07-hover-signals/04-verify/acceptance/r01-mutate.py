#!/usr/bin/env python3
"""hover-signals round-01: targeted mutations (Design 8.5 + verifier's own).

Each mutation is applied to the working tree, the listed suites run, and the
file is restored byte-for-byte in a finally block (then `git diff -- src` is
checked empty). Browser mutations of the shipped CSS/JS are also applied to a
throwaway app built from the packed tarball (mut-browser.mjs), never to src.

  python3 r01-mutate.py <cand.tgz> <work dir> <btn-base.json> [M-id ...]
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '../../../..'))
CSS = 'src/styles/index.css'

STYLE = ['pnpm', 'exec', 'vitest', 'run', '--project', 'style-browser',
         'src/theme/primary-hover.style.test.tsx', 'src/theme/primary-hover-violet.style.test.tsx',
         'src/theme/interaction-baseline.style.test.tsx']
UNIT = ['pnpm', 'exec', 'vitest', 'run', '--project', 'unit', 'src/theme', 'src/components/button',
        'src/components/copy-button']
MINE = [os.path.join(HERE, 'r01-run.sh')]

RULE1_GUARD = ('@container style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, '
               'hsl(var(--primary-hover-mix, 0 0% 0%)))) or style(--arkite-primary-hover-probe: color-mix(in oklab, '
               'var(--color-primary) 88%, white)) {')
RULE2 = ('@container style(--arkite-primary-probe: hsl(var(--arkite-ink))) and (style(--arkite-primary-hover-probe: '
         'color-mix(in oklab, var(--color-primary) 88%, hsl(var(--primary-hover-mix, 0 0% 0%)))) or '
         'style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, white))) {')

# id, description, file, find, replace, suites, browser (package file, only, buttons?)
M = [
    ('M1', 'queries back to body > * (both rules)', CSS, '    body * {\n      --color-primary-hover', '    body > * {\n      --color-primary-hover',
     ['style'], ('src/styles/index.css', '    body * {\n      --color-primary-hover', '    body > * {\n      --color-primary-hover', 'AC-01,AC-03,AC-07', False)),
    ('M2', 'remove guard G (rule 1 unconditional, rule 2 only ink)', CSS, RULE1_GUARD, '@container style(--arkite-primary-probe: hsl(var(--arkite-ink))) or (not style(--arkite-primary-probe: hsl(var(--arkite-ink)))) {',
     ['style'], ('src/styles/index.css', RULE1_GUARD, '@container style(--arkite-primary-probe: hsl(var(--arkite-ink))) or (not style(--arkite-primary-probe: hsl(var(--arkite-ink)))) {', 'AC-07', False)),
    ('M2b', 'remove guard G from the lighten rule', CSS, RULE2, '@container style(--arkite-primary-probe: hsl(var(--arkite-ink))) {',
     ['style'], ('src/styles/index.css', RULE2, '@container style(--arkite-primary-probe: hsl(var(--arkite-ink))) {', 'AC-07', False)),
    ('M3', 'D6 threshold 4.5 -> 4.4 in primaryHoverMix', 'src/theme/contrast.ts', 'return contrastRatio(hslLuminance(foreground), darkened) < WCAG_AA', 'return contrastRatio(hslLuminance(foreground), darkened) < 4.4',
     ['unit', 'mine'], None),
    ('M4', 'applyTokens no longer removes primary-hover-mix', 'src/theme/apply-theme.ts', "    element.style.removeProperty('--primary-hover-mix')", '    void 0',
     ['unit', 'mine'], ('dist/*.js', 'element.style.removeProperty("--primary-hover-mix");', 'void 0;', 'AC-17,AC-17-ref', False)),
    ('M5', 'secondary-hover 90% -> 97%', CSS, 'var(--color-secondary) 90%, var(--color-foreground)', 'var(--color-secondary) 97%, var(--color-foreground)',
     ['unit', 'mine'], ('src/styles/index.css', 'var(--color-secondary) 90%, var(--color-foreground)', 'var(--color-secondary) 97%, var(--color-foreground)', 'AC-09', True)),
    ('M6', 'gradient loses a hover: class (Button)', 'src/components/button/Button.tsx', '  gradient: primaryStyles,', "  gradient: primaryStyles.replace(' hover:bg-primary-hover', ''),",
     ['unit', 'mine'], None),
    ('M6b', 'gradient loses a hover: class (CopyButton)', 'src/components/copy-button/CopyButton.tsx', '  gradient: buttonPrimaryStyles,', "  gradient: buttonPrimaryStyles.replace(' hover:bg-primary-hover', ''),",
     ['unit', 'mine'], None),
    ('M7', 'drop warnDeprecated call (Button)', 'src/components/button/Button.tsx', "      warnDeprecated('Button', 'variant=\"gradient\"', 'variant=\"primary\"')", '      void 0',
     ['unit', 'mine'], None),
    ('M7b', 'drop warnDeprecated call (CopyButton)', 'src/components/copy-button/CopyButton.tsx', "      warnDeprecated('CopyButton', 'variant=\"gradient\"', 'variant=\"primary\"')", '      void 0',
     ['unit', 'mine'], None),
    ('M7c', 'warn on every render (no dedupe) in Button', 'src/components/button/Button.tsx', "      warnDeprecated('Button', 'variant=\"gradient\"', 'variant=\"primary\"')", "      console.warn('[arkite-ui] Button: variant=\"gradient\" is deprecated; use variant=\"primary\"')",
     ['unit', 'mine'], None),
    ('M8', 'ink compared through --primary (0.24.0 style) instead of --arkite-ink', CSS, 'style(--arkite-primary-probe: hsl(var(--arkite-ink)))', 'style(--arkite-primary-probe: hsl(var(--primary)))',
     ['style'], ('src/styles/index.css', 'style(--arkite-primary-probe: hsl(var(--arkite-ink)))', 'style(--arkite-primary-probe: hsl(var(--primary)))', 'AC-06,AC-01', False)),
    ('M9', 'createTheme writes the key only in the mode that needs it', 'src/theme/create-theme.ts', "      light: withPrimaryHoverMix(light, lightMix),\n      dark: withPrimaryHoverMix(dark, darkMix),",
     "      light: lightMix === HOVER_MIX_WHITE ? withPrimaryHoverMix(light, lightMix) : light,\n      dark: darkMix === HOVER_MIX_WHITE ? withPrimaryHoverMix(dark, darkMix) : dark,",
     ['unit', 'mine'], None),
    ('M10', '--arkite-ink drifts to 24 10% 14%', CSS, '  --arkite-ink: 24 10% 13%;', '  --arkite-ink: 24 10% 14%;',
     ['unit', 'style'], ('src/styles/index.css', '  --arkite-ink: 24 10% 13%;', '  --arkite-ink: 24 10% 14%;', 'AC-06,AC-04', False)),
    ('M11', 're-declared darkening ignores primary-hover-mix (plain black)', CSS, "      --color-primary-hover: color-mix(\n        in oklab,\n        var(--color-primary) 88%,\n        hsl(var(--primary-hover-mix, 0 0% 0%))\n      );",
     '      --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black);',
     ['style'], ('src/styles/index.css', "      --color-primary-hover: color-mix(\n        in oklab,\n        var(--color-primary) 88%,\n        hsl(var(--primary-hover-mix, 0 0% 0%))\n      );", '      --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black);', 'AC-02,AC-15', False)),
    ('M12', 'hoverLuminance ignores the mix', 'src/theme/contrast.ts', '  const lightens = primaryHoverLightens(hsl) || mix === HOVER_MIX_WHITE', '  const lightens = primaryHoverLightens(hsl)',
     ['unit', 'mine'], None),
    ('M13', 'CopyButton secondary keeps hover:bg-secondary/80', 'src/components/copy-button/CopyButton.tsx', "  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',", "  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',",
     ['unit', 'mine'], None),
]


def run(cmd):
    p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    tail = [l for l in (p.stdout + p.stderr).splitlines() if 'Tests ' in l or 'Test Files' in l]
    return p.returncode, ' / '.join(t.strip() for t in tail[-2:])


def main():
    tgz, work, btn_base = sys.argv[1:4]
    pick = set(sys.argv[4:])
    rows = []
    for mid, desc, path, find, repl, suites, browser in M:
        if pick and mid not in pick:
            continue
        full = os.path.join(REPO, path)
        orig = open(full, encoding='utf8').read()
        assert orig.count(find) >= 1, f'{mid}: target not found'
        res = {}
        try:
            open(full, 'w', encoding='utf8').write(orig.replace(find, repl))
            for s in suites:
                code, tail = run({'style': STYLE, 'unit': UNIT, 'mine': MINE}[s])
                res[s] = ('RED' if code else 'green') + f' ({tail})'
        finally:
            open(full, 'w', encoding='utf8').write(orig)
        if browser:
            bfile, bfind, brepl, only, buttons = browser
            cmd = ['node', os.path.join(HERE, 'mut-browser.mjs'), '--work', os.path.join(work, 'mut-' + mid), '--cand', tgz,
                   '--file', bfile, '--find', bfind, '--replace', brepl, '--only', only]
            if buttons:
                cmd += ['--buttons', btn_base]
            p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
            res['verifier-browser'] = ('RED' if p.returncode else 'green') + ' (' + ' | '.join(
                l.strip()[:160] for l in p.stdout.splitlines() if l.startswith('mut ') or l.startswith('AC-2')) + ')'
        caught = any(v.startswith('RED') for v in res.values())
        rows.append((mid, desc, caught, res))
        print(f'{mid} {"CAUGHT" if caught else "NOT CAUGHT"} — {desc}', flush=True)
        for k, v in res.items():
            print(f'    {k}: {v}', flush=True)
    d = subprocess.run(['git', 'diff', '--stat', '--', 'src'], cwd=REPO, capture_output=True, text=True).stdout
    print('git diff -- src after mutations:', repr(d))


if __name__ == '__main__':
    main()
