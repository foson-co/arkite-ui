// Evaluate buttons.mjs output against AC-20..25, AC-29 (and AC-24 vs v0.24.0).
//   node buttons-check.mjs <cand.json> <base.json>
import fs from 'node:fs'
import { contrast, luminance } from './lib.mjs'

const [cand, base] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')))
// parse rgb()/rgba()/oklab()... via a tiny converter: buttons.mjs records computed strings.
// Chromium/WebKit report color-mix results as oklab(); convert oklab -> sRGB 8-bit here.
function oklabToRgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  return lin.map((c) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055
    return Math.round(Math.min(1, Math.max(0, v)) * 255)
  })
}
function rgba(str) {
  let m = str.match(/^rgba?\(([^)]+)\)$/)
  if (m) {
    const p = m[1]
      .split(/[ ,/]+/)
      .filter(Boolean)
      .map(Number)
    return [p[0], p[1], p[2], p[3] ?? 1]
  }
  m = str.match(/^oklab\(([^)]+)\)$/)
  if (m) {
    const p = m[1].split(/[ /]+/).filter(Boolean).map(Number)
    return [...oklabToRgb(p[0], p[1], p[2]), p[3] ?? 1]
  }
  m = str.match(/^color\(srgb ([^)]+)\)$/)
  if (m) {
    const p = m[1].split(/[ /]+/).filter(Boolean).map(Number)
    return [Math.round(p[0] * 255), Math.round(p[1] * 255), Math.round(p[2] * 255), p[3] ?? 1]
  }
  throw new Error('unparsed colour ' + str)
}
const lumRatio = (a, b) => {
  const [x, y] = [luminance(rgba(a)), luminance(rgba(b))]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
const res = {
  'AC-20': [],
  'AC-21': [],
  'AC-22': [],
  'AC-23': [],
  'AC-24': [],
  'AC-25': [],
  'AC-29': [],
}
const fail = (ac, msg) => res[ac].push(msg)
const stats = {
  'AC-20 min ratio': Infinity,
  'AC-20 min fg': Infinity,
  'AC-21 min vs bg': Infinity,
  'AC-21 min vs card': Infinity,
  'AC-21 min fg': Infinity,
}
let n25 = 0
const baseBy = new Map(base.themes.map((t) => [t.id, t]))
for (const th of cand.themes) {
  const E = th.els
  if (th.style) {
    // AC-23 overrides: hover follows
    for (const comp of ['Button', 'CopyButton'])
      for (const v of ['secondary', 'outline', 'ghost']) {
        const e = E[`${comp}|${v}|md|rest`]
        const plain = cand.themes.find((t) => t.id === 'default light').els[`${comp}|${v}|md|rest`]
        if (
          th.id.includes('--color-secondary-hover') &&
          e.hover['background-color'] !== 'rgb(1, 2, 3)'
        )
          fail('AC-23', `${th.id} ${comp} ${v}: ${e.hover['background-color']}`)
        if (
          th.id.includes('--secondary') &&
          e.hover['background-color'] === plain.hover['background-color']
        )
          fail('AC-23', `${th.id} ${comp} ${v}: hover did not change`)
        if (
          th.id.includes('--secondary') &&
          e.hover['background-color'] !== th.tokens.secondaryHoverRef
        )
          fail(
            'AC-23',
            `${th.id} ${comp} ${v}: ${e.hover['background-color']} != ${th.tokens.secondaryHoverRef}`
          )
      }
    continue
  }
  if (th.tokens.secondaryHoverToken !== th.tokens.secondaryHoverRef)
    fail(
      'AC-23',
      `${th.id}: token ${th.tokens.secondaryHoverToken} != ref ${th.tokens.secondaryHoverRef}`
    )
  for (const comp of ['Button', 'CopyButton'])
    for (const size of ['sm', 'md', 'lg', 'icon']) {
      // AC-20..22 on enabled buttons
      const r = (v) => E[`${comp}|${v}|${size}|rest`]
      const sec = r('secondary')
      const ratio = lumRatio(sec.hover['background-color'], sec.rest['background-color'])
      const fg = contrast(rgba(sec.hover.color), rgba(sec.hover['background-color']))
      stats['AC-20 min ratio'] = Math.min(stats['AC-20 min ratio'], ratio)
      stats['AC-20 min fg'] = Math.min(stats['AC-20 min fg'], fg)
      if (ratio < 1.2 || fg < 4.5)
        fail('AC-20', `${th.id} ${comp} ${size}: ratio ${ratio.toFixed(3)} fg ${fg.toFixed(2)}`)
      for (const v of ['outline', 'ghost']) {
        const e = r(v)
        const hb = e.hover['background-color']
        const vb = lumRatio(hb, th.tokens.background)
        const vc = lumRatio(hb, th.tokens.card)
        const f = contrast(rgba(e.hover.color), rgba(hb))
        stats['AC-21 min vs bg'] = Math.min(stats['AC-21 min vs bg'], vb)
        stats['AC-21 min vs card'] = Math.min(stats['AC-21 min vs card'], vc)
        stats['AC-21 min fg'] = Math.min(stats['AC-21 min fg'], f)
        if (vb < 1.3 || vc < 1.3 || f < 4.5)
          fail(
            'AC-21',
            `${th.id} ${comp} ${v} ${size}: bg ${vb.toFixed(3)} card ${vc.toFixed(3)} fg ${f.toFixed(2)}`
          )
      }
      for (const v of ['secondary', 'outline', 'ghost']) {
        const e = r(v)
        if (e.hover.opacity !== '1' || rgba(e.hover['background-color'])[3] !== 1)
          fail(
            'AC-22',
            `${th.id} ${comp} ${v} ${size}: opacity ${e.hover.opacity} bg ${e.hover['background-color']}`
          )
      }
      // AC-25: gradient == primary, every state, rest and hover, every property
      for (const st of ['rest', 'disabled', 'loading']) {
        const p = E[`${comp}|primary|${size}|${st}`]
        const g = E[`${comp}|gradient|${size}|${st}`]
        if (!p) continue
        for (const phase of ['rest', 'hover'])
          for (const k of Object.keys(p[phase])) {
            n25++
            if (p[phase][k] !== g[phase][k])
              fail(
                'AC-25',
                `${th.id} ${comp} ${size} ${st} ${phase} ${k}: primary ${p[phase][k]} gradient ${g[phase][k]}`
              )
          }
        if (st === 'rest') {
          const c = contrast(rgba(g.hover.color), rgba(g.hover['background-color']))
          if (c < 4.5)
            fail('AC-25', `${th.id} ${comp} ${size}: gradient hover contrast ${c.toFixed(2)}`)
        }
      }
    }
  // vs v0.24.0: AC-24 (rest of secondary/outline/ghost, others' hover) and AC-29 (destructive, link)
  const b = baseBy.get(th.id)
  const preset = !th.t.startsWith('b-')
  if (b && preset) {
    const K24 = [
      'background-color',
      'color',
      ...['top', 'right', 'bottom', 'left'].map((s) => `border-${s}-color`),
    ]
    for (const id of Object.keys(E)) {
      const [comp, v, size, st] = id.split('|')
      if (['secondary', 'outline', 'ghost'].includes(v)) {
        for (const k of K24)
          if (E[id].rest[k] !== b.els[id].rest[k])
            fail(
              'AC-24',
              `${th.id} ${id} rest ${k}: v024 ${b.els[id].rest[k]} cand ${E[id].rest[k]}`
            )
      }
      if (['destructive', 'link'].includes(v)) {
        for (const phase of ['rest', 'hover'])
          for (const k of Object.keys(E[id][phase]))
            if (E[id][phase][k] !== b.els[id][phase][k])
              fail(
                'AC-29',
                `${th.id} ${id} ${phase} ${k}: v024 ${b.els[id][phase][k]} cand ${E[id][phase][k]}`
              )
      }
      void comp
      void size
      void st
    }
    for (const [k, o] of Object.entries(th.others ?? {}))
      for (const phase of ['rest', 'hover'])
        for (const p of K24)
          if (o[phase][p] !== b.others[k][phase][p])
            fail(
              'AC-24',
              `${th.id} ${k} ${phase} ${p}: v024 ${b.others[k][phase][p]} cand ${o[phase][p]}`
            )
  }
}
for (const [k, v] of Object.entries(stats)) stats[k] = +v.toFixed(3)
console.log(JSON.stringify(stats))
console.log(`AC-25 property comparisons: ${n25}`)
for (const [ac, fs_] of Object.entries(res)) {
  console.log(`${ac}: ${fs_.length ? 'FAIL ' + fs_.length : 'PASS'}`)
  for (const f of fs_.slice(0, 8)) console.log('   ', f)
}
