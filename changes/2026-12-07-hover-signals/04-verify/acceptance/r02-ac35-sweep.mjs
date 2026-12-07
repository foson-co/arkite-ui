// hover-signals round-02: AC-35 exhaustive sweep (Chromium).
// For every three-digit hex, the page (<html> without .dark) gets
// themeFileToCSS({ primary }) as an unlayered <style> after styles.css. Every
// element of the .dark subtrees (the .dark elements themselves, deep
// descendants, a .dark inside a .dark) must show the same computed
// bg-primary-hover as the <body> direct child, and so must a primary Button
// inside the double .dark under the real pointer (the pointer stays on it, so
// its :hover is live while the theme changes). --color-primary-foreground on
// the nested hover must be >= 4.5: computed on the oklab() string before 8-bit
// rounding (the precision contrast.ts guarantees, AC-13) and, for the record,
// on the 8-bit pixel too.
//   node r02-ac35-sweep.mjs --work <dir> [--tag cand] [--out <json>]
// Exit 1 when any input differs or falls below 4.5 (pre-rounding).
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, PAGE_HELPERS, contrast, launch, luminance, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const work = path.resolve(opt('--work'))
const tag = opt('--tag', 'cand')
const builds = JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8'))[tag]
const { server, port } = await serve(builds['app-none'])
const browser = await launch('chromium')
const page = await browser.newPage({ viewport: { width: 900, height: 900 } })
await page.goto(`http://127.0.0.1:${port}/index.html?page=hover`)
await page.waitForFunction(() => window.__ready)
await page.evaluate(PAGE_HELPERS)
await page.evaluate((nt) => {
  window.acc.render({})
  window.acc.addStyle(nt)
  const s = document.createElement('style')
  s.id = 'theme'
  document.head.appendChild(s)
}, NO_TRANSITIONS)
await page.hover('[data-m="btnDk2"]')

// independent oklab -> linear sRGB -> WCAG luminance (no rounding)
function oklabLum(str) {
  const m = str.match(/^oklab\(([-\d.e]+) ([-\d.e]+) ([-\d.e]+)\)$/)
  if (!m) return null
  const [L, a, b] = m.slice(1).map(Number)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const c = (v) => Math.min(1, Math.max(0, v))
  return (
    0.2126 * c(4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s) +
    0.7152 * c(-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s) +
    0.0722 * c(-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s)
  )
}

const POS = ['nestedDark', 'dk0', 'dk1', 'dk2', 'dk3']
const rows = []
let differ = 0
let belowPre = 0
let below8 = 0
for (let i = 0; i < 4096; i++) {
  const hex = '#' + i.toString(16).padStart(3, '0')
  const r = await page.evaluate(
    ({ hex, POS }) => {
      const A = window.acc.ark
      document.getElementById('theme').textContent = A.themeFileToCSS({ primary: hex })
      const { q, rgba } = window.__v
      const bg = (m) => getComputedStyle(q(m)).backgroundColor
      const out = { hex, top: bg('bodyChild'), pos: {} }
      for (const m of POS) out.pos[m] = bg(m)
      const btn = q('btnDk2')
      out.btn = getComputedStyle(btn).backgroundColor
      out.fg = rgba(getComputedStyle(btn).color)
      out.btn8 = rgba(out.btn)
      out.hoverMatches = btn.matches(':hover')
      return out
    },
    { hex, POS }
  )
  const diffs = [...POS.filter((m) => r.pos[m] !== r.top), ...(r.btn !== r.top ? ['btn'] : [])]
  if (!r.hoverMatches) diffs.push('pointer-not-hovering')
  const fgL = luminance(r.fg)
  const lPre = oklabLum(r.btn)
  const crPre = (Math.max(fgL, lPre) + 0.05) / (Math.min(fgL, lPre) + 0.05)
  const cr8 = contrast(r.fg, r.btn8)
  if (diffs.length) differ++
  if (!(crPre >= 4.5)) belowPre++
  if (cr8 < 4.5) below8++
  rows.push({ hex, top: r.top, diffs, crPre: +crPre.toFixed(4), cr8: +cr8.toFixed(3) })
}
await browser.close()
server.close()
const out = opt('--out')
if (out) fs.writeFileSync(out, JSON.stringify(rows))
const min = rows.reduce((a, b) => (b.crPre < a.crPre ? b : a))
console.log(
  `${tag} AC-35 sweep: ${4096 - differ}/4096 inputs with every nested .dark position (5 spans + real-pointer Button in .dark>.dark) = <body> child; ` +
    `pre-rounding contrast < 4.5: ${belowPre} (min ${min.crPre} at ${min.hex}); 8-bit contrast < 4.5: ${below8}` +
    (below8
      ? ` (${rows
          .filter((r) => r.cr8 < 4.5)
          .map((r) => `${r.hex} ${r.cr8}`)
          .join(', ')})`
      : '')
)
for (const r of rows.filter((r) => r.diffs.length).slice(0, 8))
  console.log('  DIFF', r.hex, r.diffs.join(','), r.top)
process.exitCode = differ || belowPre ? 1 : 0
