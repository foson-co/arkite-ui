// AC-11 fifth build path: @tailwindcss/postcss 4.3.x + Next production build
// (`next build` / `next start`, Next's own CSS minification).
//   node next-ac11.mjs <next app dir with the tarball installed> [--engine chromium|webkit]
// The app is smoke/next copied out of the repo with "@arkite-ui/core" pointing
// at the packed tarball (pnpm install --ignore-workspace). After the build the
// runner checks the emitted CSS (@container, @property, --arkite-ink) and runs
// AC-01 / AC-04 / AC-06 / AC-07 in the page: wrappers are injected around a
// clone of the page's first primary Button (identical classes, real pointer
// hover) and spans with background-color: var(--color-primary-hover).
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, PAGE_HELPERS, REPO, close, contrast, launch } from './lib.mjs'
// round-02 (rev 3): AC-35 #2563eb named scenario; the theme file CSS comes
// from the app's installed package (the verified tarball).
const themeMod = await import(
  path.join(process.argv[2], 'node_modules/@arkite-ui/core/dist/theme.js')
).catch(() => import(path.join(REPO, 'dist/theme.js')))

const [appDir, ...rest] = process.argv.slice(2)
const engine = rest.includes('--engine') ? rest[rest.indexOf('--engine') + 1] : 'chromium'
const next = path.join(appDir, 'node_modules/next/dist/bin/next')
if (!rest.includes('--no-build')) {
  fs.rmSync(path.join(appDir, '.next'), { recursive: true, force: true })
  execFileSync('node', [next, 'build'], {
    cwd: appDir,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  })
}
const cssDir = path.join(appDir, '.next/static/css')
const css = fs
  .readdirSync(cssDir)
  .map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8'))
  .join('\n')
const product = {
  containers: (css.match(/@container style\([^{]*/g) ?? []).length,
  properties: (css.match(/@property --arkite-[a-z-]+/g) ?? []).sort(),
  ink: (css.match(/--arkite-ink:[^;}]*/) ?? [''])[0],
  mix: (css.match(/--color-primary-hover-mix:[^;}]*/) ?? [''])[0],
}
console.log('Next CSS product:', JSON.stringify(product))
const port = 3900 + Math.floor(Math.random() * 90)
const srv = spawn('node', [next, 'start', '-p', String(port)], {
  cwd: appDir,
  stdio: 'ignore',
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
})
for (let i = 0; i < 100; i++) {
  try {
    await fetch(`http://127.0.0.1:${port}/`)
    break
  } catch {
    await new Promise((r) => setTimeout(r, 200))
  }
}
const browser = await launch(engine)
const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } })
const INK = 'hsl(24 10% 13%)'
const X = 'rgb(200, 30, 30)'
const D = (c) => `color-mix(in oklab, ${c} 88%, black)`
const L = (c) => `color-mix(in oklab, ${c} 88%, white)`
// positions: outside (body > div.acc-out > span/btn), inside (body > #acc-root > .acc-sec > div > span/btn)
const SC = [
  { id: 'AC-06 default light', style: '', inside: L(INK), outside: L(INK), rgb: [59, 55, 52] },
  {
    id: 'AC-01 #acc-root #2563eb',
    style: '#acc-root { --color-primary: #2563eb; }',
    inside: D('#2563eb'),
    outside: L(INK),
    minContrast: 4.5,
  },
  {
    id: 'AC-01 .acc-sec #10b981',
    style: '.acc-sec { --color-primary: #10b981; }',
    inside: D('#10b981'),
    outside: L(INK),
  },
  {
    id: 'AC-04 #acc-root ink',
    style: '#acc-root { --color-primary: hsl(24 10% 13%); }',
    inside: L(INK),
    outside: L(INK),
    rgb: [59, 55, 52],
  },
  {
    id: 'AC-07 :root override',
    style: `:root { --color-primary-hover: ${X}; }`,
    inside: X,
    outside: X,
  },
  {
    id: 'AC-07 <body> override',
    style: `body { --color-primary-hover: ${X}; }`,
    inside: X,
    outside: X,
  },
  {
    id: 'AC-07 #acc-root override',
    style: `#acc-root { --color-primary-hover: ${X}; }`,
    inside: X,
    outside: L(INK),
  },
  {
    id: 'AC-35 themeFileToCSS(#2563eb) light, .dark > .dark',
    style: themeMod.themeFileToCSS({ primary: '#2563eb' }),
    darkWrap: true,
    inside: '@out',
    outside: 'color-mix(in oklab, var(--color-primary) 88%, black)',
    literal: engine === 'chromium' ? 'oklab(0.479475 -0.0239316 -0.188001)' : null,
    minContrast: 4.5,
  },
]
const rows = []
for (const s of SC) {
  await page.mouse.move(999, 999)
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'commit' })
  for (
    let i = 0;
    i < 100 && !(await page.evaluate(() => !!document.querySelector('main button')));
    i++
  )
    await new Promise((r) => setTimeout(r, 100))
  // let React hydrate first: nodes injected before hydration are discarded
  for (let i = 0; i < 100 && (await page.evaluate(() => document.readyState)) !== 'complete'; i++)
    await new Promise((r) => setTimeout(r, 100))
  await new Promise((r) => setTimeout(r, 1500))
  await page.evaluate(PAGE_HELPERS)
  const vals = await page.evaluate(
    ({ style, nt, inside, outside, darkWrap }) => {
      const add = (c) => {
        const el = document.createElement('style')
        el.textContent = c
        document.head.appendChild(el)
      }
      add(nt)
      if (style) add(style)
      const btn = [...document.querySelectorAll('main button')].find((b) =>
        /bg-primary(\s|$)/.test(b.className)
      )
      const mk = (tag, attrs = {}) => Object.assign(document.createElement(tag), attrs)
      const span = () => {
        const sp = mk('span')
        sp.style.cssText =
          'display:block;width:8px;height:8px;background-color:var(--color-primary-hover)'
        return sp
      }
      const root = mk('div', { id: 'acc-root' })
      const sec = mk('div', { className: darkWrap ? 'acc-sec dark' : 'acc-sec' })
      const inner = mk('div', { className: darkWrap ? 'dark' : '' })
      const bi = btn.cloneNode(true)
      bi.id = 'acc-bin'
      const si = span()
      inner.append(si, bi)
      sec.append(inner)
      root.append(sec)
      const out = mk('div', { className: 'acc-out' })
      const bo = btn.cloneNode(true)
      bo.id = 'acc-bout'
      const so = span()
      out.append(so, bo)
      document.body.prepend(root, out)
      const { ref } = window.__v
      return {
        spanIn: getComputedStyle(si).backgroundColor,
        spanOut: getComputedStyle(so).backgroundColor,
        wantIn: inside === '@out' ? getComputedStyle(so).backgroundColor : ref(inside, inner),
        wantOut: ref(outside, out),
      }
    },
    {
      style: s.style,
      nt: NO_TRANSITIONS,
      inside: s.inside,
      outside: s.outside,
      darkWrap: !!s.darkWrap,
    }
  )
  for (const id of ['acc-bin', 'acc-bout']) {
    await page.hover('#' + id)
    vals[id] = await page.evaluate(
      (id) => getComputedStyle(document.getElementById(id)).backgroundColor,
      id
    )
    vals[id + ':fg'] = await page.evaluate(
      (id) => getComputedStyle(document.getElementById(id)).color,
      id
    )
    await page.mouse.move(999, 999)
  }
  const rgb = (c) => page.evaluate((c) => window.__v.rgba(c), c)
  const checks = {
    spanIn: vals.spanIn === vals.wantIn,
    spanOut: vals.spanOut === vals.wantOut,
    btnIn: vals['acc-bin'] === vals.wantIn,
    btnOut: vals['acc-bout'] === vals.wantOut,
  }
  if (s.literal) checks.literal = vals.spanIn === s.literal && vals['acc-bin'] === s.literal
  if (s.rgb)
    checks.rgb = close(await rgb(vals.spanIn), s.rgb) && close(await rgb(vals.spanOut), s.rgb)
  if (s.minContrast)
    checks.contrast =
      contrast(await rgb(vals['acc-bin:fg']), await rgb(vals['acc-bin'])) >= s.minContrast
  const pass = Object.values(checks).every(Boolean)
  rows.push({ id: s.id, pass, checks, vals })
  console.log(
    `${engine} ${pass ? 'PASS' : 'FAIL'} ${s.id} ${pass ? '' : JSON.stringify({ checks, vals })}`
  )
}
await browser.close()
srv.kill()
const productOk =
  product.containers === 2 &&
  product.properties.length === 2 &&
  /24 10% 13%/.test(product.ink) &&
  product.mix.replace(/\s+/g, '') ===
    '--color-primary-hover-mix:hsl(var(--primary-hover-mix,0 0% 0%))'.replace(/\s+/g, '')
console.log(
  `Next path (${engine}): product ${productOk ? 'OK' : 'BAD'}; scenarios ${rows.filter((r) => r.pass).length}/${rows.length}`
)
