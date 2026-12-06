// Rev-5 prototype: candidate tarball, consumer CSS compiled into each build, real pointer hover.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
// Builder's prototype for revision 5 (F-3 / #18). Not an acceptance test.
//   node r05-proto.mjs <candidate.tgz> <work dir> [none,esbuild,lightningcss,next]
const { HERE, PAGE_HELPERS, buildApp, chromium, contrast, makeApp, serve } =
  await import('./lib.mjs')
const [tgz, workArg, pathsArg = 'none,esbuild,lightningcss,next'] = process.argv.slice(2)
const PATHS = pathsArg.split(',')
const work = path.resolve(workArg)
fs.mkdirSync(work, { recursive: true })
const IMPORT = "@import '@arkite-ui/core/styles.css';\n"
const B = '#2563eb',
  H = '221 83% 53%',
  NS = '#24201d'
const L = ['light'],
  LD = ['light', 'dark']
const v = (theme, modes, scenario = '') => modes.map((mode) => ({ theme, mode, scenario }))
const PRESETS = [
  ...v('default', ['light'], ''),
  ...v('default', ['dark']),
  ...['neutral', 'ocean', 'forest', 'violet', 'brand-2563eb', 'brand-10b981', 'default'].flatMap(
    (t) => v(t, LD)
  ),
  ...v('default', LD, 'themeToCSS:violet'),
  ...v('default', LD, 'themeToCSS:brand-2563eb'),
  ...v('default', LD, 'themeFileToCSS:2563eb'),
  ...v('default', L, 'applyThemeBody:violet'),
  ...v('default', L, 'darkBody'),
]
const CASES = [
  ['base', 'app.css', null, PRESETS],
  ['violet.css', 'app-violet.css', null, v('violet', LD)],
  ['cp-only/:root', null, IMPORT + `:root { --color-primary: ${B}; }\n`, v('default', L)],
  ['cp-only/@theme', null, IMPORT + `@theme { --color-primary: ${B}; }\n`, v('default', L)],
  [
    'cp-only/@layer-base',
    null,
    IMPORT + `@layer base { :root { --color-primary: ${B}; } }\n`,
    v('default', L),
  ],
  ['cp-only/before', null, "@import './p-before-cp.css';\n" + IMPORT, v('default', L)],
  ['cp-only/body', null, IMPORT + `body { --color-primary: ${B}; }\n`, v('default', L)],
  ['cp-only/html', null, IMPORT + `html { --color-primary: ${B}; }\n`, v('default', L)],
  ['cp-only/nearSoot', null, IMPORT + `:root { --color-primary: ${NS}; }\n`, v('default', L)],
  [
    'cp-only/literal-ink-hsl',
    null,
    IMPORT + `:root { --color-primary: hsl(24 10% 13%); }\n`,
    v('default', L),
  ],
  [
    'both/:root',
    null,
    IMPORT + `:root { --color-primary: ${B}; --primary: ${H}; }\n`,
    v('default', LD),
  ],
  [
    'both/@theme',
    null,
    IMPORT + `@theme { --color-primary: ${B}; --primary: ${H}; }\n`,
    v('default', LD),
  ],
  [
    'both/@layer-base',
    null,
    IMPORT + `@layer base { :root { --color-primary: ${B}; --primary: ${H}; } }\n`,
    v('default', LD),
  ],
  ['both/before', null, "@import './p-before-both.css';\n" + IMPORT, v('default', L)],
  [
    'both/soot-literal',
    null,
    IMPORT + `:root { --color-primary: ${B}; --primary: 24 10% 13%; }\n`,
    v('default', L),
  ],
  ['p-only/:root', null, IMPORT + `:root { --primary: ${H}; }\n`, v('default', L)],
  [
    'ac16/rgb',
    null,
    IMPORT + ':root { --color-primary-hover: rgb(200, 30, 30); }\n',
    v('default', L),
  ],
  ['ac16/hex', null, IMPORT + ':root { --color-primary-hover: #1d4ed8; }\n', v('default', L)],
  [
    'ac16/85',
    null,
    IMPORT +
      ':root { --color-primary-hover: color-mix(in oklab, var(--color-primary) 85%, black); }\n',
    v('default', L),
  ],
  [
    'ac16/88-default-ink',
    null,
    IMPORT +
      ':root { --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black); }\n',
    v('default', L),
  ],
  [
    'ac16/brand+85',
    null,
    IMPORT +
      `:root { --color-primary: ${B}; --color-primary-hover: color-mix(in oklab, var(--color-primary) 85%, black); }\n`,
    v('default', L),
  ],
  [
    'ac16/brand+88',
    null,
    IMPORT +
      `:root { --color-primary: ${B}; --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black); }\n`,
    v('default', L),
  ],
  [
    'ac16/body-rgb',
    null,
    IMPORT + 'body { --color-primary-hover: rgb(200, 30, 30); }\n',
    v('default', L),
  ],
  [
    'ac16/deeper-rgb',
    null,
    IMPORT + '#root { --color-primary-hover: rgb(200, 30, 30); }\n',
    v('default', L),
  ],
]
const app = makeApp(path.resolve(tgz), 'r05', work)
fs.writeFileSync(path.join(app, 'harness', 'p-before-cp.css'), `:root { --color-primary: ${B}; }\n`)
fs.writeFileSync(
  path.join(app, 'harness', 'p-before-both.css'),
  `:root { --color-primary: ${B}; --primary: ${H}; }\n`
)
const builds = []
for (const [key, entry, css, variants] of CASES) {
  let file = entry
  if (!file) {
    file = `p-${key.replace(/[^a-z0-9]+/gi, '_')}.css`
    fs.writeFileSync(path.join(app, 'harness', file), css)
  }
  let viteOut
  for (const p of PATHS) {
    if (p === 'next') continue
    const out = `o-${file.replace('.css', '')}-${p}`
    await buildApp(app, { cssEntry: file, cssMinify: p === 'none' ? false : p, out })
    viteOut = path.join(app, out)
    builds.push({ key, path: p, dir: viteOut, variants })
  }
  if (PATHS.includes('next')) {
    const dest = path.join(app, `o-${file.replace('.css', '')}-next`)
    execFileSync('node', [path.join(HERE, 'next-css.cjs'), app, viteOut, dest, file], {
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    builds.push({ key, path: 'next', dir: dest, variants })
  }
}
console.error(`built ${builds.length}`)
const browser = await (await chromium()).launch()
const rows = []
for (const b of builds) {
  const { server, port } = await serve(b.dir)
  for (const { theme, mode, scenario } of b.variants) {
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } })
    const p = await ctx.newPage()
    await p.addInitScript(PAGE_HELPERS)
    await p.goto(
      `http://127.0.0.1:${port}/?page=hover&theme=${theme}&mode=${mode}&scenario=${encodeURIComponent(scenario)}`
    )
    await p.addStyleTag({ content: '*{transition:none!important}' })
    const btn = p.locator('[data-acc="hv-primary"]')
    await btn.waitFor()
    await p.mouse.move(990, 690)
    await p.waitForTimeout(50)
    const rest = await p.evaluate(() =>
      window.__acc.rgba(
        getComputedStyle(document.querySelector('[data-acc="hv-primary"]')).backgroundColor
      )
    )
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
        mix85: mk(`color-mix(in oklab, ${x} 85%, black)`),
        primaryOnBody: getComputedStyle(document.body).getPropertyValue('--primary').trim(),
        probe: getComputedStyle(document.body).getPropertyValue('--arkite-primary-probe').trim(),
      }
    }, rest)
    const eq = (a, c) => a.slice(0, 3).every((v, i) => Math.abs(v - c[i]) <= 1)
    const cls = eq(r.bg, r.darken)
      ? 'DARKEN'
      : eq(r.bg, r.lighten)
        ? 'LIGHTEN'
        : eq(r.bg, r.mix85)
          ? 'MIX85'
          : eq(r.bg, [200, 30, 30])
            ? 'RGB200'
            : eq(r.bg, [29, 78, 216])
              ? 'HEX1d4ed8'
              : 'OTHER'
    rows.push({
      key: b.key,
      path: b.path,
      theme,
      mode,
      scenario,
      hovered: r.hovered,
      rest: rest.slice(0, 3),
      hover: r.bg.slice(0, 3),
      cls,
      cHover: +contrast(r.bg, r.fg).toFixed(2),
      primaryOnBody: r.primaryOnBody,
      probe: r.probe,
    })
    await ctx.close()
  }
  server.close()
}
await browser.close()
fs.writeFileSync(path.join(work, 'rows.json'), JSON.stringify(rows, null, 2))
for (const o of rows)
  console.log(
    [o.path, o.key, o.theme, o.mode, o.scenario].join(' ').padEnd(70),
    JSON.stringify(o.rest).padEnd(14),
    JSON.stringify(o.hover).padEnd(14),
    o.cls.padEnd(9),
    String(o.cHover).padEnd(6),
    o.hovered,
    o.primaryOnBody,
    '|',
    o.probe
  )
