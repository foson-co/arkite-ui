// hover-signals round-01: #20 / #17 browser scenarios (AC-01..09, 15, 16, 17).
// round-02 (rev 3): AC-02's m is <html>'s --primary-hover-mix; adds AC-35,
// AC-36, AC-37 and the second .dark subtree (dk0..dk3, btnDk2).
// round-05 (rev 6): <body> like <html> — AC-41 added, ADV39 el=<body> re-expected.
// round-04 (rev 5): applyTheme(theme, el) on a non-<html> element writes the
// subtree's --color-primary / -foreground / -hover-mix literals (D20). AC-06
// loses its sub-container case, AC-17 gains the element version, AC-36 / 37 (b)
// / 38 follow the theme without any recipe, new AC-39 / AC-40 and ADV39.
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
import {
  NO_TRANSITIONS,
  PAGE_HELPERS,
  REPO,
  close,
  contrast,
  launch,
  luminance,
  serve,
} from './lib.mjs'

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
const DK = ['dk0', 'dk1', 'dk2', 'dk3']
const SPANS = ['bodyChild', 'portal', 'deep', 'nested', 'nestedDark', 'rootOnly', ...DK]
const BTNS = ['btn', 'btnPortal', 'btnDark', 'btnSelf', 'btnDk2']
const INSIDE_SECTION = ['deep', 'nested', 'nestedDark', 'btn', 'btnDark', ...DK, 'btnDk2']
const DARK_SUB = ['nestedDark', 'btnDark', ...DK, 'btnDk2']
const INSIDE_ROOT = [...INSIDE_SECTION, 'rootOnly']
const OUTSIDE_ROOT = ['bodyChild', 'portal', 'btnPortal']
const ALL = [...SPANS, 'btn', 'btnPortal', 'btnDark', 'btnDk2']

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

const TH = await import(path.join(REPO, 'dist/theme.js'))
const themeOf = (n) =>
  n.startsWith('b-') ? TH.createTheme({ name: 'b', primary: '#' + n.slice(2) }) : TH.themePresets[n]
const want38 = (n, mode) => {
  const t = themeOf(n)[mode]
  const key = t['primary-hover-mix']
  const m = key ? `hsl(${key})` : t.primary === '24 10% 13%' ? 'white' : 'black'
  return {
    hover: `color-mix(in oklab, hsl(${t.primary}) 88%, ${m})`,
    fg: `hsl(${t['primary-foreground']})`,
    m,
    // rev 5 (AC-17 / AC-38): the three inline literals applyTheme(T, el) writes
    inline: {
      '--color-primary': `hsl(${t.primary})`,
      '--color-primary-foreground': `hsl(${t['primary-foreground']})`,
      '--color-primary-hover-mix': `hsl(${key ?? '0 0% 0%'})`,
    },
  }
}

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
  // rev 3: in the AC list (round-01 ran it as an extra)
  {
    n: 'applyDarkTheme(createTheme #2563eb) dark',
    mode: 'dark',
    setup: `A.applyDarkTheme(T('b-2563eb'))`,
  },
  // round-02 extras: the theme as CSS rules (.dark { --primary-hover-mix }
  // also hits the nested .dark positions)
  {
    n: 'themeToCSS(createTheme #2563eb) light [extra]',
    mode: 'light',
    setup: `acc.addStyle(A.themeToCSS(T('b-2563eb')))`,
  },
  {
    n: 'themeToCSS(createTheme #2563eb) dark [extra]',
    mode: 'dark',
    setup: `acc.addStyle(A.themeToCSS(T('b-2563eb')))`,
  },
  {
    n: 'themeFileToCSS(#4263EB) light [extra]',
    mode: 'light',
    setup: `acc.addStyle(A.themeFileToCSS({ primary: '#4263EB' }))`,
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
      expect: exp(INSIDE_ROOT, { mixFrom: 'html', c }),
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
  // rev 5: 'applyTheme(violetTheme, .section)' removed from AC-06 (now AC-36 / AC-38)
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

// rev 5 element version: named case, inline literals exactly the last theme's,
// descendants = applying the last theme directly; removing style -> page
const SEC = `document.querySelector('.section')`
add({
  id: 'AC-17 rev5 el: lightening page, applyDarkTheme(#2563eb, el) then applyDarkTheme(violet, el)',
  ac: 'AC-17',
  mode: 'dark',
  setup: `A.applyDarkTheme(T('b-2563eb')); A.applyDarkTheme(T('b-2563eb'), ${SEC}); A.applyDarkTheme(T('violet'), ${SEC})`,
  inlineOn: '.section',
  inline3: { sel: '.section', want: want38('violet', 'dark').inline },
  htmlNoColor: true,
  expect: exp(INSIDE_SECTION, want38('violet', 'dark').hover),
  sameAs: 'AC-17 rev5 ref lightening page, violet dark on el',
})
add({
  id: 'AC-17 rev5 ref lightening page, violet dark on el',
  ac: 'AC-17-ref',
  mode: 'dark',
  setup: `A.applyDarkTheme(T('b-2563eb')); A.applyDarkTheme(T('violet'), ${SEC})`,
})
// mode switch on the same el and theme switch keyed -> keyed
for (const [a, am, b, bm] of [
  ['violet', 'light', 'violet', 'dark'],
  ['b-2563eb', 'light', 'b-2563eb', 'dark'],
  ['b-2563eb', 'dark', 'b-4263EB', 'light'],
  ['ocean', 'dark', 'default', 'light'],
]) {
  const call = (n, m) => `A.${m === 'dark' ? 'applyDarkTheme' : 'applyTheme'}(T('${n}'), ${SEC});`
  const w = want38(b, bm)
  add({
    id: `AC-17 rev5 el switch ${a} ${am} -> ${b} ${bm} (lightening page)`,
    ac: 'AC-17',
    mode: 'dark',
    setup: `A.applyDarkTheme(T('b-2563eb')); ${call(a, am)} ${call(b, bm)}`,
    inline3: { sel: '.section', want: w.inline },
    htmlNoColor: true,
    expect: exp(INSIDE_SECTION, w.hover),
    alpha1: INSIDE_SECTION,
  })
}
// consumer removes el's style attribute -> descendants = a <body> direct child
for (const [pg, mode, page] of [
  ['default page', 'light', ''],
  ['lightening dark page', 'dark', `A.applyDarkTheme(T('b-2563eb'));`],
  ['applyTheme(violet) page', 'light', `A.applyTheme(T('violet'));`],
])
  for (const [n, m] of [
    ['b-2563eb', 'dark'],
    ['ocean', 'light'],
  ])
    add({
      id: `AC-17 rev5 el remove style: ${pg} / ${n} ${m}`,
      ac: 'AC-17',
      mode,
      setup: `${page} A.${m === 'dark' ? 'applyDarkTheme' : 'applyTheme'}(T('${n}'), ${SEC}); ${SEC}.removeAttribute('style')`,
      htmlNoColor: true,
      inline3: {
        sel: '.section',
        want: {
          '--color-primary': '',
          '--color-primary-foreground': '',
          '--color-primary-hover-mix': '',
        },
      },
      expect: exp(['deep', 'nested', 'btn'], '@raw:bodyChild'),
    })
// <html>: no --color-* whether element is omitted or documentElement passed
for (const [n, setup] of [
  [
    'omitted',
    `A.applyDarkTheme(T('b-2563eb')); A.applyTheme(T('violet')); A.applyDarkTheme(T('ocean'))`,
  ],
  [
    'documentElement',
    `A.applyDarkTheme(T('b-2563eb'), document.documentElement); A.applyTheme(T('violet'), document.documentElement)`,
  ],
])
  add({
    id: `AC-17 rev5 html ${n}: no --color-* inline`,
    ac: 'AC-17',
    mode: 'dark',
    setup,
    htmlNoColor: true,
    expect: {},
  })

// ---- AC-35 (rev 3): nested .dark keeps the page's hover direction ----------
const AC35 = {
  '2563eb': 'oklab(0.479475 -0.0239316 -0.188001)',
  '4263EB': 'oklab(0.490831 -0.00583595 -0.182643)',
}
for (const hex of Object.keys(AC35))
  for (const [how, setup] of Object.entries({
    themeToCSS: `acc.addStyle(A.themeToCSS(T('b-${hex}')))`,
    themeFileToCSS: `acc.addStyle(A.themeFileToCSS({ primary: '#${hex}' }))`,
    applyTheme: `A.applyTheme(T('b-${hex}'))`,
  }))
    add({
      id: `AC-35 ${how}(#${hex}) light`,
      ac: 'AC-35',
      setup,
      expect: exp(DARK_SUB, '@raw:bodyChild'),
      literal: { pos: 'bodyChild', value: AC35[hex], engine: 'chromium' },
      contrastOn: 'btnDk2',
      minContrast: 4.5,
    })

// round-02 extra (Proposal 坑 14's third case): <body class="dark"> on a light
// <html> with the theme file: the whole page keeps the light hover
for (const hex of Object.keys(AC35))
  add({
    id: `AC-35 [extra] <body class=dark> themeFileToCSS(#${hex})`,
    ac: 'AC-35',
    setup: `document.body.classList.add('dark'); acc.addStyle(A.themeFileToCSS({ primary: '#${hex}' }))`,
    expect: exp(ALL, '@raw:bodyChild'),
    literal: { pos: 'bodyChild', value: AC35[hex], engine: 'chromium' },
  })

// round-02 extra (Design I-13): a brand set inside a nested .dark, under a
// theme file whose light and dark directions differ. The brand's descendants
// darken toward the page's (:root) direction, not the .dark rule's raw one.
for (const [how, setup] of Object.entries({
  themeFileToCSS: `acc.addStyle(A.themeFileToCSS({ primary: '#2563eb' }))`,
  themeToCSS: `acc.addStyle(A.themeToCSS(T('b-4263EB')))`,
}))
  add({
    id: `AC-02 [extra] I-13 ${how} light / brand #10b981 inside nested .dark`,
    ac: 'AC-02',
    setup,
    // matches both children of dk0: the plain div above dk1 and the .dark dk2
    style: '[data-m="dk0"] > div { --color-primary: #10b981; }',
    expect: { dk1: D('#10b981'), dk3: D('#10b981'), btnDk2: D('#10b981') },
  })

// ---- AC-36 (rev 3): a theme applied to a sub-container keeps the page's hover
const SUBS = {
  'applyDarkTheme(createTheme #2563eb, el)': `A.applyDarkTheme(T('b-2563eb'), document.querySelector('.section'))`,
  'applyTheme(createTheme #4263EB, el)': `A.applyTheme(T('b-4263EB'), document.querySelector('.section'))`,
}
for (const [page, pre, ref] of [
  ['default', '', L(INK)],
  ['applyTheme(violet)', `A.applyTheme(T('violet'));`, '@body:' + D('var(--color-primary)')],
])
  for (const [n, setup] of Object.entries(SUBS))
    add({
      id: `AC-36 ${page} page / ${n}`,
      ac: 'AC-36',
      setup: pre + setup,
      // rev 5: el's descendants follow the theme (D20); outside unchanged
      expect: {
        ...exp(
          INSIDE_SECTION,
          want38(
            n.includes('2563eb') ? 'b-2563eb' : 'b-4263EB',
            n.startsWith('applyDark') ? 'dark' : 'light'
          ).hover
        ),
        bodyChild: ref,
        rootOnly: ref,
      },
      fgWant: {
        btn: want38(
          n.includes('2563eb') ? 'b-2563eb' : 'b-4263EB',
          n.startsWith('applyDark') ? 'dark' : 'light'
        ).fg,
      },
      contrastOn: 'btn',
      minContrast: 4.5,
    })

// ---- AC-37 (rev 3): a subtree sets --color-primary-hover-mix -----------------
// rev 3 recipe (round-02 FIX-3) and the rev 4 recipe (AC-38). --recipe picks
// the one the DOC scenarios use (default rev4); 'fbonly' = fallback, no initial.
const RESOLVE_REV3 =
  '--color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix));'
const RESOLVE_REV4 =
  '--primary-hover-mix: initial; --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));'
const RESOLVE_FBONLY =
  '--color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));'
const RECIPE = opt('--recipe', 'rev4')
const RESOLVE = { rev3: RESOLVE_REV3, rev4: RESOLVE_REV4, fbonly: RESOLVE_FBONLY }[RECIPE]
add({
  id: 'AC-37 (a) dark createTheme #2563eb, E #7c3aed + mix black',
  ac: 'AC-37',
  mode: 'dark',
  setup: `A.applyDarkTheme(T('b-2563eb'))`,
  style: '.section { --color-primary: #7c3aed; --color-primary-hover-mix: hsl(0 0% 0%); }',
  expect: exp(INSIDE_SECTION, 'color-mix(in oklab, #7c3aed 88%, hsl(0 0% 0%))'),
  whiteOn: 'btn',
})
add({
  id: 'AC-37 (a) control: E #7c3aed without --color-primary-hover-mix [record]',
  ac: 'AC-37-ref',
  mode: 'dark',
  setup: `A.applyDarkTheme(T('b-2563eb'))`,
  style: '.section { --color-primary: #7c3aed; }',
  whiteOn: 'btn',
})
add({
  id: 'AC-37 (b) violet page, E re-resolves applyDarkTheme(createTheme #2563eb, E)',
  ac: 'AC-37',
  setup: `A.applyTheme(T('violet')); A.applyDarkTheme(T('b-2563eb'), document.querySelector('.section'))`,
  style: '', // rev 5: E writes no CSS of its own
  expect: exp(INSIDE_SECTION, 'color-mix(in oklab, hsl(221 83% 61%) 88%, white)'),
  contrastOn: 'btn',
  minContrast: 4.5,
})
// [property] random C and M (several CSS color syntaxes) under three pages
const mixes = () => [
  randHex(),
  `rgb(${Math.floor(rnd() * 256)} ${Math.floor(rnd() * 256)} ${Math.floor(rnd() * 256)})`,
  `hsl(${Math.floor(rnd() * 360)} ${Math.floor(rnd() * 100)}% ${Math.floor(rnd() * 100)}%)`,
  'white',
]
for (const [pg, mode, setup] of [
  ['default light', 'light', ''],
  ['default dark', 'dark', ''],
  ['applyTheme(violet)', 'light', `A.applyTheme(T('violet'))`],
  ['themeToCSS(createTheme #2563eb) dark', 'dark', `acc.addStyle(A.themeToCSS(T('b-2563eb')))`],
])
  for (const M of mixes()) {
    const C = randHex()
    add({
      id: `AC-37 ${pg} / .section C=${C} M=${M}`,
      ac: 'AC-37',
      mode,
      setup,
      style: `.section { --color-primary: ${C}; --color-primary-hover-mix: ${M}; }`,
      expect: exp(INSIDE_SECTION, `color-mix(in oklab, ${C} 88%, ${M})`),
      sample: true,
    })
  }
// round-02 adversarial (DOC): the documented "re-resolve a whole theme on a
// subtree" recipe (DESIGN.md Hover/Theming, ThemeSystem.mdx, MIGRATION.md
// v0.25.0) with a theme that has no primary-hover-mix (every preset).
// Expectation per AC-13/D5: a theme without the key darkens toward black.
const DOC_POS = ['deep', 'nested', 'btn']
for (const [n, mode, setup] of [
  [
    'default page / applyTheme(violet, E)',
    'light',
    `A.applyTheme(T('violet'), document.querySelector('.section'))`,
  ],
  [
    'applyTheme(neutral) page / applyTheme(ocean, E)',
    'light',
    `A.applyTheme(T('neutral')); A.applyTheme(T('ocean'), document.querySelector('.section'))`,
  ],
  [
    'dark createTheme #2563eb page / applyDarkTheme(violet, E)',
    'dark',
    `A.applyDarkTheme(T('b-2563eb')); A.applyDarkTheme(T('violet'), document.querySelector('.section'))`,
  ],
])
  add({
    id: `DOC re-resolve recipe: ${n}`,
    ac: 'DOC',
    mode,
    setup,
    style: `.section { ${RESOLVE} }`,
    expect: exp(DOC_POS, 'color-mix(in oklab, hsl(var(--primary)) 88%, black)'),
    contrastOn: 'btn',
    minContrast: 4.5,
  })

// ---- AC-38 (rev 4): the four-line re-resolve recipe on E + applyTheme(T, E) --
// round-03. Expectation from the AC text, computed here from the built theme
// objects (dist/theme.js of the verified commit), not from the page's own
// variables: color-mix(in oklab, hsl(P) 88%, m), m = hsl(key) | black | white
// when P is the ink.
const E38 = `document.querySelector('.section')`
const apply38 = (n, mode, el = E38, darkClass = false) =>
  mode === 'dark'
    ? `A.applyDarkTheme(T('${n}'), ${el});` + (darkClass ? ` ${el}.classList.add('dark');` : '')
    : `A.applyTheme(T('${n}'), ${el});`
const add38 = ({
  id,
  ac = 'AC-38',
  mode,
  page,
  n,
  tmode,
  darkClass = false,
  style,
  extra = {},
}) => {
  const w = want38(n, tmode)
  add({
    id,
    ac,
    mode,
    setup: page + ' ' + apply38(n, tmode, E38, darkClass),
    style: style ?? '', // rev 5: E writes no CSS of its own
    expect: exp(INSIDE_SECTION, w.hover),
    contrastOn: 'btn',
    minContrast: 4.5,
    fgWant: { btn: w.fg, btnDark: w.fg, btnDk2: w.fg },
    alpha1: INSIDE_SECTION,
    inline3: { sel: '.section', want: w.inline },
    ...extra,
  })
}
const PRESETS = ['default', 'violet', 'neutral', 'ocean', 'forest']
// (a) default page (no dark on <html>), 5 presets x light/dark = 10
for (const n of PRESETS)
  for (const tmode of ['light', 'dark'])
    add38({ id: `AC-38 (a) default page / ${n} ${tmode}`, mode: 'light', page: '', n, tmode })
// (b) <html class="dark"> + applyDarkTheme(createTheme #2563eb) (lightening page)
const PAGE_B = `A.applyDarkTheme(T('b-2563eb'));`
for (const n of PRESETS)
  add38({
    id: `AC-38 (b) lightening dark page / ${n} dark`,
    mode: 'dark',
    page: PAGE_B,
    n,
    tmode: 'dark',
  })
// (c) T has the key: three pages x two createTheme x light/dark (dark: E gets .dark)
const PAGES_C = [
  ['default page', 'light', ''],
  ['applyTheme(violet) page', 'light', `A.applyTheme(T('violet'));`],
  ['lightening dark page', 'dark', PAGE_B],
]
for (const [pn, mode, page] of PAGES_C)
  for (const n of ['b-2563eb', 'b-4263EB'])
    for (const tmode of ['light', 'dark'])
      add38({
        id: `AC-38 (c) ${pn} / ${n} ${tmode}`,
        mode,
        page,
        n,
        tmode,
        darkClass: tmode === 'dark',
      })
// ---- round-03 verifier's adversarial cases (ADV38), outside the named scenarios
// (1) preset darks with E also carrying .dark (as (c) does) on the (a)/(b) pages
for (const [pn, mode, page] of [
  ['default page', 'light', ''],
  ['lightening dark page', 'dark', PAGE_B],
])
  for (const n of PRESETS)
    add38({
      id: `ADV38 E.dark ${pn} / ${n} dark`,
      ac: 'ADV38',
      mode,
      page,
      n,
      tmode: 'dark',
      darkClass: true,
    })
// (2) a re-resolved subtree inside a re-resolved subtree: E = .section, E2 = .nest
for (const [n1, m1, n2, m2, pg, mode, page] of [
  ['b-2563eb', 'dark', 'violet', 'light', 'default page', 'light', ''],
  ['violet', 'light', 'b-2563eb', 'dark', 'default page', 'light', ''],
  ['b-2563eb', 'dark', 'ocean', 'dark', 'lightening dark page', 'dark', PAGE_B],
  ['default', 'light', 'forest', 'light', 'lightening dark page', 'dark', PAGE_B],
]) {
  const w1 = want38(n1, m1)
  const w2 = want38(n2, m2)
  const outer = INSIDE_SECTION.filter((p) => p !== 'nested')
  add({
    id: `ADV38 nested subtree ${pg}: E ${n1} ${m1} / E2(.nest) ${n2} ${m2}`,
    ac: 'ADV38',
    mode,
    setup: `${page} ${apply38(n1, m1)} ${apply38(n2, m2, `document.querySelector('.nest')`)}`,
    style: `.section, .nest { ${RESOLVE_REV4} }`,
    expect: { ...exp(outer, w1.hover), nested: w2.hover },
    alpha1: INSIDE_SECTION,
  })
}
// (3) page theme as CSS rules (themeToCSS / a `theme apply` file, whose
// `.dark { --primary-hover-mix }` also matches a .dark E) and a dark tenant E
// (.dark + applyDarkTheme(preset, E)); the page theme's <style> before / after
// the recipe rule.
for (const order of ['theme-before-recipe', 'theme-after-recipe'])
  for (const n of ['violet', 'ocean']) {
    const w = want38(n, 'dark')
    add({
      id: `ADV38 themeToCSS(createTheme #2563eb) dark page, ${order} / E.dark ${n} dark`,
      ac: 'ADV38',
      mode: 'dark',
      style: order === 'theme-after-recipe' ? `.section { ${RESOLVE_REV4} }` : '',
      setup:
        `acc.addStyle(A.themeToCSS(T('b-2563eb')));` +
        (order === 'theme-before-recipe' ? ` acc.addStyle('.section { ${RESOLVE_REV4} }');` : '') +
        ' ' +
        apply38(n, 'dark', E38, true),
      expect: exp(INSIDE_SECTION, w.hover),
      contrastOn: 'btn',
      minContrast: 4.5,
      alpha1: INSIDE_SECTION,
    })
  }
// (4) the subtree theme as CSS rules instead of applyTheme: themeToCSS(T, '.section'),
// T = createTheme #07e (light key = white), before / after the recipe rule
for (const order of ['theme-before-recipe', 'theme-after-recipe']) {
  const w = want38('b-07e', 'light')
  add({
    id: `ADV38 themeToCSS(createTheme #07e, '.section') ${order} (light key white)`,
    ac: 'ADV38',
    mode: 'light',
    style: order === 'theme-after-recipe' ? `.section { ${RESOLVE_REV4} }` : '',
    setup:
      `acc.addStyle(A.themeToCSS(T('b-07e'), '.section'));` +
      (order === 'theme-before-recipe' ? ` acc.addStyle('.section { ${RESOLVE_REV4} }');` : ''),
    expect: exp(INSIDE_SECTION, w.hover),
    contrastOn: 'btn',
    minContrast: 4.5,
    alpha1: INSIDE_SECTION,
  })
}
// (5) a light theme whose key is white (#07e), applied inline on E
add38({
  id: 'ADV38 default page / b-07e light (light key white)',
  ac: 'ADV38',
  mode: 'light',
  page: '',
  n: 'b-07e',
  tmode: 'light',
})
add38({
  id: 'ADV38 lightening dark page / b-07e light',
  ac: 'ADV38',
  mode: 'dark',
  page: PAGE_B,
  n: 'b-07e',
  tmode: 'light',
})
// (6) E switched from a keyed theme to a preset (applyTheme removes the inline key)
add38({
  id: 'ADV38 E switched b-2563eb dark -> violet dark on lightening page',
  ac: 'ADV38',
  mode: 'dark',
  page: PAGE_B + ` A.applyDarkTheme(T('b-2563eb'), ${E38});`,
  n: 'violet',
  tmode: 'dark',
})
// (7) the recipe as inline style on E (a React style prop) instead of a rule
for (const n of ['violet', 'b-2563eb'])
  add38({
    id: `ADV38 recipe inline on E, lightening page / ${n} dark`,
    ac: 'ADV38',
    mode: 'dark',
    page: PAGE_B + ` ${E38}.style.cssText += '${RESOLVE_REV4}';`,
    n,
    tmode: 'dark',
    style: '',
  })

// ---- AC-39 (rev 5): the subtree theme does not depend on stylesheet order ----
const PAGE_RULES = `acc.addStyle(A.themeToCSS(T('b-2563eb')));` // after styles.css and E's rules
// (a) the rev 4 recipe already inline on E, lightening page (applyDarkTheme on <html>)
for (const n of PRESETS)
  add38({
    id: `AC-39 (a) rev4 recipe inline on E, applyDarkTheme page / ${n} dark`,
    ac: 'AC-39',
    mode: 'dark',
    page: PAGE_B + ` ${E38}.style.cssText += '${RESOLVE_REV4}';`,
    n,
    tmode: 'dark',
  })
// (b) E.dark, page theme as rules after E's rule (with / without .tenant recipe)
for (const withRule of [true, false])
  for (const n of PRESETS)
    add38({
      id: `AC-39 (b) E.dark, themeToCSS page after ${withRule ? 'recipe rule' : 'nothing'} / ${n} dark`,
      ac: 'AC-39',
      mode: 'dark',
      page: (withRule ? `acc.addStyle('.section { ${RESOLVE_REV4} }'); ` : '') + PAGE_RULES,
      n,
      tmode: 'dark',
      darkClass: true,
    })
// (c) plain CSS, no applyTheme: E.dark, three literals in a rule before the page rules
for (const [n, tmode] of [
  ...PRESETS.flatMap((p) => [
    [p, 'light'],
    [p, 'dark'],
  ]),
  ['b-4263EB', 'dark'],
  ['b-2563eb', 'light'],
]) {
  const w = want38(n, tmode)
  const decl = Object.entries(w.inline)
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ')
  add({
    id: `AC-39 (c) plain CSS literals on E.dark, themeToCSS page after / ${n} ${tmode}`,
    ac: 'AC-39',
    mode: 'dark',
    setup: `acc.addStyle('.section { ${decl} }'); ${PAGE_RULES} ${E38}.classList.add('dark');`,
    expect: exp(INSIDE_SECTION, w.hover),
    contrastOn: 'btn',
    minContrast: 4.5,
    fgWant: { btn: w.fg, btnDark: w.fg, btnDk2: w.fg },
    alpha1: INSIDE_SECTION,
  })
}

// ---- AC-40 (rev 5): nested subtrees. E = .section, F = the div holding deep + btn
const F40 = `${E38}.querySelector('[data-m="deep"]').parentElement`
const IN_F = ['deep', 'btn']
const E_NOT_F = INSIDE_SECTION.filter((p) => !IN_F.includes(p))
const call40 = (n, m, el) =>
  `A.${m === 'dark' ? 'applyDarkTheme' : 'applyTheme'}(T('${n}'), ${el});`
for (const [pg, mode, page, n1, m1, n2, m2] of [
  [
    'applyTheme(violet) page',
    'light',
    `A.applyTheme(T('violet'));`,
    'b-2563eb',
    'dark',
    'violet',
    'dark',
  ],
  [
    'applyTheme(violet) page',
    'light',
    `A.applyTheme(T('violet'));`,
    'violet',
    'dark',
    'b-2563eb',
    'dark',
  ],
  ['lightening dark page', 'dark', PAGE_B, 'b-4263EB', 'dark', 'ocean', 'dark'],
  [
    'applyTheme(violet) page',
    'light',
    `A.applyTheme(T('violet'));`,
    'violet',
    'light',
    'default',
    'light',
  ],
  ['default page', 'light', '', 'default', 'light', 'violet', 'light'],
]) {
  const w1 = want38(n1, m1)
  const w2 = want38(n2, m2)
  add({
    id: `AC-40 ${pg}: E ${n1} ${m1} / F ${n2} ${m2}`,
    ac: 'AC-40',
    mode,
    setup: `${page} ${call40(n1, m1, E38)} ${call40(n2, m2, F40)}`,
    expect: { ...exp(E_NOT_F, w1.hover), ...exp(IN_F, w2.hover) },
    fgWant: { btn: w2.fg, btnDark: w1.fg },
    contrastOn: 'btn',
    minContrast: 4.5,
    alpha1: INSIDE_SECTION,
  })
}

// ---- round-04 verifier's adversarial cases (ADV39) -------------------------
// (1) el = <body>. round-04 expected "everything takes the theme" (rev 5 D20);
// round-05 (rev 6, AC-41): <body> is treated like <html> — no --color-* on
// <body>, and every measured position (portals included) equals the same page
// without the call.
const ADV39_BODY_PAGES = [
  ['default page', 'light', ''],
  ['lightening dark page', 'dark', PAGE_B],
  ['themeToCSS page rules', 'dark', PAGE_RULES],
]
for (const [pg, mode, page] of ADV39_BODY_PAGES) {
  add({ id: `ADV39 el=<body> ref ${pg}`, ac: 'ADV39-ref', mode, setup: page })
  for (const [n, m] of [
    ['violet', 'dark'],
    ['b-2563eb', 'dark'],
    ['default', 'light'],
  ])
    add({
      id: `ADV39 el=<body> ${pg} / ${n} ${m}`,
      ac: 'ADV39',
      mode,
      setup: `${page} ${call40(n, m, 'document.body')}`,
      sameAs: `ADV39 el=<body> ref ${pg}`,
      sameRaw: true,
      expect: {}, // empty: turns on the contrast check below
      bodyNoColor: true,
      bodyTokens: themeOf(n)[m],
      htmlNoColor: true,
      contrastOn: 'btn',
      minContrast: 4.5,
    })
}

// ---- AC-41 (rev 6): applyTheme(T, document.body) is the same as no call -----
// 3 pages x (5 presets + createTheme #2563eb / #4263EB) x light / dark = 42.
// Every raw key (rest fill, rest colour, real-pointer hover, hover colour and
// every bg-primary-hover position) must equal the same page without the call.
const PAGES41 = [
  ['default page', 'light', ''],
  ['applyTheme(violet) page', 'light', `A.applyTheme(T('violet'));`],
  ['lightening dark page', 'dark', PAGE_B],
]
for (const [pg, mode, page] of PAGES41) {
  add({ id: `AC-41 ref ${pg}`, ac: 'AC-41-ref', mode, setup: page })
  for (const n of ['default', 'violet', 'neutral', 'ocean', 'forest', 'b-2563eb', 'b-4263EB'])
    for (const m of ['light', 'dark'])
      add({
        id: `AC-41 ${pg} / ${m === 'dark' ? 'applyDarkTheme' : 'applyTheme'}(${n}, body)`,
        ac: 'AC-41',
        mode,
        setup: `${page} ${call40(n, m, 'document.body')}`,
        sameAs: `AC-41 ref ${pg}`,
        sameRaw: true,
        expect: {}, // empty: turns on the contrast check below
        bodyNoColor: true,
        bodyTokens: themeOf(n)[m],
        htmlNoColor: true,
        contrastOn: 'btn',
        minContrast: 4.5,
      })
}

// (1b) el = #root (a <body> direct child): works like any deeper element
for (const [pg, mode, page] of [
  ['default page', 'light', ''],
  ['lightening dark page', 'dark', PAGE_B],
])
  for (const [n, m] of [
    ['violet', 'dark'],
    ['b-2563eb', 'dark'],
  ]) {
    const w = want38(n, m)
    add({
      id: `ADV39 el=#root ${pg} / ${n} ${m}`,
      ac: 'ADV39',
      mode,
      setup: `${page} ${call40(n, m, "document.getElementById('root')")}`,
      expect: exp(INSIDE_ROOT, w.hover),
      inline3: { sel: '#root', want: w.inline },
      alpha1: INSIDE_ROOT,
      contrastOn: 'btn',
      minContrast: 4.5,
    })
  }
// (2) consumer edits el's --primary (or --primary-hover-mix) by hand after applyTheme:
// the literal fill stays the theme's (documented: literals) — record only
add({
  id: 'ADV39 consumer sets --primary on el after applyTheme(violet, el) [record]',
  ac: 'ADV39-ref',
  setup: `A.applyTheme(T('violet'), ${E38}); ${E38}.style.setProperty('--primary', '0 80% 40%')`,
  inline3: { sel: '.section', want: want38('violet', 'light').inline },
  expect: exp(['deep', 'btn'], want38('violet', 'light').hover),
})
// (3) portal (a <body> child) while the theme sits on .section: keeps the page
for (const [pg, mode, page, ref] of [
  ['default page', 'light', '', L(INK)],
  ['lightening dark page', 'dark', PAGE_B, '@body:' + L('hsl(var(--primary))')],
])
  add({
    id: `ADV39 portal outside el keeps the page: ${pg} / violet dark on .section`,
    ac: 'ADV39',
    mode,
    setup: `${page} A.applyDarkTheme(T('violet'), ${E38})`,
    expect: { ...exp(OUTSIDE_ROOT, ref), deep: want38('violet', 'dark').hover },
  })
// (4) E.dark under a page whose `.dark` rule is more specific (html .dark) and later
add38({
  id: 'ADV39 E.dark, `html .dark { --primary… }` page rule later / violet dark',
  ac: 'ADV39',
  mode: 'dark',
  page:
    PAGE_RULES +
    ` acc.addStyle('html .dark { --primary: 221 83% 61%; --primary-foreground: 0 0% 0%; --primary-hover-mix: 0 0% 100%; }');`,
  n: 'violet',
  tmode: 'dark',
  darkClass: true,
})

// IF clause: --primary-hover-mix alone on a subtree has no effect
const IFS = [
  ['default light, E brand #2563eb', 'light', '', '--color-primary: #2563eb;', '0 0% 100%'],
  ['default light, no brand', 'light', '', '', '0 0% 100%'],
  ['default dark, no brand', 'dark', '', '', '0 0% 100%'],
  ['applyTheme(violet), no brand', 'light', `A.applyTheme(T('violet'))`, '', '0 0% 100%'],
  [
    'dark createTheme #2563eb, E brand #7c3aed',
    'dark',
    `A.applyDarkTheme(T('b-2563eb'))`,
    '--color-primary: #7c3aed;',
    '0 0% 0%',
  ],
  [
    'themeFileToCSS(#2563eb) light, nested E',
    'light',
    `acc.addStyle(A.themeFileToCSS({ primary: '#2563eb' }))`,
    '',
    '0 0% 100%',
  ],
]
for (const [n, mode, setup, brand, mix] of IFS) {
  add({
    id: `AC-37 IF ${n} + --primary-hover-mix: ${mix}`,
    ac: 'AC-37',
    mode,
    setup,
    style: `.section { ${brand} --primary-hover-mix: ${mix}; }`,
    sameAs: `AC-37 IF ref ${n}`,
    sameAll: true,
  })
  add({
    id: `AC-37 IF ref ${n}`,
    ac: 'AC-37-ref',
    mode,
    setup,
    style: brand ? `.section { ${brand} }` : '',
  })
}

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
      for (const m of BTNS) {
        out[m + ':rest'] = getComputedStyle(q(m)).backgroundColor
        out[m + ':restfg'] = getComputedStyle(q(m)).color
      }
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
        if (typeof e === 'string' && e.startsWith('@raw:')) {
          out[pos] = null
        } else if (typeof e === 'string') {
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
      const e = s.expect[pos]
      const want = typeof e === 'string' && e.startsWith('@raw:') ? raw[e.slice(5)] : refs[pos]
      const g8 = await rgbOf(got)
      const w8 = await rgbOf(want)
      const c = { pos, want, got, exact: got === want, near: close(g8, w8), g8, w8 }
      if (refs[pos + ':mix']) c.mix = refs[pos + ':mix']
      if (s.rgb) c.rgbOk = close(g8, s.rgb)
      c.pass = c.exact && (s.rgb ? c.rgbOk : true)
      r.checks.push(c)
    }
    if (s.fgWant) {
      for (const [pos, e] of Object.entries(s.fgWant)) {
        const w = await page.evaluate(
          ({ e, pos }) => window.__v.ref(e, window.__v.q(pos).parentElement),
          { e, pos }
        )
        const gw = await rgbOf(w)
        const gg = await rgbOf(raw[pos + ':fg'])
        r.checks.push({ pos: pos + ':fg', want: w, got: raw[pos + ':fg'], pass: close(gw, gg) })
      }
    }
    if (s.alpha1) {
      for (const pos of s.alpha1) {
        const g = await rgbOf(raw[pos])
        r.checks.push({ pos: pos + ':alpha', got: g[3], pass: g[3] === 1 })
      }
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
  if (s.literal && s.literal.engine === engine) {
    const got = raw[s.literal.pos]
    r.checks.push({
      pos: s.literal.pos + ' literal',
      want: s.literal.value,
      got,
      pass: got === s.literal.value,
    })
  }
  if (s.whiteOn) {
    const bg = await page.evaluate((c) => window.__v.rgba(c), raw[s.whiteOn])
    r.white = +contrast([255, 255, 255], bg).toFixed(2)
    if (s.expect) r.checks.push({ pos: 'white text', got: r.white, pass: r.white >= 4.5 })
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
  if (s.inline3) {
    const got = await page.evaluate(
      ({ sel, keys }) => {
        const el = document.querySelector(sel)
        return Object.fromEntries(keys.map((k) => [k, el.style.getPropertyValue(k).trim()]))
      },
      { sel: s.inline3.sel, keys: Object.keys(s.inline3.want) }
    )
    for (const [k, w] of Object.entries(s.inline3.want))
      r.checks.push({
        pos: `inline ${s.inline3.sel} ${k}`,
        want: w,
        got: got[k],
        pass: got[k] === w,
      })
  }
  if (s.htmlNoColor) {
    const props = await page.evaluate(() =>
      Array.from(document.documentElement.style).filter((p) => p.startsWith('--color-'))
    )
    r.checks.push({ pos: 'html inline --color-*', want: [], got: props, pass: props.length === 0 })
  }
  if (s.bodyNoColor) {
    const props = await page.evaluate(() =>
      Array.from(document.body.style).filter((p) => p.startsWith('--color-'))
    )
    r.checks.push({ pos: 'body inline --color-*', want: [], got: props, pass: props.length === 0 })
  }
  if (s.bodyTokens) {
    const got = await page.evaluate(
      (keys) =>
        Object.fromEntries(
          keys.map((k) => [k, document.body.style.getPropertyValue('--' + k).trim()])
        ),
      Object.keys(s.bodyTokens)
    )
    for (const [k, w] of Object.entries(s.bodyTokens))
      r.checks.push({ pos: `body token --${k}`, want: w, got: got[k], pass: got[k] === w })
  }
  r.pass = r.checks.every((c) => c.pass)
  results.push(r)
}
// AC-17 sameAs
for (const r of results) {
  const s = S.find((x) => x.id === r.id)
  if (!s.sameAs) continue
  const ref = results.find((x) => x.id === s.sameAs)
  const keys = s.sameRaw
    ? Object.keys(r.raw)
    : s.sameAll
      ? [...SPANS, ...BTNS]
      : ['btn', 'btnDark', 'deep']
  for (const m of keys) {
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
