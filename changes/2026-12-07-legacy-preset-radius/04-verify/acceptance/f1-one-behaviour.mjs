// F-1 evidence: README says the preset alone "differs in one behaviour" from
// styles.css (the nested --radius one). Compile candidates the library's own
// components use, once per wiring, and list the ones that only exist with
// styles.css.  node f1-one-behaviour.mjs <repo>
import { join } from 'node:path'
import { REPO, build } from './lib.mjs'

const CANDIDATES = [
  'bg-primary-hover',
  'bg-destructive-hover',
  'hover:bg-primary-hover',
  'text-2xs',
  'animate-accordion-down',
  'animate-shimmer',
  'shadow-xs',
  'shadow-sticky-right',
  'bg-primary',
  'rounded-lg',
]
const entry = join(REPO, 'src/styles/index.css')
const preset = join(REPO, 'src/tailwind-preset.ts')

const rows = []
for (const c of CANDIDATES) {
  const a = await build(`@import 'tailwindcss';\n@config '${preset}';`, REPO, [c])
  const s = await build(`@import '${entry}';`, REPO, [c])
  const sel = '.' + c.replace(/:/g, '\\:')
  rows.push([c, a.includes(sel), s.includes(sel)])
}
console.log('candidate'.padEnd(26), 'preset-alone', 'styles.css')
for (const [c, a, s] of rows) console.log(c.padEnd(26), String(a).padEnd(12), s)
const only = rows.filter(([, a, s]) => !a && s).map(([c]) => c)
console.log(`\nutilities generated only with styles.css: ${only.length} -> ${only.join(', ')}`)
