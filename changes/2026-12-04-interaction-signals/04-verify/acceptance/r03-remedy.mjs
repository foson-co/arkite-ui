// Round-03 independent verifier (F-2 re-check). Not the builder's f2-remedy.mjs.
//
// The consumer CSS is compiled INTO each build (not injected at runtime), so
// every minifier sees the consumer's `--primary` / `--color-primary` / hover
// declarations as well as the library's style() condition. Real pointer hover
// on the primary Button, default theme.
//
//   node r03-remedy.mjs <candidate.tgz> <soot.tgz> <work dir> [--paths none,esbuild,lightningcss,next]
//
// Writes <work>/r03-rows.json and prints a table. Classification is against
// colours resolved in the same page: DARKEN = color-mix(in oklab, X 88%, black),
// LIGHTEN = color-mix(in oklab, X 88%, white), where X is the resting fill.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { HERE, PAGE_HELPERS, buildApp, chromium, contrast, makeApp, serve } from './lib.mjs'

const [candTgz, sootTgz, workArg] = process.argv.slice(2)
const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const PATHS = (opt('--paths') ?? 'none,esbuild,lightningcss,next').split(',')
const work = path.resolve(workArg)
fs.mkdirSync(work, { recursive: true })

// ---- brand colours and their HSL channels (standard rounding, as a converter gives)
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    h *= 60
  }
  return { h, s: s * 100, l: l * 100 }
}
const chan = (hex) => {
  const { h, s, l } = hexToHsl(hex)
  return `${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`
}
const BRANDS = {
  blue: '#2563eb', // the docs' example
  amber: '#fbbf24', // light brand
  emerald: '#10b981', // light-ish brand named in the docs
  gray: '#6b7280', // mid gray
  nearSoot: '#24201d', // the default ink's own sRGB; rounds to 26 11% 13% (no 8-bit hex rounds to 24 10% 13%)
  nearSoot2: '#2a2420', // close to the ink but rounds elsewhere
}
for (const [k, hex] of Object.entries(BRANDS)) console.log(k, hex, chan(hex))

// ---- consumer stylesheets. IMPORT is always first (CSS requires it).
const IMPORT = "@import '@arkite-ui/core/styles.css';\n"
const brandCases = []
for (const [bk, hex] of Object.entries(BRANDS)) {
  const h = chan(hex)
  brandCases.push(
    [`${bk}/repro-root-only`, IMPORT + `:root { --color-primary: ${hex}; }\n`],
    [`${bk}/remedy-root`, IMPORT + `:root { --color-primary: ${hex}; --primary: ${h}; }\n`],
    [
      `${bk}/remedy-theme+root`,
      IMPORT + `@theme { --color-primary: ${hex}; }\n:root { --primary: ${h}; }\n`,
    ],
    [`${bk}/primary-only`, IMPORT + `:root { --primary: ${h}; }\n`]
  )
}
const H = chan(BRANDS.blue)
const B = BRANDS.blue
const adversarial = [
  ['adv/commas', IMPORT + `:root { --color-primary: ${B}; --primary: 221, 83%, 53%; }\n`],
  ['adv/decimals', IMPORT + `:root { --color-primary: ${B}; --primary: 221.2 83.2% 53.3%; }\n`],
  ['adv/deg', IMPORT + `:root { --color-primary: ${B}; --primary: 221deg 83% 53%; }\n`],
  ['adv/extra-space', IMPORT + `:root { --color-primary: ${B}; --primary:   221   83%  53% ; }\n`],
  ['adv/both-in-@theme', IMPORT + `@theme { --color-primary: ${B}; --primary: ${H}; }\n`],
  [
    'adv/@layer-base',
    IMPORT + `@layer base { :root { --color-primary: ${B}; --primary: ${H}; } }\n`,
  ],
  [
    'adv/primary-in-.dark-only',
    IMPORT + `:root { --color-primary: ${B}; }\n.dark { --primary: ${H}; }\n`,
  ],
  ['adv/on-body', IMPORT + `body { --color-primary: ${B}; --primary: ${H}; }\n`],
  ['adv/on-html', IMPORT + `html { --color-primary: ${B}; --primary: ${H}; }\n`],
  ['adv/before-styles', "@import './r03-brand-before.css';\n" + IMPORT],
  [
    'adv/soot-channels-literal',
    IMPORT + `:root { --color-primary: ${B}; --primary: 24 10% 13%; }\n`,
  ],
]
// AC-16 (rev 4) on every build path.
const ac16 = [
  ['ac16/none', IMPORT],
  ['ac16/root-rgb', IMPORT + ':root { --color-primary-hover: rgb(200, 30, 30); }\n'],
  [
    'ac16/root-85',
    IMPORT +
      ':root { --color-primary-hover: color-mix(in oklab, var(--color-primary) 85%, black); }\n',
  ],
  ['ac16/root-hex', IMPORT + ':root { --color-primary-hover: #1d4ed8; }\n'],
  [
    'ac16/root-default-formula',
    IMPORT +
      ':root { --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black); }\n',
  ],
  [
    'ac16/root-default-formula-88.0',
    IMPORT +
      ':root { --color-primary-hover: color-mix(in oklab, var(--color-primary) 88.0%, black); }\n',
  ],
  ['ac16/body-rgb', IMPORT + 'body { --color-primary-hover: rgb(200, 30, 30); }\n'],
  ['ac16/deeper-rgb', IMPORT + '#root { --color-primary-hover: rgb(200, 30, 30); }\n'],
  [
    'ac16/brand-root+85',
    IMPORT +
      `:root { --color-primary: ${B}; --color-primary-hover: color-mix(in oklab, var(--color-primary) 85%, black); }\n`,
  ],
  [
    'ac16/brand-root+default-formula',
    IMPORT +
      `:root { --color-primary: ${B}; --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black); }\n`,
  ],
  [
    'ac16/brand-remedy+default-formula',
    IMPORT +
      `:root { --color-primary: ${B}; --primary: ${H}; --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black); }\n`,
  ],
]
const CASES = [...brandCases, ...adversarial, ...ac16]
const MODES = { 'blue/remedy-root': ['light', 'dark'], 'blue/remedy-theme+root': ['light', 'dark'] }

// ---- build
const apps = { candidate: makeApp(path.resolve(candTgz), 'r03c', work) }
if (sootTgz && sootTgz !== '-') apps.soot = makeApp(path.resolve(sootTgz), 'r03s', work)
const builds = []
for (const [pkg, app] of Object.entries(apps)) {
  fs.writeFileSync(
    path.join(app, 'harness', 'r03-brand-before.css'),
    `:root { --color-primary: ${B}; --primary: ${H}; }\n`
  )
  // soot (baseline) only needs the main remedy rows, one path.
  const cases = pkg === 'soot' ? CASES.filter(([k]) => /\/(remedy-|repro)/.test(k)) : CASES
  const paths = pkg === 'soot' ? ['none'] : PATHS
  for (const [key, css] of cases) {
    const file = `r03-${key.replace(/[^a-z0-9]+/gi, '_')}.css`
    fs.writeFileSync(path.join(app, 'harness', file), css)
    let viteOut
    for (const p of paths) {
      if (p === 'next') continue
      const out = `o-${file.replace('.css', '')}-${p}`
      await buildApp(app, { cssEntry: file, cssMinify: p === 'none' ? false : p, out })
      viteOut = path.join(app, out)
      builds.push({ pkg, key, path: p, dir: viteOut })
    }
    if (paths.includes('next')) {
      const dest = path.join(app, `o-${file.replace('.css', '')}-next`)
      execFileSync('node', [path.join(HERE, 'next-css.cjs'), app, viteOut, dest, file], {
        stdio: ['ignore', 'pipe', 'inherit'],
      })
      builds.push({ pkg, key, path: 'next', dir: dest })
    }
  }
}
console.log(`built ${builds.length}`)

// ---- measure
const browser = await (await chromium()).launch()
const rows = []
for (const b of builds) {
  const { server, port } = await serve(b.dir)
  for (const mode of MODES[b.key] ?? ['light']) {
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } })
    const p = await ctx.newPage()
    await p.addInitScript(PAGE_HELPERS)
    await p.goto(`http://127.0.0.1:${port}/?page=hover&theme=default&mode=${mode}`)
    await p.addStyleTag({ content: '*{transition:none!important}' })
    const btn = p.locator('[data-acc="hv-primary"]')
    await btn.waitFor()
    await p.mouse.move(990, 690)
    await p.waitForTimeout(50)
    const rest = await p.evaluate(() => {
      const e = document.querySelector('[data-acc="hv-primary"]')
      return window.__acc.rgba(getComputedStyle(e).backgroundColor)
    })
    await btn.hover()
    await p.waitForTimeout(50)
    const r = await p.evaluate((restRgb) => {
      const e = document.querySelector('[data-acc="hv-primary"]')
      const cs = getComputedStyle(e)
      const x = `rgb(${restRgb[0]}, ${restRgb[1]}, ${restRgb[2]})`
      const mk = (bg) => {
        const d = document.createElement('div')
        d.style.backgroundColor = bg
        document.body.appendChild(d)
        const v = window.__acc.rgba(getComputedStyle(d).backgroundColor)
        d.remove()
        return v
      }
      return {
        hovered: e.matches(':hover'),
        bg: window.__acc.rgba(cs.backgroundColor),
        fg: window.__acc.rgba(cs.color),
        darken: mk(`color-mix(in oklab, ${x} 88%, black)`),
        lighten: mk(`color-mix(in oklab, ${x} 88%, white)`),
        primaryOnBody: getComputedStyle(document.body).getPropertyValue('--primary').trim(),
      }
    }, rest)
    const eq = (a, c) => a.slice(0, 3).every((v, i) => Math.abs(v - c[i]) <= 1)
    const cls = eq(r.bg, r.darken) ? 'DARKEN' : eq(r.bg, r.lighten) ? 'LIGHTEN' : 'OTHER'
    rows.push({
      pkg: b.pkg,
      key: b.key,
      path: b.path,
      mode,
      hovered: r.hovered,
      rest: rest.slice(0, 3),
      hover: r.bg.slice(0, 3),
      cls,
      cHover: +contrast(r.bg, r.fg).toFixed(2),
      cRest: +contrast(rest, r.fg).toFixed(2),
      primaryOnBody: r.primaryOnBody,
    })
    await ctx.close()
  }
  server.close()
}
await browser.close()
fs.writeFileSync(path.join(work, 'r03-rows.json'), JSON.stringify(rows, null, 2))
for (const o of rows)
  console.log(
    [o.pkg, o.path, o.mode, o.key].join(' ').padEnd(64),
    JSON.stringify(o.rest).padEnd(14),
    JSON.stringify(o.hover).padEnd(14),
    o.cls.padEnd(8),
    String(o.cRest).padEnd(6),
    String(o.cHover).padEnd(6),
    o.hovered,
    o.primaryOnBody
  )
