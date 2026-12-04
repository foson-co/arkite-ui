#!/usr/bin/env node
/**
 * Independent acceptance checks (verifier, round 01) for
 * changes/2026-12-04-default-theme-soot — the ACs that need no browser.
 *
 * Written from 00-proposal.md, not from the implementation:
 *   - expected token values are parsed out of Appendix A in 00-proposal.md;
 *   - "baseline" is the published @arkite-ui/core@0.23.1 tarball from npm
 *     (extracted; pass its `package/` directory with --baseline), never the
 *     repo's own fixtures;
 *   - contrast, OKLab hover mixing and CIEDE2000 are re-implemented here.
 *
 * Usage (from the repository root, after `pnpm build`):
 *   mkdir -p /tmp/b && (cd /tmp/b && npm pack @arkite-ui/core@0.23.1 && tar -xzf *.tgz)
 *   node changes/2026-12-04-default-theme-soot/04-verify/acceptance/static-acceptance.mjs \
 *     --baseline /tmp/b/package
 *
 * Exit code 1 when any check fails.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import fc from 'fast-check'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '../../../..')
const args = process.argv.slice(2)
const baselineDir = path.resolve(args[args.indexOf('--baseline') + 1] ?? '')
if (!args.includes('--baseline') || !fs.existsSync(path.join(baselineDir, 'package.json'))) {
  console.error('--baseline <extracted 0.23.1 package dir> is required')
  process.exit(2)
}
const basePkg = JSON.parse(fs.readFileSync(path.join(baselineDir, 'package.json'), 'utf8'))
if (basePkg.version !== '0.23.1') throw new Error(`baseline is ${basePkg.version}, not 0.23.1`)

const read = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8')
const results = []
function check(ac, title, fn) {
  try {
    const detail = fn()
    results.push({ ac, title, pass: true, detail: detail ?? '' })
  } catch (e) {
    results.push({ ac, title, pass: false, detail: e.message })
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}
function sameMap(actual, expected, label) {
  const problems = []
  for (const [k, v] of Object.entries(expected)) {
    if (actual[k] !== v) problems.push(`${label} ${k}: got ${JSON.stringify(actual[k])}, want ${v}`)
  }
  assert(problems.length === 0, problems.join('; '))
}

// ─── CSS parsing (own parser: brace matching, comments stripped) ───
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}
/** Declarations of every top-level block whose prelude is exactly `selector`. */
function blockVars(cssRaw, selector) {
  const css = stripComments(cssRaw)
  const vars = {}
  let found = 0
  let depth = 0
  let preludeStart = 0
  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    if (ch === '{') {
      if (depth === 0) {
        const prelude = css.slice(preludeStart, i).trim()
        if (prelude === selector) {
          let d = 1
          let j = i + 1
          while (j < css.length && d > 0) {
            if (css[j] === '{') d++
            else if (css[j] === '}') d--
            j++
          }
          const body = css.slice(i + 1, j - 1)
          found++
          for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
            vars[m[1]] = m[2].trim().replace(/\s+/g, ' ')
          }
        }
      }
      depth++
    } else if (ch === '}') {
      depth--
      if (depth === 0) preludeStart = i + 1
    } else if (ch === ';' && depth === 0) {
      preludeStart = i + 1
    }
  }
  assert(found > 0, `no top-level "${selector}" block`)
  return vars
}

const css = read('src/styles/index.css')
const baseCss = fs.readFileSync(path.join(baselineDir, 'src/styles/index.css'), 'utf8')
const violetCss = read('src/styles/themes/violet.css')
const root = blockVars(css, ':root')
const dark = blockVars(css, '.dark')
const theme = blockVars(css, '@theme')
const bRoot = blockVars(baseCss, ':root')
const bDark = blockVars(baseCss, '.dark')
const bTheme = blockVars(baseCss, '@theme')

// ─── Appendix A, parsed from the proposal ───
const proposal = read('changes/2026-12-04-default-theme-soot/00-proposal.md')
const appendix = proposal.slice(proposal.indexOf('## 附錄 A'))
const A = { light: {}, dark: {} }
for (const m of appendix.matchAll(/^\| `(--[\w-]+)`\s*\| `([^`]+)`\s*\|[^|]*\| `([^`]+)`\s*\|/gm)) {
  A.light[m[1]] = m[2]
  A.dark[m[1]] = m[3]
}
assert(Object.keys(A.light).length === 21, `Appendix A rows parsed: ${Object.keys(A.light).length}`)

// ─── colour math ───
function hslToRgb(hsl) {
  const m = hsl.match(/^(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/)
  assert(m, `not an HSL triplet: ${hsl}`)
  const h = Number(m[1])
  const s = Number(m[2]) / 100
  const l = Number(m[3]) / 100
  const f = (n) => {
    const k = (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [f(0), f(8), f(4)]
}
const sat = (hsl) => Number(hsl.split(' ')[1].replace('%', ''))
const hue = (hsl) => Number(hsl.split(' ')[0])
const lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const lumRgb = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const lum = (hsl) => lumRgb(hslToRgb(hsl))
const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
const contrast = (x, y) => cr(lum(x), lum(y))
const hex = (hsl) =>
  '#' +
  hslToRgb(hsl)
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')

/** Luminance of color-mix(in oklab, c 88%, black). */
function hoverLum(hsl) {
  const [r, g, b] = hslToRgb(hsl).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  )
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const k = 0.88
  const L = k * (0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_)
  const a = k * (1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_)
  const bb = k * (0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_)
  const l3 = (L + 0.3963377774 * a + 0.2158037573 * bb) ** 3
  const m3 = (L - 0.1055613458 * a - 0.0638541728 * bb) ** 3
  const s3 = (L - 0.0894841775 * a - 1.291485548 * bb) ** 3
  const c = (v) => Math.min(1, Math.max(0, v))
  const R = c(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3)
  const G = c(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3)
  const B = c(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3)
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

function toLab(hsl) {
  const [r, g, b] = hslToRgb(hsl).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  )
  const X = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047
  const Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b
  const Z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116)
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]
}
function de00([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180
  const C1 = Math.hypot(a1, b1)
  const C2 = Math.hypot(a2, b2)
  const Cb = (C1 + C2) / 2
  const G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)))
  const a1p = (1 + G) * a1
  const a2p = (1 + G) * a2
  const C1p = Math.hypot(a1p, b1)
  const C2p = Math.hypot(a2p, b2)
  const h = (b, a) => {
    if (a === 0 && b === 0) return 0
    const d = Math.atan2(b, a) / rad
    return d < 0 ? d + 360 : d
  }
  const h1 = h(b1, a1p)
  const h2 = h(b2, a2p)
  const dL = L2 - L1
  const dC = C2p - C1p
  let dh = 0
  if (C1p * C2p !== 0) {
    dh = h2 - h1
    if (dh > 180) dh -= 360
    else if (dh < -180) dh += 360
  }
  const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh * rad) / 2)
  const Lb = (L1 + L2) / 2
  const Cbp = (C1p + C2p) / 2
  let hb = h1 + h2
  if (C1p * C2p !== 0) {
    if (Math.abs(h1 - h2) <= 180) hb = (h1 + h2) / 2
    else hb = h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2
  }
  const T =
    1 -
    0.17 * Math.cos((hb - 30) * rad) +
    0.24 * Math.cos(2 * hb * rad) +
    0.32 * Math.cos((3 * hb + 6) * rad) -
    0.2 * Math.cos((4 * hb - 63) * rad)
  const dTheta = 30 * Math.exp(-(((hb - 275) / 25) ** 2))
  const Rc = 2 * Math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7))
  const Sl = 1 + (0.015 * (Lb - 50) ** 2) / Math.sqrt(20 + (Lb - 50) ** 2)
  const Sc = 1 + 0.045 * Cbp
  const Sh = 1 + 0.015 * Cbp * T
  const Rt = -Math.sin(2 * dTheta * rad) * Rc
  return Math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh))
}
const dE = (x, y) => de00(toLab(x), toLab(y))

// ─── built artefacts: candidate (dist/) and published baseline ───
const cand = await import(pathToFileURL(path.join(repo, 'dist/theme.js')).href)
const base = await import(pathToFileURL(path.join(baselineDir, 'dist/theme.js')).href)
const candIndexCjs = createRequire(import.meta.url)(path.join(repo, 'dist/index.cjs'))
const candTw = (await import(pathToFileURL(path.join(repo, 'dist/tailwind-preset.js')).href))
  .default
const TOKEN_KEYS = Object.keys(base.defaultTheme.light)
assert(TOKEN_KEYS.length === 36, `ThemeTokens keys in baseline: ${TOKEN_KEYS.length}`)
const MODES = ['light', 'dark']

// ═══ A. default tokens ═══
check('AC-01', 'Appendix A light values are declared verbatim on :root', () => {
  sameMap(root, A.light, ':root')
  return `${Object.keys(A.light).length} variables`
})
check('AC-01', 'Appendix A dark values are declared verbatim in the .dark block', () => {
  const { '--radius': radius, ...rest } = A.dark
  sameMap(dark, rest, '.dark')
  // --radius: not declared in .dark at baseline either; resolved by inheritance.
  assert(
    dark['--radius'] === undefined || dark['--radius'] === radius,
    `.dark --radius ${dark['--radius']}`
  )
  return `${Object.keys(rest).length} variables; --radius ${dark['--radius'] === undefined ? 'inherited from :root (not declared in .dark, same as 0.23.1)' : 'declared'}; :root value ${root['--radius']}`
})
check('AC-02', '[property] themePresets.default == index.css for every ThemeTokens key', () => {
  const p = cand.themePresets.default
  assert(
    JSON.stringify(Object.keys(p.light)) === JSON.stringify(TOKEN_KEYS) &&
      JSON.stringify(Object.keys(p.dark)) === JSON.stringify(TOKEN_KEYS),
    'key set differs from ThemeTokens'
  )
  const problems = []
  for (const k of TOKEN_KEYS) {
    if (root[`--${k}`] !== p.light[k])
      problems.push(`light ${k}: css ${root[`--${k}`]} vs ts ${p.light[k]}`)
    const d = dark[`--${k}`] ?? (k === 'radius' ? root['--radius'] : undefined)
    if (d !== p.dark[k]) problems.push(`dark ${k}: css ${d} vs ts ${p.dark[k]}`)
  }
  assert(problems.length === 0, problems.join('; '))
  return `${TOKEN_KEYS.length} keys x 2 modes (dark radius via :root inheritance)`
})
check('AC-03', 'light --background and --card are 0 0% 100%', () => {
  assert(root['--background'] === '0 0% 100%' && root['--card'] === '0 0% 100%', 'not white')
})
check('AC-04', 'status / presence / chart-2,4,5 / fonts / shadows identical to npm 0.23.1', () => {
  const groups = ['success', 'warning', 'destructive', 'info']
  const names = groups.flatMap((g) => [
    `--${g}`,
    `--${g}-foreground`,
    `--${g}-soft`,
    `--${g}-soft-foreground`,
    `--${g}-border`,
  ])
  names.push('--status-online', '--status-offline', '--status-busy', '--status-away')
  names.push('--chart-2', '--chart-4', '--chart-5')
  const problems = []
  for (const n of names) {
    assert(bRoot[n] && bDark[n], `baseline lacks ${n}`)
    if (root[n] !== bRoot[n]) problems.push(`:root ${n} ${root[n]} != ${bRoot[n]}`)
    if (dark[n] !== bDark[n]) problems.push(`.dark ${n} ${dark[n]} != ${bDark[n]}`)
  }
  const themeNames = [
    '--font-sans',
    '--font-mono',
    ...Object.keys(bTheme).filter((k) => k.startsWith('--shadow-')),
  ]
  assert(themeNames.length === 11, `expected 2 fonts + 9 shadows, got ${themeNames.length}`)
  for (const n of themeNames) {
    if (theme[n] !== bTheme[n]) problems.push(`@theme ${n} differs`)
  }
  // Nothing outside Appendix A moved, in either block.
  for (const [n, v] of Object.entries(bRoot)) {
    if (!(n in A.light) && root[n] !== v) problems.push(`:root ${n} changed outside Appendix A`)
  }
  for (const [n, v] of Object.entries(bDark)) {
    if (!(n in A.dark) && dark[n] !== v) problems.push(`.dark ${n} changed outside Appendix A`)
  }
  for (const n of Object.keys(root)) if (!(n in bRoot)) problems.push(`:root gained ${n}`)
  for (const n of Object.keys(dark)) if (!(n in bDark)) problems.push(`.dark gained ${n}`)
  // …and of @theme only --radius-md / --radius-sm changed.
  const themeChanged = Object.keys({ ...theme, ...bTheme }).filter((k) => theme[k] !== bTheme[k])
  if (themeChanged.sort().join() !== '--radius-md,--radius-sm')
    problems.push(`@theme changed: ${themeChanged}`)
  assert(problems.length === 0, problems.join('; '))
  return `${names.length} vars x 2 modes + ${themeNames.length} @theme; @theme diff = --radius-md, --radius-sm only`
})
check('AC-05', 'chrome saturation <= 20%; ochre only in ring and chart-1', () => {
  const chrome = [
    'primary',
    'primary-foreground',
    'secondary',
    'secondary-foreground',
    'accent',
    'accent-foreground',
    'background',
    'foreground',
    'card',
    'card-foreground',
    'muted',
    'muted-foreground',
    'border',
    'input',
  ]
  const problems = []
  let max = 0
  for (const [mode, vars] of [
    ['light', root],
    ['dark', dark],
  ]) {
    for (const k of chrome) {
      const s = sat(vars[`--${k}`])
      max = Math.max(max, s)
      if (s > 20) problems.push(`${mode} ${k} saturation ${s}%`)
    }
    const ochre = Object.entries(A[mode])
      .filter(([n, v]) => {
        if (n === '--radius') return false
        const changed = v !== (mode === 'light' ? bRoot : bDark)[n]
        return changed && hue(v) >= 25 && hue(v) <= 35 && sat(v) >= 50
      })
      .map(([n]) => n)
      .sort()
    if (ochre.join() !== '--chart-1,--ring') problems.push(`${mode} ochre in: ${ochre}`)
    // The stylesheet itself (not just the table).
    const ochreCss = Object.entries(vars)
      .filter(([, v]) => /^\d/.test(v) && v.includes('%'))
      .filter(([n, v]) => v !== (mode === 'light' ? bRoot : bDark)[n])
      .filter(([, v]) => hue(v) >= 25 && hue(v) <= 35 && sat(v) >= 50)
      .map(([n]) => n)
      .sort()
    if (ochreCss.join() !== '--chart-1,--ring') problems.push(`${mode} css ochre in: ${ochreCss}`)
  }
  assert(problems.length === 0, problems.join('; '))
  return `max chrome saturation ${max}%`
})
check('AC-06', 'no --color-foson-brand, no Foson swatch values under src/styles', () => {
  const swatches = ['#85301f', '#63261a', '#dd5f37', '#c8822f']
  const files = fs
    .readdirSync(path.join(repo, 'src/styles'), { recursive: true })
    .filter((f) => String(f).endsWith('.css'))
  assert(files.length === 2, `css files under src/styles: ${files}`)
  const problems = []
  for (const f of files) {
    const text = read('src/styles', String(f))
    if (/--color-foson-brand/.test(text)) problems.push(`${f} defines --color-foson-brand`)
    const lower = stripComments(text).toLowerCase()
    for (const s of swatches) if (lower.includes(s)) problems.push(`${f} contains ${s}`)
    for (const m of stripComments(text).matchAll(
      /:\s*(\d+(?:\.\d+)? \d+(?:\.\d+)?% \d+(?:\.\d+)?%)\s*;/g
    )) {
      if (swatches.includes(hex(m[1]))) problems.push(`${f}: ${m[1]} = ${hex(m[1])}`)
    }
  }
  for (const v of [...Object.values(A.light), ...Object.values(A.dark)]) {
    if (v.includes('%') && swatches.includes(hex(v))) problems.push(`Appendix A ${v}`)
  }
  assert(problems.length === 0, problems.join('; '))
  return `${files.length} files`
})

// ═══ B. radius (static part) ═══
check('AC-11', 'tailwind preset borderRadius is equivalent to @theme --radius-*', () => {
  const br = candTw.theme.extend.borderRadius
  const evalExpr = (expr, r) => {
    // CSS max()/min()/calc() with px lengths → JS.
    const js = expr
      .replaceAll('var(--radius)', `(${r})`)
      .replaceAll('calc(', '(')
      .replaceAll('max(', 'Math.max(')
      .replaceAll('min(', 'Math.min(')
      .replace(/(\d+(?:\.\d+)?)px/g, '$1')
    assert(/^[\d\s().,+\-*/Mathminx]+$/.test(js), `unexpected expression: ${expr}`)
    return Function(`return ${js}`)()
  }
  for (const k of ['lg', 'md', 'sm']) {
    for (let h = 0; h <= 3200; h++) {
      const r = h / 100
      const a = evalExpr(br[k], r)
      const b = evalExpr(theme[`--radius-${k}`], r)
      assert(a === b, `${k} differs at r=${r}: preset ${a}, css ${b}`)
      const want = k === 'lg' ? r : Math.max(r - (k === 'md' ? 2 : 4), Math.min(r, 2))
      assert(Math.abs(b - want) < 1e-9, `${k} at r=${r}: ${b}, AC-07 formula ${want}`)
      if (r >= 6 && k !== 'lg') {
        const old = evalExpr(bTheme[`--radius-${k}`], r)
        assert(Math.abs(b - old) < 1e-9, `${k} at r=${r} differs from baseline formula`)
      }
    }
  }
  return `lg/md/sm evaluated for r = 0..32px step 0.01 (3201 points each); md="${br.md}"`
})

// ═══ D. theme API ═══
check(
  'AC-17',
  'themePresets has exactly default, violet, neutral, ocean, forest; violet == 0.23.1 default',
  () => {
    assert(
      Object.keys(cand.themePresets).join() === 'default,violet,neutral,ocean,forest',
      `keys: ${Object.keys(cand.themePresets)}`
    )
    assert(cand.themePresets.violet === cand.violetTheme, 'not the same object (theme entry)')
    assert(
      candIndexCjs.themePresets.violet === candIndexCjs.violetTheme,
      'not the same object (main entry)'
    )
    assert(cand.violetTheme.name === 'violet', `name ${cand.violetTheme.name}`)
    for (const m of MODES) {
      assert(
        JSON.stringify(cand.violetTheme[m]) === JSON.stringify(base.defaultTheme[m]),
        `violet.${m} differs from published 0.23.1 defaultTheme.${m}`
      )
    }
    assert(cand.themePresets.default.name === 'default', 'default name changed')
    return 'compared with dist/theme.js of the npm tarball'
  }
)
check('AC-18', 'neutral / ocean / forest identical to npm 0.23.1', () => {
  for (const n of ['neutral', 'ocean', 'forest']) {
    assert(
      JSON.stringify(cand.themePresets[n]) === JSON.stringify(base.themePresets[n]),
      `${n} differs`
    )
  }
})

const hexChar = fc.constantFrom(...'0123456789abcdefABCDEF')
const hexColor = fc
  .oneof(
    fc.array(hexChar, { minLength: 3, maxLength: 3 }),
    fc.array(hexChar, { minLength: 6, maxLength: 6 })
  )
  .map((a) => '#' + a.join(''))
const radiusArb = fc
  .tuple(
    fc.oneof(fc.integer({ min: 0, max: 64 }), fc.double({ min: 0, max: 4, noNaN: true })),
    fc.constantFrom('rem', 'px', 'em')
  )
  .map(([n, u]) => `${Number(n.toFixed(3))}${u}`)
const optionsArb = fc.record(
  {
    primary: hexColor,
    accent: hexColor,
    radius: radiusArb,
    name: fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s.trim() !== ''),
  },
  { requiredKeys: ['primary'] }
)
check('AC-19', '[property] createTheme(o) deep-equals the published 0.23.1 createTheme(o)', () => {
  const runs = 3000
  fc.assert(
    fc.property(optionsArb, (o) => {
      const a = JSON.stringify(cand.createTheme({ ...o }))
      const b = JSON.stringify(base.createTheme({ ...o }))
      if (a !== b) throw new Error(`createTheme differs for ${JSON.stringify(o)}`)
    }),
    { numRuns: runs }
  )
  return `${runs} generated inputs against dist/theme.js from npm`
})
check('AC-19', '[property] themeFileToCSS(o) is byte-identical to 0.23.1', () => {
  const runs = 3000
  fc.assert(
    fc.property(
      optionsArb,
      fc.option(fc.constantFrom(':root', '.brand', '[data-theme="x"]'), { nil: undefined }),
      (o, selector) => {
        const opt = selector ? { selector, source: 'x.json' } : {}
        const a = cand.themeFileToCSS({ ...o }, opt)
        const b = base.themeFileToCSS({ ...o }, opt)
        if (a !== b) throw new Error(`themeFileToCSS differs for ${JSON.stringify(o)}`)
      }
    ),
    { numRuns: runs }
  )
  // Exhaustive over all 4096 three-digit hex primaries as well.
  let n = 0
  for (let i = 0; i < 4096; i++) {
    const primary = '#' + i.toString(16).padStart(3, '0')
    assert(
      cand.themeFileToCSS({ primary }) === base.themeFileToCSS({ primary }),
      `differs for ${primary}`
    )
    n++
  }
  // Brand consumers named in the proposal.
  for (const o of [
    { name: 'Ark CRM', primary: '#2563eb', radius: '0.5rem' },
    { name: 'mutantgo', primary: '#4263EB' },
    { primary: '#10b981' },
  ]) {
    assert(cand.themeFileToCSS(o) === base.themeFileToCSS(o), `differs for ${JSON.stringify(o)}`)
    assert(
      JSON.stringify(cand.createTheme(o)) === JSON.stringify(base.createTheme(o)),
      `createTheme differs for ${JSON.stringify(o)}`
    )
  }
  return `${runs} generated + ${n} exhaustive 3-digit primaries + 3 consumer inputs`
})
check('AC-20', 'CLI `theme apply --print` output is byte-identical to the 0.23.1 CLI', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'soot-verify-theme-'))
  try {
    fs.writeFileSync(
      path.join(dir, 'arkite.theme.json'),
      '{"name":"Ark CRM","primary":"#2563eb","radius":"0.5rem"}'
    )
    const run = (cli) =>
      execFileSync('node', [cli, 'theme', 'apply', '--print'], { cwd: dir, encoding: 'utf8' })
    const a = run(path.join(repo, 'cli/init.mjs'))
    const b = run(path.join(baselineDir, 'cli/init.mjs'))
    assert(a.includes('--primary: 221 83% 53%'), 'candidate output lacks the expected primary')
    assert(a === b, 'CLI output differs from 0.23.1')
    return `${a.length} bytes, identical`
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

const vRoot = blockVars(violetCss, ':root')
const vDark = blockVars(violetCss, '.dark')
check('AC-22', '[property] violet.css covers every ThemeTokens key and equals violetTheme', () => {
  const problems = []
  for (const [mode, vars] of [
    ['light', vRoot],
    ['dark', vDark],
  ]) {
    for (const k of TOKEN_KEYS) {
      if (vars[`--${k}`] !== cand.violetTheme[mode][k])
        problems.push(`${mode} ${k}: css ${vars[`--${k}`]} vs ts ${cand.violetTheme[mode][k]}`)
    }
    const extra = Object.keys(vars).filter(
      (n) => !TOKEN_KEYS.includes(n.slice(2)) && !['--chart-1', '--chart-3'].includes(n)
    )
    if (extra.length) problems.push(`${mode} extra vars: ${extra}`)
  }
  assert(problems.length === 0, problems.join('; '))
  assert(!/@theme|@import\s+['"u]/.test(stripComments(violetCss)), 'contains @theme or @import')
  return `${TOKEN_KEYS.length} keys x 2 modes; no @theme / @import`
})
check(
  'AC-21',
  'violet.css (static) restores every 0.23.1 default value incl. chart-1 / chart-3',
  () => {
    const problems = []
    for (const [mode, v, b, bInherit] of [
      ['light', vRoot, bRoot, {}],
      ['dark', vDark, bDark, { '--radius': bRoot['--radius'] }],
    ]) {
      for (const k of [...TOKEN_KEYS.map((t) => `--${t}`), '--chart-1', '--chart-3']) {
        const want = b[k] ?? bInherit[k]
        if (v[k] !== want) problems.push(`${mode} ${k}: ${v[k]} vs baseline ${want}`)
      }
    }
    // Every variable the default theme changed is restored — nothing the soot
    // stylesheet moved is left behind by violet.css.
    for (const [mode, now, b, v] of [
      ['light', root, bRoot, vRoot],
      ['dark', dark, bDark, vDark],
    ]) {
      for (const [n, val] of Object.entries(now)) {
        if (b[n] !== val && v[n] !== b[n]) problems.push(`${mode} ${n} changed but not restored`)
      }
    }
    assert(problems.length === 0, problems.join('; '))
    return 'vs src/styles/index.css of the npm tarball (cascade checked in the browser suite)'
  }
)

// ═══ E. contrast ═══
const PAIRS = [
  ['primary', 'primary-foreground'],
  ['secondary', 'secondary-foreground'],
  ['accent', 'accent-foreground'],
  ['success', 'success-foreground'],
  ['warning', 'warning-foreground'],
  ['destructive', 'destructive-foreground'],
  ['info', 'info-foreground'],
  ['background', 'foreground'],
  ['card', 'card-foreground'],
  ['muted', 'muted-foreground'],
  ['success-soft', 'success-soft-foreground'],
  ['warning-soft', 'warning-soft-foreground'],
  ['destructive-soft', 'destructive-soft-foreground'],
  ['info-soft', 'info-soft-foreground'],
]
const eachPresetMode = (fn) => {
  for (const [name, p] of Object.entries(cand.themePresets))
    for (const m of MODES) fn(name, m, p[m])
}
check('AC-26', '[property] 14 fg/bg pairs >= 4.5:1 for 5 presets x 2 modes (exhaustive)', () => {
  let min = Infinity
  let where = ''
  const bad = []
  eachPresetMode((name, m, t) => {
    for (const [bg, fg] of PAIRS) {
      const c = contrast(t[fg], t[bg])
      if (c < min) [min, where] = [c, `${name}.${m} ${fg}/${bg}`]
      if (c < 4.5) bad.push(`${name}.${m} ${fg}/${bg} ${c.toFixed(2)}`)
    }
  })
  assert(bad.length === 0, bad.join('; '))
  return `140 pairs; min ${min.toFixed(2)} (${where})`
})
check('AC-27', 'extended text pairs of the default theme >= 4.5:1', () => {
  const list = [
    ['muted-foreground', 'background'],
    ['muted-foreground', 'card'],
    ['muted-foreground', 'secondary'],
    ['foreground', 'muted'],
    ['foreground', 'secondary'],
    ['primary', 'background'],
    ['primary', 'card'],
    ['primary', 'muted'],
  ]
  let min = Infinity
  let where = ''
  const bad = []
  for (const [m, vars] of [
    ['light', root],
    ['dark', dark],
  ]) {
    for (const [fg, bg] of list) {
      const c = contrast(vars[`--${fg}`], vars[`--${bg}`])
      if (c < min) [min, where] = [c, `${m} ${fg}/${bg}`]
      if (c < 4.5) bad.push(`${m} ${fg}/${bg} ${c.toFixed(2)}`)
    }
  }
  assert(bad.length === 0, bad.join('; '))
  return `16 pairs from index.css; min ${min.toFixed(2)} (${where})`
})
check(
  'AC-28',
  '[property] opaque ring >= 3:1 on background/card/muted/secondary, 5 presets x 2 modes',
  () => {
    let min = Infinity
    let where = ''
    const bad = []
    eachPresetMode((name, m, t) => {
      for (const bg of ['background', 'card', 'muted', 'secondary']) {
        const c = contrast(t.ring, t[bg])
        if (c < min) [min, where] = [c, `${name}.${m} ring/${bg}`]
        if (c < 3) bad.push(`${name}.${m} ring/${bg} ${c.toFixed(2)}`)
      }
    })
    assert(bad.length === 0, bad.join('; '))
    const d = cand.themePresets.default
    const row = (t) =>
      ['background', 'card', 'muted', 'secondary']
        .map((b) => contrast(t.ring, t[b]).toFixed(2))
        .join('/')
    return `40 pairs; min ${min.toFixed(2)} (${where}); default light ${row(d.light)}, dark ${row(d.dark)}`
  }
)
check('AC-29', 'ring == primary for the 4 non-default presets; hover shades >= 4.5:1', () => {
  const bad = []
  let min = Infinity
  let where = ''
  eachPresetMode((name, m, t) => {
    if (name !== 'default' && t.ring !== t.primary) bad.push(`${name}.${m} ring != primary`)
    for (const k of ['primary', 'destructive']) {
      const c = cr(hoverLum(t[k]), lum(t[`${k}-foreground`]))
      if (c < min) [min, where] = [c, `${name}.${m} ${k}`]
      if (c < 4.5) bad.push(`${name}.${m} hover(${k}) ${c.toFixed(2)}`)
    }
  })
  assert(bad.length === 0, bad.join('; '))
  const d = cand.themePresets.default
  return `min hover contrast ${min.toFixed(2)} (${where}); default primary hover light ${cr(hoverLum(d.light.primary), lum(d.light['primary-foreground'])).toFixed(2)}, dark ${cr(hoverLum(d.dark.primary), lum(d.dark['primary-foreground'])).toFixed(2)}`
})
check(
  'AC-30',
  'chart palette: pairwise dE00 >= 15, chart-1 vs warning/destructive >= 15, chart-1/3 >= 3:1',
  () => {
    // Self-test of the dE00 implementation (Sharma et al. 2005, pairs 1, 17, 20, 25).
    const ref = [
      [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
      [[50, 2.5, 0], [61, -5, 29], 22.8977],
      [[50, 2.5, 0], [58, 24, 15], 19.4535],
      [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
    ]
    for (const [x, y, want] of ref) {
      assert(Math.abs(de00(x, y) - want) < 1e-4, `dE00 self-test ${de00(x, y)} vs ${want}`)
    }
    const bad = []
    const out = []
    for (const [m, vars] of [
      ['light', root],
      ['dark', dark],
    ]) {
      let min = Infinity
      let where = ''
      for (let i = 1; i <= 5; i++) {
        for (let j = i + 1; j <= 5; j++) {
          const d = dE(vars[`--chart-${i}`], vars[`--chart-${j}`])
          if (d < min) [min, where] = [d, `chart-${i}/chart-${j}`]
          if (d < 15) bad.push(`${m} chart-${i}/chart-${j} ${d.toFixed(1)}`)
        }
      }
      const w = dE(vars['--chart-1'], vars['--warning'])
      const de = dE(vars['--chart-1'], vars['--destructive'])
      if (w < 15) bad.push(`${m} chart-1/warning ${w.toFixed(1)}`)
      if (de < 15) bad.push(`${m} chart-1/destructive ${de.toFixed(1)}`)
      const cs = []
      for (const c of ['--chart-1', '--chart-3']) {
        for (const bg of ['--background', '--card']) {
          const k = contrast(vars[c], vars[bg])
          cs.push(k.toFixed(2))
          if (k < 3) bad.push(`${m} ${c} on ${bg} ${k.toFixed(2)}`)
        }
      }
      out.push(
        `${m}: min pair ${min.toFixed(1)} (${where}), vs warning ${w.toFixed(1)}, vs destructive ${de.toFixed(1)}, contrast ${cs.join('/')}`
      )
    }
    assert(bad.length === 0, bad.join('; '))
    // The baseline palette must fail the same check — the detector is not blind.
    const baseMin = Math.min(
      dE(bRoot['--chart-1'], bRoot['--chart-4']),
      dE(bDark['--chart-1'], bDark['--chart-4'])
    )
    assert(baseMin < 15, `baseline chart-1/chart-4 unexpectedly ${baseMin}`)
    return (
      out.join(' | ') +
      ` | 0.23.1 chart-1/chart-4 = ${dE(bRoot['--chart-1'], bRoot['--chart-4']).toFixed(1)} / ${dE(bDark['--chart-1'], bDark['--chart-4']).toFixed(1)}`
    )
  }
)

// ═══ D/F. packaging, CLI, generated files, docs ═══
const packDir = fs.mkdtempSync(path.join(os.tmpdir(), 'soot-verify-pack-'))
let tarFiles = []
let consumerDir = ''
check(
  'AC-23',
  'packed tarball ships violet.css and a consumer resolves @arkite-ui/core/themes/violet.css',
  () => {
    execFileSync('pnpm', ['pack', '--pack-destination', packDir], { cwd: repo, encoding: 'utf8' })
    const tgz = fs.readdirSync(packDir).find((f) => f.endsWith('.tgz'))
    assert(tgz, 'no tarball produced')
    consumerDir = path.join(packDir, 'consumer')
    const dest = path.join(consumerDir, 'node_modules/@arkite-ui/core')
    fs.mkdirSync(dest, { recursive: true })
    execFileSync('tar', ['-xzf', path.join(packDir, tgz), '-C', dest, '--strip-components=1'])
    fs.writeFileSync(path.join(consumerDir, 'package.json'), '{"name":"c","private":true}')
    tarFiles = fs.readdirSync(dest, { recursive: true }).map(String)
    assert(tarFiles.includes('src/styles/themes/violet.css'), 'violet.css not in tarball')
    const pkg = JSON.parse(fs.readFileSync(path.join(dest, 'package.json'), 'utf8'))
    assert(
      pkg.exports['./themes/violet.css'] === './src/styles/themes/violet.css',
      `exports: ${pkg.exports['./themes/violet.css']}`
    )
    const req = createRequire(path.join(consumerDir, 'package.json'))
    const found = fs.realpathSync(req.resolve('@arkite-ui/core/themes/violet.css'))
    assert(
      found === fs.realpathSync(path.join(dest, 'src/styles/themes/violet.css')),
      `resolved to ${found}`
    )
    assert(
      fs.readFileSync(found, 'utf8') === violetCss,
      'tarball violet.css differs from the working tree'
    )
    // Other export keys are untouched relative to 0.23.1.
    for (const [k, v] of Object.entries(basePkg.exports)) {
      assert(k in pkg.exports, `export ${k} removed`)
      if (typeof v === 'string') assert(pkg.exports[k] === v, `export ${k} retargeted`)
    }
    return `${tgz}; ${Object.keys(pkg.exports).length} export keys`
  }
)
check(
  'AC-37',
  'tarball has nothing under changes/, no test files; size-limit budgets not raised',
  () => {
    assert(tarFiles.length > 0, 'tarball not unpacked')
    const leaked = tarFiles.filter(
      (f) => f.startsWith('changes') || /\.test\.|__fixtures__/.test(f)
    )
    assert(leaked.length === 0, `leaked: ${leaked.slice(0, 5)}`)
    const styles = tarFiles.filter((f) => f.startsWith('src/styles/') && f.includes('.'))
    assert(
      styles.sort().join() === 'src/styles/index.css,src/styles/themes/violet.css',
      `src/styles: ${styles}`
    )
    const now = JSON.parse(read('package.json'))['size-limit']
    const before = JSON.parse(
      execFileSync('git', ['show', 'v0.23.1:package.json'], { cwd: repo, encoding: 'utf8' })
    )['size-limit']
    const main = JSON.parse(
      execFileSync('git', ['show', 'origin/main:package.json'], { cwd: repo, encoding: 'utf8' })
    )['size-limit']
    const kb = (s) => Number(s.replace(' kB', ''))
    for (const e of now) {
      for (const [label, ref] of [
        ['v0.23.1', before],
        ['origin/main', main],
      ]) {
        const prev = ref.find((b) => b.path === e.path)
        assert(prev, `${e.path} has no ${label} budget`)
        assert(kb(e.limit) <= kb(prev.limit), `${e.path} raised vs ${label}`)
      }
    }
    // !20 (already on origin/main) replaced the index.js / motion.js budgets with
    // the verify:treeshake gate; this change must not add or drop any entry.
    assert(
      JSON.stringify(now) === JSON.stringify(main),
      'size-limit config differs from origin/main'
    )
    return `${tarFiles.length} entries; budgets ${now.map((e) => `${e.path} ${e.limit}`).join(', ')} — identical to origin/main, none above v0.23.1`
  }
)
check(
  'AC-24',
  '`arkite-ui init` in an empty project writes no violet values; createTheme( only in comments',
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'soot-verify-init-'))
    try {
      execFileSync('node', [path.join(repo, 'cli/init.mjs'), 'init', '--dry-run', '--pm', 'pnpm'], {
        cwd: dir,
        encoding: 'utf8',
      })
      const files = fs
        .readdirSync(dir, { recursive: true })
        .map(String)
        .filter((f) => fs.statSync(path.join(dir, f)).isFile())
      assert(files.length >= 2, `generated files: ${files}`)
      const problems = []
      for (const f of files) {
        const text = fs.readFileSync(path.join(dir, f), 'utf8')
        for (const s of ['#635bff', '#00d4aa', '250 100% 65%']) {
          if (text.toLowerCase().includes(s)) problems.push(`${f} contains ${s}`)
        }
        const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
        if (code.includes('createTheme(')) problems.push(`${f}: createTheme( outside a comment`)
        for (const m of text.matchAll(/https?:\/\/[^\s'")]+/g)) {
          if (!/^https:\/\/(ui\.foson\.co|github\.com\/foson-co\/arkite-ui)(\/|$)/.test(m[0]))
            problems.push(`${f}: link ${m[0]}`)
        }
      }
      assert(problems.length === 0, problems.join('; '))
      // Sanity: the 0.23.1 CLI fails this same check.
      const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'soot-verify-init0-'))
      execFileSync(
        'node',
        [path.join(baselineDir, 'cli/init.mjs'), 'init', '--dry-run', '--pm', 'pnpm'],
        { cwd: dir2, encoding: 'utf8' }
      )
      const old = fs.readFileSync(path.join(dir2, 'src/lib/theme.ts'), 'utf8')
      fs.rmSync(dir2, { recursive: true, force: true })
      assert(old.includes('#635bff'), 'control: 0.23.1 template should contain #635bff')
      return `files: ${files.join(', ')}; control (0.23.1 CLI) contains #635bff`
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }
)
check('AC-25', 'api-report.txt differs from v0.23.1 in exactly the three theme lines', () => {
  const before = execFileSync('git', ['show', 'v0.23.1:api-report.txt'], {
    cwd: repo,
    encoding: 'utf8',
  }).split('\n')
  const after = read('api-report.txt').split('\n')
  const removed = before.filter((l) => !after.includes(l))
  const added = after.filter((l) => !before.includes(l))
  // Lines !20 (already on main) contributed are not this change's.
  const mainReport = execFileSync('git', ['show', 'origin/main:api-report.txt'], {
    cwd: repo,
    encoding: 'utf8',
  }).split('\n')
  const addedHere = added.filter((l) => !mainReport.includes(l))
  const removedHere = removed.filter((l) => mainReport.includes(l))
  assert(
    addedHere.length === 3 && removedHere.length === 2,
    `added ${addedHere.length}, removed ${removedHere.length}:\n+ ${addedHere.join('\n+ ')}\n- ${removedHere.join('\n- ')}`
  )
  assert(
    addedHere.some((l) => /violetTheme/.test(l) && !/themePresets|ThemePresetName/.test(l)),
    'no violetTheme export line'
  )
  assert(
    addedHere.some((l) => /ThemePresetName/.test(l) && /"violet"/.test(l)),
    'ThemePresetName lacks "violet"'
  )
  assert(
    addedHere.some((l) => /themePresets/.test(l) && /violet/.test(l)),
    'themePresets type lacks violet'
  )
  const cardLine = (r) => r.find((l) => /shadow\??:/.test(l) && /CardProps|"none"/.test(l))
  assert(cardLine(before) === cardLine(after), 'CardProps.shadow type changed')
  return `+3 / -2 lines vs v0.23.1 (after discounting origin/main); total diff vs origin/main: +${after.filter((l) => !mainReport.includes(l)).length} -${mainReport.filter((l) => !after.includes(l)).length}`
})
check(
  'AC-32',
  'generated files are in sync with the build (no diff after pnpm build / api-surface)',
  () => {
    const out = execFileSync(
      'git',
      ['status', '--porcelain', '--', 'llms.txt', 'llms-full.txt', 'api-report.txt'],
      { cwd: repo, encoding: 'utf8' }
    )
    assert(out.trim() === '', `dirty: ${out}`)
    // The packed copies are the same bytes as the committed ones.
    const dest = path.join(consumerDir, 'node_modules/@arkite-ui/core')
    for (const f of ['llms.txt', 'llms-full.txt', 'DESIGN.md']) {
      assert(fs.readFileSync(path.join(dest, f), 'utf8') === read(f), `${f} in tarball differs`)
    }
    assert(
      read('llms-full.txt').includes(read('DESIGN.md').trim().split('\n').slice(0, 40).join('\n')),
      'llms-full.txt does not embed the current DESIGN.md head'
    )
    return 'run after `pnpm build` and `vitest run src/api-surface.test.ts`'
  }
)
check('AC-31', 'DESIGN.md statements', () => {
  const d = read('DESIGN.md')
  const must = [
    [/0\.125rem/, '--radius 0.125rem'],
    [/border/i, 'cards layered by border'],
    [/@import ['"]@arkite-ui\/core\/themes\/violet\.css['"]/, 'violet import'],
    [/@arkite-ui\/core\/tokens/, 'Contrast Audit audits tokens entry'],
    [/createTheme\(\)[^\n]*violet|violet[^\n]*createTheme\(\)/i, 'createTheme built on violet'],
  ]
  for (const [re, label] of must) assert(re.test(d), `missing: ${label}`)
  for (const p of ['default', 'violet', 'neutral', 'ocean', 'forest'])
    assert(new RegExp('`' + p + '`').test(d), `preset ${p} not listed`)
  const mustNot = [
    [/`--radius` \(0\.5rem\)/, '"--radius (0.5rem)"'],
    [/Cards sit at `xs\/sm`/, '"Cards sit at xs/sm"'],
  ]
  for (const [re, label] of mustNot) assert(!re.test(d), `still present: ${label}`)
  const rows = d.split('\n').filter((l) => /^\|\s*`(primary|accent)`/.test(l))
  assert(rows.length >= 2, 'no primary/accent rows in the core table')
  for (const r of rows) assert(!/violet|teal/i.test(r), `row still says violet/teal: ${r}`)
  return `core rows: ${rows.map((r) => r.replace(/\s+/g, ' ').slice(0, 70)).join(' // ')}`
})
check('AC-33', 'Stripe-inspired only next to violet; five presets in the public docs', () => {
  const out = execFileSync(
    'git',
    ['grep', '-n', 'Stripe-inspired', '--', '.', ':!CHANGELOG.md', ':!MIGRATION.md', ':!changes'],
    { cwd: repo, encoding: 'utf8' }
  )
    .trim()
    .split('\n')
  const bad = out.filter((l) => !/violet/i.test(l.split(':').slice(2).join(':')))
  assert(bad.length === 0, `without violet: ${bad}`)
  const problems = []
  for (const f of [
    'README.md',
    'src/stories/docs/ThemeSystem.mdx',
    'src/stories/docs/ChartIntegration.mdx',
    'ARCHITECTURE.md',
    'site/index.html',
  ]) {
    const t = read(f)
    for (const p of ['default', 'violet', 'neutral', 'ocean', 'forest']) {
      if (!new RegExp(`\\b${p}\\b`, 'i').test(t)) problems.push(`${f} lacks ${p}`)
    }
    for (const line of t.split('\n')) {
      if (line.includes('250 100% 65%') && !/violet|previous|before|0\.23/i.test(line))
        problems.push(`${f}: "${line.trim().slice(0, 90)}"`)
    }
  }
  assert(problems.length === 0, problems.join('; '))
  return `${out.length} Stripe-inspired hits, all on a violet line`
})
check('AC-34', 'MIGRATION.md section has (a)-(e)', () => {
  const m = read('MIGRATION.md')
  const start = m.indexOf('預設主題改版')
  assert(start > 0, 'no section')
  const sec = m.slice(start, m.indexOf('\n## ', start))
  const need = [
    '--primary',
    '中性色',
    '--ring',
    '--radius',
    "'none'",
    '--accent',
    '--chart-1',
    '--chart-3',
    "@import '@arkite-ui/core/themes/violet.css'",
    '之後',
    'shadow="sm"',
    'createTheme()',
    'arkite.theme.json',
    'applyTheme(themePresets.violet)',
  ]
  for (const n of need) assert(sec.includes(n), `missing ${n}`)
  assert(/不會還原 `--chart-1`、`--chart-3`/.test(sec), '(e) not stated')
  const heading = m.slice(m.lastIndexOf('\n## ', start), start).trim().split('\n')[0]
  return `section heading: "${heading}"`
})
check('AC-35', 'a minor changeset with Breaking (visual), the way back and Downstream', () => {
  const files = fs.readdirSync(path.join(repo, '.changeset')).filter((f) => f.endsWith('.md'))
  const hit = files
    .map((f) => [f, read('.changeset', f)])
    .filter(([, t]) => /Breaking \(visual\)/.test(t))
  assert(hit.length === 1, `changesets with Breaking (visual): ${hit.length}`)
  const [f, t] = hit[0]
  assert(/^---\n'@arkite-ui\/core': minor\n---/.test(t), 'not minor')
  assert(t.includes("@import '@arkite-ui/core/themes/violet.css'"), 'no way back')
  assert(/\*\*Downstream:\*\*/.test(t), 'no Downstream')
  for (const c of [
    'arkite-admin-starter',
    'ark-rendoc-web',
    'ark-connect',
    'ark-crew',
    'ark-forge',
    'ark-finance',
    'ark-shield',
    'ark-crm',
    'mutant-go',
    'ark-harvest',
    'ark-museum',
  ])
    assert(t.includes(c), `Downstream lacks ${c}`)
  return f
})

fs.rmSync(packDir, { recursive: true, force: true })

// ─── report ───
let failed = 0
for (const r of results) {
  if (!r.pass) failed++
  console.log(
    `${r.pass ? 'PASS' : 'FAIL'} ${r.ac} ${r.title}${r.detail ? `\n       ${r.detail}` : ''}`
  )
}
console.log(`\n${results.length - failed}/${results.length} checks passed`)
process.exit(failed ? 1 : 0)
