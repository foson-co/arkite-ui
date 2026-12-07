// AC-10 (D2 budget): restyle cost of the per-element hover mechanism.
//   node perf.mjs --work <dir> --cand <tgz> --base <tgz> [--minify none|lightningcss] [--rounds 3]
// Variants, all built the same way (Vite + @tailwindcss/vite production build):
//   cand  the verified commit's styles.css
//   ctrl  the same styles.css with the hover-mechanism block removed (from the
//         mechanism comment through the end of its @layer base: the
//         --arkite-ink :root, both @property rules, probes and @container rules)
//   v024  c77bf1b (= v0.24.0 src), reference only
// Fixture: Design 8.4 — 2,000 div x 10 span.bg-primary-hover. Each round, per
// variant, a fresh page toggles <html>.dark 21 times; each toggle is timed up
// to reading the last span's computed background-color and body.offsetHeight.
// Ratio per round = median(cand) / median(ctrl); AC-10 uses the median ratio.
import fs from 'node:fs'
import path from 'node:path'
import { buildApp, launch, makeApp, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const work = path.resolve(opt('--work'))
const minify = opt('--minify', 'none')
const rounds = +opt('--rounds', 3)

function stripMechanism(css) {
  const start = css.indexOf('/* The primary hover, recalculated on every element')
  const probe = css.indexOf('@layer base {', css.indexOf('@property --arkite-primary-hover-probe'))
  if (start < 0 || probe < 0) throw new Error('mechanism block not found')
  // find the matching closing brace of that @layer base
  let depth = 0
  let end = -1
  for (let i = css.indexOf('{', probe); i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}' && --depth === 0) {
      end = i + 1
      break
    }
  }
  const removed = css.slice(start, end)
  if (!/@container style\(/.test(removed) || /\/\* Base styles \*\//.test(removed))
    throw new Error('bad cut')
  return css.slice(0, start) + css.slice(end)
}

const variants = {}
for (const [tag, tgz, edit] of [
  ['cand', opt('--cand'), null],
  ['ctrl', opt('--cand'), stripMechanism],
  ['v024', opt('--base'), null],
]) {
  const app = makeApp(path.resolve(tgz), `perf-${tag}`, work)
  if (edit) {
    const f = path.join(app, 'node_modules/@arkite-ui/core/src/styles/index.css')
    const before = fs.readFileSync(f, 'utf8')
    const after = edit(before)
    fs.writeFileSync(f, after)
    if (/arkite-primary-probe|@container style/.test(after))
      throw new Error('ctrl still has the mechanism')
  }
  const out = await buildApp(app, {
    cssMinify: minify === 'none' ? false : minify,
    out: `out-${minify}`,
  })
  variants[tag] = out
}

const servers = {}
for (const [k, dir] of Object.entries(variants)) servers[k] = await serve(dir)
const browser = await launch('chromium')

async function measure(tag) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
  await page.goto(`http://127.0.0.1:${servers[tag].port}/index.html?page=perf`)
  await page.waitForFunction(() => window.__ready)
  const times = await page.evaluate(() => {
    const spans = document.querySelectorAll('span.bg-primary-hover')
    const last = spans[spans.length - 1]
    const html = document.documentElement
    const once = () => {
      const t0 = performance.now()
      html.classList.toggle('dark')
      getComputedStyle(last).backgroundColor
      document.body.offsetHeight
      return performance.now() - t0
    }
    for (let i = 0; i < 4; i++) once() // warm-up (even count: ends light)
    const ts = []
    for (let i = 0; i < 21; i++) ts.push(once())
    return { ts, n: document.body.getElementsByTagName('*').length }
  })
  await page.close()
  const sorted = [...times.ts].sort((a, b) => a - b)
  return { median: sorted[10], n: times.n, ts: times.ts.map((t) => +t.toFixed(2)) }
}

const out = { minify, rounds: [] }
for (let r = 0; r < rounds; r++) {
  const order = r % 2 ? ['cand', 'ctrl', 'v024'] : ['ctrl', 'cand', 'v024']
  const row = {}
  for (const tag of order) row[tag] = await measure(tag)
  row.ratio = +(row.cand.median / row.ctrl.median).toFixed(3)
  row.v024ratio = +(row.v024.median / row.ctrl.median).toFixed(3)
  out.rounds.push(row)
  console.log(
    `round ${r + 1} (${minify}): ctrl ${row.ctrl.median.toFixed(1)} ms, cand ${row.cand.median.toFixed(1)} ms, v024 ${row.v024.median.toFixed(1)} ms; cand/ctrl ${row.ratio}, v024/ctrl ${row.v024ratio}; elements in body ${row.cand.n}`
  )
}
const ratios = out.rounds.map((r) => r.ratio).sort((a, b) => a - b)
out.medianRatio = ratios[Math.floor(ratios.length / 2)]
console.log(
  `AC-10 median ratio (${minify}): ${out.medianRatio} (budget <= 6): ${out.medianRatio <= 6 ? 'PASS' : 'FAIL'}`
)
await browser.close()
for (const s of Object.values(servers)) s.server.close()
const file = opt('--out')
if (file) fs.writeFileSync(file, JSON.stringify(out, null, 1))
