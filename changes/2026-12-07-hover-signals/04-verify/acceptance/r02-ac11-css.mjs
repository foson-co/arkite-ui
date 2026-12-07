// hover-signals round-02: AC-11 product check of the three Vite paths.
//   node r02-ac11-css.mjs --work <dir>
// Each built CSS must keep two @container style() rules, the two @property
// rules, --arkite-ink: 24 10% 13% and the :root
// --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%)) (spaces
// may differ, nothing else), read three times (@theme + both rules' darkening).
import fs from 'node:fs'
import path from 'node:path'
import { builtCss } from './lib.mjs'

const work = path.resolve(process.argv[process.argv.indexOf('--work') + 1])
const b = JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8')).cand
let bad = 0
for (const k of ['app-none', 'app-esbuild', 'app-lightningcss']) {
  const c = builtCss(b[k])
  const mix = c.match(/--color-primary-hover-mix:[^;}]*/g) ?? []
  const r = {
    containers: (c.match(/@container style\(/g) ?? []).length,
    properties: (c.match(/@property --arkite-[a-z-]+/g) ?? []).length,
    ink: (c.match(/--arkite-ink:[^;}]*/) ?? [''])[0],
    mix,
    reads: (c.match(/var\(--color-primary-hover-mix\)/g) ?? []).length,
  }
  const ok =
    r.containers === 2 &&
    r.properties === 2 &&
    /^--arkite-ink:\s*24 10% 13%$/.test(r.ink) &&
    mix.length === 1 &&
    mix[0].replace(/\s+/g, '') ===
      '--color-primary-hover-mix:hsl(var(--primary-hover-mix,0 0% 0%))'.replace(/\s+/g, '') &&
    r.reads >= 3
  if (!ok) bad++
  console.log(k, ok ? 'OK' : 'BAD', JSON.stringify(r))
}
process.exitCode = bad ? 1 : 0
