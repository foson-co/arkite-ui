// hover-signals round-01: #20 / #17 browser scenarios (AC-01..09, 15, 16, 17).
// Written from the Proposal's AC text.
//
//   node hover20.mjs --work <dir> --tag cand|base --engine chromium|webkit
//                    [--minify none|esbuild|lightningcss] [--only AC-01,AC-04]
//                    [--out <json>]
//
// For every scenario the runner records the computed background-color of
// `bg-primary-hover` at each measurement position and the real-pointer hover
// colour of four primary Buttons ("raw"), plus the AC's expectation resolved
// in the same page ("checks"). AC-05 compares raw against the frozen
// fixture recorded from the c77bf1b (= v0.24.0 src) build (compare.mjs).
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, PAGE_HELPERS, close, contrast, launch, luminance, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const work = path.resolve(opt('--work'))
const tag = opt('--tag', 'cand')
const engine = opt('--engine', 'chromium')
const minify = opt('--minify', 'none')
const only = opt('--only')?.split(',')
const builds = JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8'))[tag]

const INK = 'hsl(24 10% 13%)'
const D = (c) => `color-mix(in oklab, ${c} 88%, black)`
const L = (c) => `color-mix(in oklab, ${c} 88%, white)`
const SPANS = ['bodyChild', 'portal', 'deep', 'nested', 'nestedDark', 'rootOnly']
const BTNS = ['btn', 'btnPortal', 'btnDark', 'btnSelf']
const INSIDE_SECTION = ['deep', 'nested', 'nestedDark', 'btn', 'btnDark']
const INSIDE_ROOT = [...INSIDE_SECTION, 'rootOnly']
const OUTSIDE_ROOT = ['bodyChild', 'portal', 'btnPortal']
const ALL = [...SPANS, 'btn', 'btnPortal', 'btnDark']

// Expectation helpers: map positions to a reference expression. Strings are
// resolved in the page; {mixFrom: sel, c} = darken c toward the
// --primary-hover-mix computed on `sel` (black when unset).
const exp = (positions, expr) => Object.fromEntries(positions.map((p) => [p, expr]))

// Seeded PRNG for the [property] samples.
let seed = 20261207
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
const randHex = () =>
  '#' +
  Array.from({ length: 3 }, () =>
    Math.floor(rnd() * 256)
      .toString(16)
      .padStart(2, '0')
  ).join('')

const S = [] // scenarios
const add = (s) => S.push({ css: 'app', mode: 'light', setup: '', ...s })

// ---- AC-01: default light, brand on a descendant E -------------------------
const brands = ['#2563eb', '#10b981', '#635bff', '#dc2626']
const sample = Array.from({ length: 12 }, randHex)
for (const c of [...brands, ...sample]) {
  const named = brands.includes(c)
  add({
    id: `AC-01 #root ${c}`,
    ac: 'AC-01',
    style: `#root { --color-primary: ${c}; }`,
    expect: { ...exp(INSIDE_ROOT, D(c)), ...exp(OUTSIDE_ROOT, L(INK)) },
    contrastOn: c === '#2563eb' ? 'btn' : null,
    sample: !named,
  })
  add({
    id: `AC-01 .section ${c}`,
    ac: 'AC-01',
    style: `.section { --color-primary: ${c}; }`,
    expect: { ...exp(INSIDE_SECTION, D(c)), ...exp(['rootOnly', ...OUTSIDE_ROOT], L(INK)) },
    sample: !named,
  })
}
add({
  id: 'AC-01 .scope --primary + --color-primary: hsl(var(--primary))',
  ac: 'AC-01',
  style: '.section { --primary: 221 83% 53%; --color-primary: hsl(var(--primary)); }',
  expect: {
    ...exp(INSIDE_SECTION, D('hsl(221 83% 53%)')),
    ...exp(['rootOnly', ...OUTSIDE_ROOT], L(INK)),
  },
})

// ---- AC-02: other themes, brand #10b981 on #root ----------------------------
const themes02 = [
  { n: 'default dark', css: 'app', mode: 'dark', setup: '' },
  { n: 'violet.css light', css: 'app-violet', mode: 'light', setup: '' },
  { n: 'violet.css dark', css: 'app-violet', mode: 'dark', setup: '' },
  ...['violet', 'neutral', 'ocean', 'forest'].flatMap((t) => [
    { n: `applyTheme(${t}) light`, mode: 'light', setup: `A.applyTheme(T('${t}'))` },
    { n: `applyDarkTheme(${t}) dark`, mode: 'dark', setup: `A.applyDarkTheme(T('${t}'))` },
  ]),
  {
    n: 'applyTheme(createTheme #4263EB) light',
    mode: 'light',
    setup: `A.applyTheme(T('b-4263EB'))`,
  },
  // extra (not in the AC list): a lightening createTheme mode
  {
    n: 'applyDarkTheme(createTheme #2563eb) dark [extra]',
    mode: 'dark',
    setup: `A.applyDarkTheme(T('b-2563eb'))`,
  },
]
for (const t of themes02)
  for (const c of ['#10b981', ...(t.n.includes('[extra]') ? [] : [sample[0], sample[1]])])
    add({
      id: `AC-02 ${t.n} / #root ${c}`,
      ac: 'AC-02',
      css: t.css ?? 'app',
      mode: t.mode,
      setup: t.setup,
      style: `#root { --color-primary: ${c}; }`,
      expect: exp(INSIDE_ROOT, { mixFrom: '#root', c }),
      sample: c !== '#10b981',
    })

// ---- AC-03 ------------------------------------------------------------------
add({
  id: 'AC-03 :root blue, #root green, .section red',
  ac: 'AC-03',
  style:
    ':root { --color-primary: #2563eb; } #root { --color-primary: #10b981; } .section { --color-primary: #dc2626; }',
  expect: {
    ...exp(INSIDE_SECTION, D('#dc2626')),
    rootOnly: D('#10b981'),
    ...exp(OUTSIDE_ROOT, D('#2563eb')),
  },
})

// ---- AC-04 ------------------------------------------------------------------
for (const sel of ['#root', '.section'])
  add({
    id: `AC-04 ${sel} hsl(24 10% 13%)`,
    ac: 'AC-04',
    style: `${sel} { --color-primary: hsl(24 10% 13%); }`,
    expect: exp(sel === '#root' ? INSIDE_ROOT : INSIDE_SECTION, L(INK)),
    rgb: [59, 55, 52],
  })

// ---- AC-05 (+ AC-15 light): no subtree brand; compared with v0.24.0 ---------
const runtime = ['violet', 'neutral', 'ocean', 'forest', 'b-10b981', 'b-635bff']
const v05 = []
v05.push({ n: 'default dark', css: 'app', mode: 'dark' })
v05.push({ n: 'violet.css light', css: 'app-violet', mode: 'light' })
v05.push({ n: 'violet.css dark', css: 'app-violet', mode: 'dark' })
for (const t of runtime) {
  v05.push({ n: `applyTheme(${t})`, mode: 'light', setup: `A.applyTheme(T('${t}'))` })
  v05.push({ n: `applyDarkTheme(${t})`, mode: 'dark', setup: `A.applyDarkTheme(T('${t}'))` })
  for (const mode of ['light', 'dark'])
    v05.push({
      n: `themeToCSS(${t}) ${mode}`,
      mode,
      setup: `acc.addStyle(A.themeToCSS(T('${t}')))`,
    })
}
for (const hex of ['10b981', '635bff'])
  for (const mode of ['light', 'dark'])
    v05.push({
      n: `themeFileToCSS(#${hex}) ${mode}`,
      mode,
      setup: `acc.addStyle(A.themeFileToCSS({ primary: '#${hex}' }))`,
    })
const brandCss = {
  ':root': ':root { --color-primary: #2563eb; }',
  ':root +--primary': ':root { --primary: 221 83% 53%; --color-primary: #2563eb; }',
  '@layer base :root': '@layer base { :root { --color-primary: #2563eb; } }',
  '@layer base :root +--primary':
    '@layer base { :root { --primary: 221 83% 53%; --color-primary: #2563eb; } }',
  html: 'html { --color-primary: #2563eb; }',
  'html +--primary': 'html { --primary: 221 83% 53%; --color-primary: #2563eb; }',
}
for (const [n, css] of Object.entries(brandCss))
  v05.push({ n: `brand ${n}`, mode: 'light', style: css })
for (const css of ['app-theme', 'app-theme-p', 'app-before', 'app-before-p'])
  v05.push({ n: `brand build ${css}`, css, mode: 'light' })
for (const v of v05) add({ id: `AC-05 ${v.n}`, ac: 'AC-05', base: true, ...v })
for (const hex of ['2563eb', '4263EB']) {
  add({
    id: `AC-15 applyTheme(#${hex}) light`,
    ac: 'AC-15',
    base: true,
    setup: `A.applyTheme(T('b-${hex}'))`,
  })
  add({
    id: `AC-15 themeToCSS(#${hex}) light`,
    ac: 'AC-15',
    base: true,
    setup: `acc.addStyle(A.themeToCSS(T('b-${hex}')))`,
  })
  add({
    id: `AC-15 themeFileToCSS(#${hex}) light`,
    ac: 'AC-15',
    base: true,
    setup: `acc.addStyle(A.themeFileToCSS({ primary: '#${hex}' }))`,
  })
  for (const [m, setup] of Object.entries({
    applyDarkTheme: `A.applyDarkTheme(T('b-${hex}'))`,
    themeToCSS: `acc.addStyle(A.themeToCSS(T('b-${hex}')))`,
    themeFileToCSS: `acc.addStyle(A.themeFileToCSS({ primary: '#${hex}' }))`,
  }))
    add({
      id: `AC-15 ${m}(#${hex}) dark`,
      ac: 'AC-15',
      mode: 'dark',
      setup,
      // the painted primary is <html>'s (a nested .dark re-declares --primary
      // but not --color-primary), so resolve the reference on <body>
      expect: exp(ALL, '@body:' + L('hsl(var(--primary))')),
      contrastOn: 'btn',
      minContrast: 4.5,
    })
}

// ---- AC-06 ------------------------------------------------------------------
const six = [
  { n: 'stylesheet', setup: '' },
  { n: 'applyTheme(defaultTheme) on <html>', setup: `A.applyTheme(A.defaultTheme)` },
  {
    n: 'applyTheme(violetTheme, .section)',
    setup: `A.applyTheme(T('violet'), document.querySelector('.section'))`,
  },
]
for (const s of six)
  add({
    id: `AC-06 ${s.n}`,
    ac: 'AC-06',
    base: true,
    setup: s.setup,
    expect: exp(ALL, L(INK)),
    rgb: [59, 55, 52],
    contrastOn: 'btn',
    minContrast: 4.5,
    minRatio: 1.3,
  })

// ---- AC-07 ------------------------------------------------------------------
const X = 'rgb(200, 30, 30)'
add({
  id: 'AC-07 :root override',
  ac: 'AC-07',
  style: `:root { --color-primary-hover: ${X}; }`,
  expect: exp(ALL, X),
})
add({
  id: 'AC-07 :root override + #root brand',
  ac: 'AC-07',
  style: `:root { --color-primary-hover: ${X}; } #root { --color-primary: #2563eb; }`,
  expect: exp(ALL, X),
})
add({
  id: 'AC-07 <body> override',
  ac: 'AC-07',
  style: `body { --color-primary-hover: ${X}; }`,
  expect: exp(ALL, X),
})
add({
  id: 'AC-07 #root override',
  ac: 'AC-07',
  style: `#root { --color-primary-hover: ${X}; }`,
  expect: { ...exp(INSIDE_ROOT, X), ...exp(OUTSIDE_ROOT, L(INK)) },
})
add({
  id: 'AC-07 :root override, violet.css',
  ac: 'AC-07',
  css: 'app-violet',
  style: `:root { --color-primary-hover: ${X}; }`,
  expect: exp(ALL, X),
})

// ---- AC-09 ------------------------------------------------------------------
add({
  id: 'AC-09 brand on the Button itself',
  ac: 'AC-09',
  selfStyle: { '--color-primary': '#2563eb' },
  expect: { btnSelf: L('#2563eb') },
})

// ---- AC-16: record hover luminance per theme mode (compared in ac16 unit test)
for (const t of [
  'default',
  'violet',
  'neutral',
  'ocean',
  'forest',
  'b-2563eb',
  'b-4263EB',
  'b-10b981',
  'b-635bff',
  'b-885544',
])
  for (const mode of ['light', 'dark'])
    add({
      id: `AC-16 ${t} ${mode}`,
      ac: 'AC-16',
      mode,
      setup:
        t === 'default'
          ? ''
          : `(${mode === 'dark' ? 'A.applyDarkTheme' : 'A.applyTheme'})(T('${t}'))`,
      record16: { theme: t, mode },
    })

// ---- AC-17 ------------------------------------------------------------------
add({
  id: 'AC-17 html: applyDarkTheme(#2563eb) then applyDarkTheme(violet)',
  ac: 'AC-17',
  mode: 'dark',
  setup: `A.applyDarkTheme(T('b-2563eb')); A.applyDarkTheme(T('violet'))`,
  inlineOn: 'html',
  sameAs: 'AC-17 ref html violet dark',
})
add({
  id: 'AC-17 ref html violet dark',
  ac: 'AC-17-ref',
  mode: 'dark',
  setup: `A.applyDarkTheme(T('violet'))`,
})
add({
  id: 'AC-17 el: applyTheme(#2563eb, el) then applyTheme(violet, el)',
  ac: 'AC-17',
  setup: `const el = document.querySelector('.section'); A.applyTheme(T('b-2563eb'), el); A.applyTheme(T('violet'), el)`,
  inlineOn: '.section',
  sameAs: 'AC-17 ref el violet',
})
add({
  id: 'AC-17 ref el violet',
  ac: 'AC-17-ref',
  setup: `A.applyTheme(T('violet'), document.querySelector('.section'))`,
})
// extra: the element case in dark, where createTheme(#2563eb) really lightens
add({
  id: 'AC-17 el dark [extra]: applyDarkTheme(#2563eb, el) then applyDarkTheme(violet, el)',
  ac: 'AC-17',
  mode: 'dark',
  setup: `const el = document.querySelector('.section'); A.applyDarkTheme(T('b-2563eb'), el); A.applyDarkTheme(T('violet'), el)`,
  inlineOn: '.section',
  sameAs: 'AC-17 ref el violet dark',
})
add({
  id: 'AC-17 ref el violet dark',
  ac: 'AC-17-ref',
  mode: 'dark',
  setup: `A.applyDarkTheme(T('violet'), document.querySelector('.section'))`,
})

// ---------------------------------------------------------------------------
const selected = S.filter((s) => !only || only.includes(s.ac))
const servers = {}
async function urlFor(css) {
  const key = `${css}-${minify}`
  const dir = builds[key]
  if (!dir) return null
  if (!servers[key]) servers[key] = await serve(dir)
  return `http://127.0.0.1:${servers[key].port}/index.html?page=hover`
}

const browser = await launch(engine)
const ctx = await browser.newContext({ viewport: { width: 900, height: 900 } })
const results = []
// one page for all scenarios: WebKit 26 here dies on page.close()/newPage churn
const page = await ctx.newPage()
for (const s of selected) {
  const url = await urlFor(s.css)
  if (!url) continue
  // WebKit 26 (webkit-2359) under Playwright 1.58.2 never reports 'load'
  await page.goto(url, { waitUntil: 'commit' })
  // poll instead of waitForFunction/addScriptTag (both stall in WebKit 26 here)
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
    await new Promise((res) => setTimeout(res, 100))
  await page.evaluate(PAGE_HELPERS)
  if (s.mode === 'dark') await page.evaluate(() => document.documentElement.classList.add('dark'))
  await page.evaluate((o) => window.acc.render(o), { selfStyle: s.selfStyle })
  await page.evaluate(
    ({ setup, style, nt }) => {
      const A = window.acc.ark
      // eslint-disable-next-line no-unused-vars
      const T = (n) =>
        n.startsWith('b-')
          ? A.createTheme({ name: 'b', primary: '#' + n.slice(2) })
          : A.themePresets[n]
      window.acc.addStyle(nt)
      if (style) window.acc.addStyle(style)
      // eslint-disable-next-line no-new-func
      new Function('A', 'T', 'acc', setup)(A, T, window.acc)
    },
    { setup: s.setup, style: s.style, nt: NO_TRANSITIONS }
  )
  const raw = await page.evaluate(
    ({ SPANS, BTNS }) => {
      const { q } = window.__v
      const out = {}
      for (const m of SPANS) out[m] = getComputedStyle(q(m)).backgroundColor
      for (const m of BTNS) out[m + ':rest'] = getComputedStyle(q(m)).backgroundColor
      return out
    },
    { SPANS, BTNS }
  )
  for (const m of BTNS) {
    await page.hover(`[data-m="${m}"]`)
    raw[m] = await page.evaluate((m) => getComputedStyle(window.__v.q(m)).backgroundColor, m)
    raw[m + ':fg'] = await page.evaluate((m) => getComputedStyle(window.__v.q(m)).color, m)
  }
  await page.mouse.move(890, 890)
  const r = { id: s.id, ac: s.ac, raw, checks: [], sample: !!s.sample }
  if (s.expect) {
    const refs = await page.evaluate((expect) => {
      const { ref, q, v } = window.__v
      const out = {}
      for (const [pos, e] of Object.entries(expect)) {
        if (typeof e === 'string') {
          // resolve at the measured element's parent so var() in the expression
          // (e.g. hsl(var(--primary))) reads the same scope
          out[pos] = e.startsWith('@body:')
            ? ref(e.slice(6), document.body)
            : ref(e, q(pos).parentElement)
        } else {
          const el = document.querySelector(e.mixFrom)
          const m = v('--primary-hover-mix', el)
          out[pos] = ref(
            `color-mix(in oklab, ${e.c} 88%, ${m ? `hsl(${m})` : 'black'})`,
            q(pos).parentElement
          )
          out[pos + ':mix'] = m || '(unset)'
        }
      }
      return out
    }, s.expect)
    const rgbOf = (str) => page.evaluate((c) => window.__v.rgba(c), str)
    for (const pos of Object.keys(s.expect)) {
      const got = raw[pos]
      const want = refs[pos]
      const g8 = await rgbOf(got)
      const w8 = await rgbOf(want)
      const c = { pos, want, got, exact: got === want, near: close(g8, w8), g8, w8 }
      if (refs[pos + ':mix']) c.mix = refs[pos + ':mix']
      if (s.rgb) c.rgbOk = close(g8, s.rgb)
      c.pass = c.exact && (s.rgb ? c.rgbOk : true)
      r.checks.push(c)
    }
    if (s.contrastOn) {
      const bg = await rgbOf(raw[s.contrastOn])
      const fg = await rgbOf(raw[s.contrastOn + ':fg'])
      const rest = await rgbOf(raw[s.contrastOn + ':rest'])
      const cr = contrast(fg, bg)
      const ratio =
        (Math.max(luminance(bg), luminance(rest)) + 0.05) /
        (Math.min(luminance(bg), luminance(rest)) + 0.05)
      r.contrast = +cr.toFixed(2)
      r.ratio = +ratio.toFixed(3)
      r.checks.push({ pos: 'contrast', got: r.contrast, pass: cr >= (s.minContrast ?? 4.5) })
      if (s.minRatio) r.checks.push({ pos: 'ratio', got: r.ratio, pass: ratio >= s.minRatio })
    }
  }
  if (s.record16) {
    r.record16 = {
      ...s.record16,
      hover: await page.evaluate(() =>
        window.__v.rgba(getComputedStyle(window.__v.q('deep')).backgroundColor)
      ),
      primary: await page.evaluate(() => window.__v.v('--primary', window.__v.q('deep'))),
      mix: await page.evaluate(() => window.__v.v('--primary-hover-mix', window.__v.q('deep'))),
    }
    r.record16.L = luminance(r.record16.hover)
  }
  if (s.inlineOn) {
    r.inline = await page.evaluate(
      (sel) =>
        (sel === 'html'
          ? document.documentElement
          : document.querySelector(sel)
        ).style.getPropertyValue('--primary-hover-mix'),
      s.inlineOn
    )
    r.checks.push({ pos: 'inline --primary-hover-mix', got: r.inline, pass: r.inline === '' })
  }
  r.pass = r.checks.every((c) => c.pass)
  results.push(r)
}
// AC-17 sameAs
for (const r of results) {
  const s = S.find((x) => x.id === r.id)
  if (!s.sameAs) continue
  const ref = results.find((x) => x.id === s.sameAs)
  for (const m of ['btn', 'btnDark', 'deep']) {
    const pass = ref && ref.raw[m] === r.raw[m]
    r.checks.push({ pos: `${m} same as ${s.sameAs}`, want: ref?.raw[m], got: r.raw[m], pass })
  }
  r.pass = r.checks.every((c) => c.pass)
}
await browser.close()
for (const s of Object.values(servers)) s.server.close()

const out = opt('--out')
if (out) fs.writeFileSync(out, JSON.stringify({ tag, engine, minify, results }, null, 1))
const checked = results.filter((r) => r.checks.length)
const failed = checked.filter((r) => !r.pass)
const byAc = {}
for (const r of checked) {
  byAc[r.ac] ??= { pass: 0, fail: 0 }
  byAc[r.ac][r.pass ? 'pass' : 'fail']++
}
console.log(
  `${tag} ${engine} ${minify}: ${checked.length - failed.length}/${checked.length} checked scenarios pass`,
  JSON.stringify(byAc)
)
for (const f of failed)
  console.log(
    '  FAIL',
    f.id,
    JSON.stringify(
      f.checks
        .filter((c) => !c.pass)
        .map((c) => ({ pos: c.pos, want: c.want, got: c.got, near: c.near }))
    )
  )
