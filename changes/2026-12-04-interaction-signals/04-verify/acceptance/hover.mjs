// AC-11, AC-12, AC-14, AC-15, AC-16, AC-17 (behaviour), AC-34, AC-46 — primary
// hover, candidate vs soot baseline (origin/main), compared verbatim.
//
// For every build path x scenario x mode, in both packages:
//   deep      computed background-color of a `bg-primary-hover` element deep in the app
//   portal    same, on an element appended directly to <body>
//   var       --color-primary-hover as read on the deep element
//   hover     real pointer over a primary Button: background-color, opacity
//   dhover    real pointer over a destructive Button
//   nested    `bg-primary-hover` inside a nested `.dark` subtree, and its Button hover
//   rest      primary Button at rest
//   bodyPrimary  --primary as computed on <body>
// Then: candidate must equal soot verbatim unless bodyPrimary is exactly
// "24 10% 13%" with no consumer hover override (AC-11); there it must be the
// lightened colour [59,55,52] +-1 with ratio >= 1.3 and text >= 4.5 (AC-12).
//
//   node hover.mjs --builds <work>/builds.json [--paths none,esbuild,lightningcss,next] [--out f]
import fs from 'node:fs'
import { PAGE_HELPERS, chromium, contrast, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const builds = JSON.parse(fs.readFileSync(opt('--builds'), 'utf8'))
const paths = (opt('--paths') ?? 'none,esbuild,lightningcss,next').split(',')
const candKey = opt('--cand-key') // e.g. a simulated build directory key
const out = opt('--out')

const HEXES = [
  '2563eb',
  '4263EB',
  '10b981',
  '635bff',
  '24201e',
  '231f1d',
  '1c1917',
  'e11d48',
  '000000',
  'ffffff',
  '3d3530',
]
const SC = [
  { theme: 'default' },
  { theme: 'violet', css: 'app-violet' },
  ...['violet', 'neutral', 'ocean', 'forest', 'default'].map((t) => ({
    scenario: `applyTheme:${t}`,
  })),
  ...['violet', 'neutral', 'ocean', 'forest', 'default'].map((t) => ({
    scenario: `themeToCSS:${t}`,
  })),
  ...HEXES.map((h) => ({ scenario: `themeFileToCSS:${h}` })),
  ...HEXES.map((h) => ({ theme: `brand-${h}` })),
  { scenario: 'applyThemeBody:violet' },
  { scenario: 'darkBody', modes: ['light'] },
  { scenario: 'rootHover', override: true },
  { scenario: 'rootHover', css: 'app-violet', override: true },
  { scenario: 'bodyHover', override: true, info: true },
  ...[
    '24 10% 13%',
    '24  10%  13%',
    ' 24 10% 13%',
    '24 10% 13% ',
    '24deg 10% 13%',
    '24.0 10% 13%',
    '24 10% 13.0%',
    '24 10% 13.4%',
    '24 10% 14%',
    '25 10% 13%',
    '24 11% 13%',
    '24 10% 13% / 1',
  ].map((v) => ({ scenario: `primaryRaw:${encodeURIComponent(v)}`, modes: ['light'] })),
  ...['#2563eb', 'hsl(221 83% 53%)', 'oklch(0.55 0.2 260)'].map((v) => ({
    scenario: `colorPrimaryRoot:${encodeURIComponent(v)}`,
    modes: ['light'],
    info: true,
  })),
]

const NO_TRANSITION = '*,*::before,*::after{transition:none!important;animation:none!important}'

async function measure(page) {
  return page.evaluate(() => {
    const A = window.__acc
    const q = (s) => document.querySelector(`[data-acc="${s}"]`)
    const portal = document.createElement('div')
    portal.className = 'bg-primary-hover h-4 w-4'
    document.body.appendChild(portal)
    const htmlChild = document.createElement('div')
    htmlChild.className = 'bg-primary-hover h-4 w-4'
    document.documentElement.appendChild(htmlChild)
    const r = {
      bodyPrimary: A.v('--primary', document.body),
      deep: getComputedStyle(q('hv-deep')).backgroundColor,
      portal: getComputedStyle(portal).backgroundColor,
      htmlChild: getComputedStyle(htmlChild).backgroundColor,
      var: getComputedStyle(q('hv-deep')).getPropertyValue('--color-primary-hover').trim(),
      nested: getComputedStyle(q('hv-nested-dark')).backgroundColor,
      rest: getComputedStyle(q('hv-primary')).backgroundColor,
      fg: getComputedStyle(q('hv-primary')).color,
    }
    portal.remove()
    htmlChild.remove()
    return r
  })
}

async function hoverOf(page, acc) {
  const el = page.locator(`[data-acc="${acc}"]`)
  await el.hover()
  return page.evaluate((acc) => {
    const e = document.querySelector(`[data-acc="${acc}"]`)
    const cs = getComputedStyle(e)
    return { bg: cs.backgroundColor, opacity: cs.opacity, hovered: e.matches(':hover') }
  }, acc)
}

const browser = await (await chromium()).launch()
const rows = []
for (const p of paths) {
  const servers = {}
  for (const pkg of ['candidate', 'soot']) {
    for (const css of ['app', 'app-violet']) {
      const key =
        pkg === 'candidate' && candKey
          ? `${candKey}${css === 'app' ? '' : '-violet'}`
          : `${css}-${p}`
      const dir = builds[pkg][key]
      if (!dir) throw new Error(`no build ${pkg} ${key}`)
      servers[`${pkg}/${css}`] = await serve(dir)
    }
  }
  for (const sc of SC) {
    for (const mode of sc.modes ?? ['light', 'dark']) {
      const got = {}
      for (const pkg of ['candidate', 'soot']) {
        const { port } = servers[`${pkg}/${sc.css ?? 'app'}`]
        const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } })
        const page = await ctx.newPage()
        await page.addInitScript(PAGE_HELPERS)
        const qs = new URLSearchParams({ page: 'hover', theme: sc.theme ?? 'default', mode })
        if (sc.scenario) qs.set('scenario', sc.scenario)
        const errs = []
        page.on('pageerror', (e) => errs.push(e.message))
        await page.goto(`http://127.0.0.1:${port}/?${qs}`)
        try {
          await page.waitForSelector('[data-acc="hv-deep"]', { timeout: 5000 })
        } catch {
          throw new Error(`${pkg} ${qs} did not render: ${errs.join(' | ')}`)
        }
        await page.addStyleTag({ content: NO_TRANSITION })
        await page.waitForTimeout(50)
        const m = await measure(page)
        m.hover = await hoverOf(page, 'hv-primary')
        m.dhover = await hoverOf(page, 'hv-destructive')
        m.nestedHover = await hoverOf(page, 'hv-nested-dark-btn')
        m.rgb = await page.evaluate(
          (cs) => cs.map((c) => window.__acc.rgba(c)),
          [m.rest, m.hover.bg, m.fg, m.dhover.bg]
        )
        got[pkg] = m
        await ctx.close()
      }
      const c = got.candidate
      const s = got.soot
      const fields = ['deep', 'portal', 'htmlChild', 'var', 'nested', 'rest']
      const diffs = fields.filter((f) => c[f] !== s[f])
      if (c.hover.bg !== s.hover.bg) diffs.push('hover')
      if (c.dhover.bg !== s.dhover.bg) diffs.push('dhover')
      if (c.nestedHover.bg !== s.nestedHover.bg) diffs.push('nestedHover')
      const isSoot = c.bodyPrimary === '24 10% 13%' && !sc.override
      const [rest, hov, fg] = c.rgb
      // "亮度比" in the Proposal = the WCAG contrast formula applied to the two fills.
      const ratio = contrast(hov, rest)
      const row = {
        path: p,
        scenario: sc.scenario ?? sc.theme,
        css: sc.css ?? 'app',
        mode,
        bodyPrimary: c.bodyPrimary,
        diffs,
        cand: {
          hover: c.hover.bg,
          deep: c.deep,
          portal: c.portal,
          var: c.var,
          opacity: c.hover.opacity,
        },
        soot: { hover: s.hover.bg, deep: s.deep },
        hoverRgb: hov,
        ratio: +ratio.toFixed(3),
        textOnHover: +contrast(fg, hov).toFixed(2),
        hovered: c.hover.hovered && s.hover.hovered,
        info: !!sc.info,
      }
      const verdict = []
      if (!row.hovered) verdict.push('pointer did not hover')
      if (c.hover.opacity !== '1' || c.dhover.opacity !== '1') verdict.push('AC-15 opacity')
      if (c.rgb[1][3] !== undefined && c.rgb[1][3] < 1) verdict.push('AC-15 alpha')
      if (!isSoot && diffs.length) verdict.push(`AC-11 differs: ${diffs.join(',')}`)
      if (isSoot) {
        if (!diffs.includes('hover')) verdict.push('AC-12 not lightened')
        const ok = [59, 55, 52].every((v, i) => Math.abs(hov[i] - v) <= 1)
        if (!ok) verdict.push(`AC-12 rgb ${hov}`)
        if (row.ratio < 1.3) verdict.push(`AC-12 ratio ${row.ratio}`)
        if (row.textOnHover < 4.5) verdict.push(`AC-12 text ${row.textOnHover}`)
      }
      row.verdict = verdict
      rows.push(row)
      if (verdict.length && !sc.info)
        console.error(`[hover] ${p} ${row.scenario} ${mode}: ${verdict.join(' | ')}`)
    }
  }
  for (const s of Object.values(servers)) s.server.close()
}
await browser.close()

const fails = rows.filter((r) => r.verdict.length && !r.info)
const lightened = rows.filter((r) => r.diffs.includes('hover'))
console.log(
  JSON.stringify(
    {
      rows: rows.length,
      fails: fails.length,
      lightenedScenarios: [
        ...new Set(lightened.map((r) => `${r.path}:${r.scenario}:${r.mode}:${r.bodyPrimary}`)),
      ],
      info: rows
        .filter((r) => r.info)
        .map((r) => ({
          path: r.path,
          s: r.scenario,
          mode: r.mode,
          diffs: r.diffs,
          cand: r.cand.hover,
          soot: r.soot.hover,
        })),
    },
    null,
    1
  )
)
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1))
process.exitCode = fails.length ? 1 : 0
