// Round-02 (F-2): does a consumer's `:root { --color-primary-hover }` win
// (AC-16, and the workaround DESIGN.md / MIGRATION.md / changeset /
// ThemeSystem.mdx give for brand colours set on `--color-primary`)?
// Real pointer hover on the primary Button, default theme, light; candidate
// and soot baseline.
//
//   node r02-hover-override.mjs <work>/builds.json [scenario]
//   scenario e.g. colorPrimaryRoot:%232563eb (brand colour on --color-primary)
import fs from 'node:fs'
import { PAGE_HELPERS, chromium, contrast, serve } from './lib.mjs'

const builds = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const scenario = process.argv[3] ? `&scenario=${process.argv[3]}` : ''
const browser = await (await chromium()).launch()
const out = []
for (const pkg of ['candidate', 'soot']) {
  const { server, port } = await serve(builds[pkg]['app-none'])
  for (const [name, extra] of [
    ['no hover override', ''],
    ...[
      'color-mix(in oklab, var(--color-primary) 88%, black)',
      'color-mix(in oklab, var(--color-primary) 85%, black)',
      'color-mix(in oklab, #2563eb 88%, black)',
      '#1d4ed8',
      'rgb(200, 30, 30)',
    ].map((v) => [`:root hover = ${v}`, `:root { --color-primary-hover: ${v}; }`]),
    [
      '@layer-free :root both',
      ':root { --color-primary: #2563eb; --color-primary-hover: #1d4ed8; }',
    ],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } })
    const p = await ctx.newPage()
    await p.addInitScript(PAGE_HELPERS)
    await p.goto(`http://127.0.0.1:${port}/?page=hover&theme=default&mode=light${scenario}`)
    await p.addStyleTag({ content: '*{transition:none!important}' + extra })
    await p.waitForTimeout(150)
    await p.locator('[data-acc="hv-primary"]').hover()
    const r = await p.evaluate(() => {
      const e = document.querySelector('[data-acc="hv-primary"]')
      const cs = getComputedStyle(e)
      return {
        bg: window.__acc.rgba(cs.backgroundColor),
        fg: window.__acc.rgba(cs.color),
        hovered: e.matches(':hover'),
      }
    })
    out.push({ pkg, name, ...r, contrast: +contrast(r.bg, r.fg).toFixed(2) })
    await ctx.close()
  }
  server.close()
}
await browser.close()
for (const o of out)
  console.log(o.pkg.padEnd(10), o.name.padEnd(70), JSON.stringify(o.bg), o.contrast, o.hovered)
