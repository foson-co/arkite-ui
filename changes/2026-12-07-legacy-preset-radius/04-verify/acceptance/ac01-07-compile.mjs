// AC-01 / AC-07 (and the factual basis of AC-05(b)): compile with Tailwind and
// compare HEAD against base 1b6b106.
//   node ac01-07-compile.mjs <repo>
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { REPO, BASE, build, roundedRules, radiusDecls, extractBase, check, done } from './lib.mjs'

const STEPS = ['rounded-lg', 'rounded-md', 'rounded-sm']
// Broader set: the whole output must also be unchanged for styles.css wirings.
const WIDE = [
  ...STEPS,
  'rounded',
  'rounded-full',
  'rounded-xl',
  'bg-primary',
  'text-foreground',
  'shadow-md',
  'shadow-sticky-left',
  'ease-bounce',
  'duration-fast',
  'border-border',
  'font-sans',
  'animate-in',
]

const RESULTS = join(REPO, 'changes/2026-12-07-legacy-preset-radius/04-verify/acceptance/results')
const MD = 'max(calc(var(--radius) - 2px), min(var(--radius), 2px))'
const SM = 'max(calc(var(--radius) - 4px), min(var(--radius), 2px))'

function wirings(root) {
  const entry = join(root, 'src/styles/index.css')
  const preset = join(root, 'src/tailwind-preset.ts')
  return {
    A: `@import 'tailwindcss';\n@config '${preset}';`,
    B: `@import '${entry}';\n@config '${preset}';`,
    C: `@import '${entry}';`,
  }
}

const baseRoot = extractBase(BASE)
const head = {},
  base = {}
for (const [k, css] of Object.entries(wirings(REPO))) {
  head[k] = { steps: await build(css, REPO, STEPS), wide: await build(css, REPO, WIDE) }
}
for (const [k, css] of Object.entries(wirings(baseRoot))) {
  base[k] = { steps: await build(css, baseRoot, STEPS), wide: await build(css, baseRoot, WIDE) }
}
for (const k of ['A', 'B', 'C']) {
  writeFileSync(join(RESULTS, `head-${k}-steps.css`), head[k].steps)
  writeFileSync(join(RESULTS, `base-${k}-steps.css`), base[k].steps)
}

// ---- AC-01: styles.css wirings (B, C) identical to base -------------------
for (const k of ['B', 'C']) {
  const h = roundedRules(head[k].steps),
    b = roundedRules(base[k].steps)
  check(
    `AC-01 [${k}] .rounded-lg/md/sm rules identical to ${BASE}`,
    JSON.stringify(h) === JSON.stringify(b) && Object.keys(h).length === 3,
    JSON.stringify(h)
  )
  const hd = radiusDecls(head[k].steps),
    bd = radiusDecls(base[k].steps)
  check(
    `AC-01 [${k}] --radius* declarations identical to ${BASE}`,
    JSON.stringify(hd) === JSON.stringify(bd),
    JSON.stringify(hd)
  )
  check(
    `AC-01 [${k}] utilities read var(--radius-lg/md/sm)`,
    h.lg?.value === 'var(--radius-lg)' &&
      h.md?.value === 'var(--radius-md)' &&
      h.sm?.value === 'var(--radius-sm)'
  )
  check(
    `AC-01 [${k}] whole compiled output (${WIDE.length} candidates) byte-identical to ${BASE}`,
    head[k].wide === base[k].wide
  )
}
// B and C must agree with each other on radius (adding @config changes nothing for radius)
check(
  'AC-01 B and C produce the same rounded rules and --radius* decls',
  JSON.stringify(roundedRules(head.B.steps)) === JSON.stringify(roundedRules(head.C.steps)) &&
    JSON.stringify(radiusDecls(head.B.steps)) === JSON.stringify(radiusDecls(head.C.steps))
)

// ---- AC-07: preset alone ---------------------------------------------------
const a = roundedRules(head.A.steps)
const cDecl = Object.fromEntries(radiusDecls(head.C.steps))
check(
  'AC-07 [A] .rounded-lg { border-radius: var(--radius) }',
  a.lg?.value === 'var(--radius)',
  JSON.stringify(a.lg)
)
check(
  'AC-07 [A] .rounded-md value literally equals styles.css --radius-md',
  a.md?.value === cDecl['--radius-md'],
  `${a.md?.value} vs ${cDecl['--radius-md']}`
)
check(
  'AC-07 [A] .rounded-sm value literally equals styles.css --radius-sm',
  a.sm?.value === cDecl['--radius-sm'],
  `${a.sm?.value} vs ${cDecl['--radius-sm']}`
)
check(
  'AC-07 [A] the md/sm expressions are the documented floor formulas',
  a.md?.value === MD && a.sm?.value === SM
)
check(
  'AC-07 [A] preset output unchanged vs base (rules)',
  JSON.stringify(a) === JSON.stringify(roundedRules(base.A.steps))
)
check('AC-07 [A] whole compiled output byte-identical to base', head.A.wide === base.A.wide)
// Supports README claim "it does not define any of them"
check(
  'README claim: preset alone declares no --radius* at all',
  radiusDecls(head.A.steps).length === 0,
  JSON.stringify(radiusDecls(head.A.steps))
)
check('README claim: preset alone declares no --primary', !/--primary\s*:/.test(head.A.wide))

done()
