// F-2 fix (revision 4), written by the developer before rewriting the docs:
// with a brand colour on --color-primary (on :root, or via Tailwind's
// `@theme { --color-primary: … }` in the consumer's CSS), does also setting
// --primary restore the normal darkening? Real pointer hover on the primary
// Button, default theme, light, three CSS minifiers.
//
//   node f2-remedy.mjs <consumer app dir made by makeApp()>
// e.g. the `app` path in builds.json from build.mjs. Builds
// <app>/f2-{app,app-theme}-{none,esbuild,lightningcss}/.
import fs from 'node:fs'
import path from 'node:path'
import { PAGE_HELPERS, buildApp, chromium, contrast, serve } from './lib.mjs'

const app = process.argv[2]
const css = {
  'app.css': "@import '@arkite-ui/core/styles.css';\n",
  'app-theme.css':
    "@import '@arkite-ui/core/styles.css';\n@theme {\n  --color-primary: #2563eb;\n}\n",
}
for (const [f, c] of Object.entries(css)) fs.writeFileSync(path.join(app, 'harness', f), c)
const outs = {}
for (const entry of ['app', 'app-theme'])
  for (const m of ['none', 'esbuild', 'lightningcss']) {
    const out = `f2-${entry}-${m}`
    await buildApp(app, { cssEntry: `${entry}.css`, cssMinify: m === 'none' ? false : m, out })
    outs[`${entry}-${m}`] = path.join(app, out)
  }
const BRAND = '#2563eb'
const HSL = '221 83% 53%'
const cases = [
  ['plain', 'only --color-primary (repro)', `:root{--color-primary:${BRAND}}`],
  [
    'plain',
    '--color-primary + --primary brand HSL',
    `:root{--color-primary:${BRAND};--primary:${HSL}}`,
  ],
  [
    'plain',
    '--color-primary + --primary 0 0% 0%',
    `:root{--color-primary:${BRAND};--primary:0 0% 0%}`,
  ],
  [
    'plain',
    '--color-primary + --primary 24 10% 14% (near soot)',
    `:root{--color-primary:${BRAND};--primary:24 10% 14%}`,
  ],
  [
    'plain',
    '--color-primary + --primary brand + hover=default formula',
    `:root{--color-primary:${BRAND};--primary:${HSL};--color-primary-hover:color-mix(in oklab, var(--color-primary) 88%, black)}`,
  ],
  [
    'plain',
    'only hover=default formula (limitation)',
    `:root{--color-primary:${BRAND};--color-primary-hover:color-mix(in oklab, var(--color-primary) 88%, black)}`,
  ],
  [
    'plain',
    'only hover=85% (distinct)',
    `:root{--color-primary:${BRAND};--color-primary-hover:color-mix(in oklab, var(--color-primary) 85%, black)}`,
  ],
  ['theme', '@theme --color-primary only (repro)', ''],
  ['theme', '@theme --color-primary + :root --primary brand HSL', `:root{--primary:${HSL}}`],
  ['theme', '@theme --color-primary + :root --primary 0 0% 0%', `:root{--primary:0 0% 0%}`],
]
const browser = await (await chromium()).launch()
const rows = []
for (const m of ['none', 'esbuild', 'lightningcss']) {
  for (const entry of ['app', 'app-theme']) {
    const { server, port } = await serve(outs[`${entry}-${m}`])
    for (const [kind, name, extra] of cases) {
      if ((kind === 'theme') !== (entry === 'app-theme')) continue
      const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } })
      const p = await ctx.newPage()
      await p.addInitScript(PAGE_HELPERS)
      await p.goto(`http://127.0.0.1:${port}/?page=hover&theme=default&mode=light`)
      await p.addStyleTag({ content: '*{transition:none!important}' + extra })
      await p.waitForTimeout(150)
      await p.locator('[data-acc="hv-primary"]').hover()
      const r = await p.evaluate((brand) => {
        const e = document.querySelector('[data-acc="hv-primary"]')
        const ref = (bg) => {
          const d = document.createElement('div')
          d.style.cssText = `width:2px;height:2px;background-color:${bg}`
          e.parentElement.appendChild(d)
          const v = window.__acc.rgba(getComputedStyle(d).backgroundColor)
          d.remove()
          return v
        }
        const cs = getComputedStyle(e)
        return {
          bg: window.__acc.rgba(cs.backgroundColor),
          fg: window.__acc.rgba(cs.color),
          darken: ref(`color-mix(in oklab, ${brand} 88%, black)`),
          lighten: ref(`color-mix(in oklab, ${brand} 88%, white)`),
          primary: getComputedStyle(document.documentElement)
            .getPropertyValue('--color-primary')
            .trim(),
          hovered: e.matches(':hover'),
        }
      }, BRAND)
      const same = (a, b) => a.slice(0, 3).every((v, i) => Math.abs(v - b[i]) <= 1)
      rows.push({
        minify: m,
        name,
        bg: r.bg.slice(0, 3),
        contrast: +contrast(r.bg, r.fg).toFixed(2),
        verdict: same(r.bg, r.darken) ? 'DARKEN' : same(r.bg, r.lighten) ? 'LIGHTEN' : 'OTHER',
        hovered: r.hovered,
      })
      await ctx.close()
    }
    server.close()
  }
}
await browser.close()
for (const o of rows)
  console.log(
    o.minify.padEnd(13),
    o.name.padEnd(58),
    JSON.stringify(o.bg).padEnd(14),
    String(o.contrast).padEnd(5),
    o.verdict,
    o.hovered
  )
