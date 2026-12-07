// hover-signals round-04 verifier: FIX-5 minimal reproduction.
// applyTheme(theme, document.body) / applyDarkTheme(theme, document.body) —
// <body> is "an element other than <html>", so rev 5 writes the three
// --color-primary* literals there: the primary Button paints the theme's fill,
// but <body> is never re-declared by the stylesheet's hover mechanism, so the
// hover stays the page's. Controls: the same theme on #root, and <body> with
// the three literals removed again (= what rev 4 / 0.24.0 left on <body>).
// round-05 (rev 6, AC-41): <body> is treated like <html>, so the four
// `..., body)` rows must now equal the page without the call ("no call" row):
// each line ends with `= page: yes|NO` and the run exits 1 on any NO.
//   node r04-body.mjs --work <dir> --engine chromium|webkit [--shots <dir>]
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, PAGE_HELPERS, contrast, launch, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const work = path.resolve(opt('--work'))
const engine = opt('--engine', 'chromium')
const shots = opt('--shots')
const builds = JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8')).cand
const { server, port } = await serve(builds['app-none'])
const url = `http://127.0.0.1:${port}/index.html?page=hover`

const PAGES = {
  'default light page': { dark: false, setup: '' },
  'lightening dark page (applyDarkTheme(createTheme #2563eb) on <html>)': {
    dark: true,
    setup: `A.applyDarkTheme(T('b-2563eb'));`,
  },
}
const CASES = [
  ['no call (page)', ''],
  ['applyDarkTheme(createTheme #2563eb, body)', `A.applyDarkTheme(T('b-2563eb'), document.body)`],
  ['applyDarkTheme(violet, body)', `A.applyDarkTheme(T('violet'), document.body)`],
  ['applyTheme(defaultTheme, body)', `A.applyTheme(A.defaultTheme, document.body)`],
  [
    'control: applyDarkTheme(violet, #root)',
    `A.applyDarkTheme(T('violet'), document.getElementById('root'))`,
  ],
  [
    'control: applyDarkTheme(violet, body) minus the three literals (= rev 4)',
    `A.applyDarkTheme(T('violet'), document.body); for (const k of ['--color-primary','--color-primary-foreground','--color-primary-hover-mix']) document.body.style.removeProperty(k)`,
  ],
]

const browser = await launch(engine)
const ctx = await browser.newContext({ viewport: { width: 900, height: 900 } })
const page = await ctx.newPage()
let bad = 0
for (const [pn, p] of Object.entries(PAGES)) {
  let pageRow = null
  for (const [cn, setup] of CASES) {
    await page.goto(url, { waitUntil: 'commit' })
    for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
      await new Promise((r) => setTimeout(r, 100))
    await page.evaluate(PAGE_HELPERS)
    if (p.dark) await page.evaluate(() => document.documentElement.classList.add('dark'))
    await page.evaluate(() => window.acc.render({}))
    await page.evaluate(
      ({ setup, nt }) => {
        const A = window.acc.ark
        const T = (n) =>
          n.startsWith('b-')
            ? A.createTheme({ name: 'b', primary: '#' + n.slice(2) })
            : A.themePresets[n]
        window.acc.addStyle(nt)
        new Function('A', 'T', setup)(A, T)
      },
      { setup: p.setup + setup, nt: NO_TRANSITIONS }
    )
    const sel = '[data-m="btn"]'
    const rest = await page.evaluate(
      (s) => getComputedStyle(document.querySelector(s)).backgroundColor,
      sel
    )
    await page.hover(sel)
    const hover = await page.evaluate(
      (s) => getComputedStyle(document.querySelector(s)).backgroundColor,
      sel
    )
    const fg = await page.evaluate((s) => getComputedStyle(document.querySelector(s)).color, sel)
    const [r8, h8, f8] = await page.evaluate(
      (cs) => cs.map((c) => window.__v.rgba(c)),
      [rest, hover, fg]
    )
    const row = JSON.stringify([rest, hover, fg])
    if (cn === 'no call (page)') pageRow = row
    const bodyCall = /, body\)$/.test(cn)
    const same = bodyCall ? (row === pageRow ? ' | = page: yes' : ' | = page: NO') : ''
    if (bodyCall && row !== pageRow) bad++
    const line = `${engine} | ${pn} | ${cn} | rest ${JSON.stringify(r8.slice(0, 3))} hover ${JSON.stringify(h8.slice(0, 3))} fg ${JSON.stringify(f8.slice(0, 3))} | fg/rest ${contrast(f8, r8).toFixed(2)} fg/hover ${contrast(f8, h8).toFixed(2)}${same}`
    console.log(line)
    if (shots && engine === 'chromium' && /violet, body\)$|#2563eb, body/.test(cn)) {
      const f = `r05-body-${p.dark ? 'lightening' : 'default'}-${cn.includes('violet') ? 'violet' : 'b2563eb'}-body-hover.png`
      await page.locator(sel).screenshot({ path: path.join(shots, f) })
    }
    await page.mouse.move(890, 890)
  }
}
await browser.close()
server.close()
process.exitCode = bad ? 1 : 0
