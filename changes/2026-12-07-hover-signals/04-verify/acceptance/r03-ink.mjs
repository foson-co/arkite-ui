// hover-signals round-03: MIGRATION/DESIGN claim that the ink spelled another
// way (`:root { --primary: 24deg 10% 13% }`) darkened in 0.24.0 and lightens
// in 0.25.0, white(-ish) primary-foreground at AA both ways.
//   node r03-ink.mjs --work <dir> --engine chromium|webkit
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, PAGE_HELPERS, contrast, launch, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const work = path.resolve(opt('--work'))
const engine = opt('--engine', 'chromium')
const all = JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8'))
const INK = 'hsl(24 10% 13%)'
const want = { base: 'darken', cand: 'lighten' }
const browser = await launch(engine)
const page = await (await browser.newContext({ viewport: { width: 900, height: 900 } })).newPage()
let bad = 0
for (const tag of ['base', 'cand']) {
  const { server, port } = await serve(all[tag]['app-none'])
  for (const spelling of ['24 10% 13%', '24deg 10% 13%']) {
    await page.goto(`http://127.0.0.1:${port}/index.html?page=hover`, { waitUntil: 'commit' })
    for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
      await new Promise((r) => setTimeout(r, 100))
    await page.evaluate(PAGE_HELPERS)
    await page.evaluate(() => window.acc.render({}))
    await page.evaluate(
      ([nt, sp]) => {
        window.acc.addStyle(nt)
        window.acc.addStyle(`:root { --primary: ${sp}; }`)
      },
      [NO_TRANSITIONS, spelling]
    )
    await page.hover('[data-m="btnPortal"]')
    const r = await page.evaluate((INK) => {
      const { q, ref, rgba } = window.__v
      const b = q('btnPortal')
      const s = getComputedStyle(b)
      return {
        hover: s.backgroundColor,
        fg: rgba(s.color),
        bg: rgba(s.backgroundColor),
        darken: ref(`color-mix(in oklab, ${INK} 88%, black)`),
        lighten: ref(`color-mix(in oklab, ${INK} 88%, white)`),
      }
    }, INK)
    await page.mouse.move(890, 890)
    const dir = r.hover === r.darken ? 'darken' : r.hover === r.lighten ? 'lighten' : 'other'
    const cr = +contrast(r.fg, r.bg).toFixed(2)
    const expectDir = spelling === '24 10% 13%' ? 'lighten' : want[tag]
    const ok = dir === expectDir && cr >= 4.5
    if (!ok) bad++
    console.log(
      `${ok ? 'PASS' : 'FAIL'} ${engine} ${tag === 'base' ? 'v0.24.0(c77bf1b)' : 'candidate'} --primary: ${spelling} -> ${dir} (want ${expectDir}) hover=${r.hover} fg=${JSON.stringify(r.fg)} contrast=${cr}`
    )
  }
  server.close()
}
await browser.close()
process.exit(bad ? 1 : 0)
