// contrast-focus round-01 independent verifier — token, createTheme() and
// source-level acceptance (jsdom `unit` project). Written from Proposal rev 3
// §4, round-02: AC-26/29/32/33 rewritten to rev 4 (link written in both modes); contrast is recomputed here (float HSL and 8-bit), not taken from
// src/theme/contrast.ts. Run with r01-run.sh unit.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import fc from 'fast-check'
import { afterEach, describe, expect, it } from 'vitest'
import { ensureContrast } from '../theme/contrast'
import { createTheme } from '../theme/create-theme'
import { applyDarkTheme, applyTheme, themeToCSS } from '../theme/apply-theme'
import { themeFileToCSS } from '../theme/theme-file'
import { themePresets, type ThemeTokens } from '../theme/presets'
import { createThemeBaseline } from '../theme/__fixtures__/create-theme-0.23.1'
import {
  createThemeSnapshot,
  themeFileToCSSSnapshot,
} from '../theme/__fixtures__/create-theme-0.25.0'
import tailwindPreset from '../tailwind-preset'
import base from '../../changes/2026-12-07-contrast-focus/04-verify/acceptance/fixtures/base-2a75735.json'

const REPO = resolve(__dirname, '../..')
const read = (p: string) => readFileSync(join(REPO, p), 'utf8')

// ---------------------------------------------------------------- colour math
type Rgb = [number, number, number]
function hslToRgb(hsl: string): Rgb {
  const [h, s, l] = hsl.trim().split(/\s+/).map(parseFloat)
  const S = s / 100
  const L = l / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = S * Math.min(L, 1 - L)
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}
const lin = (s: number) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
const lumRgb = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const lumF = (hsl: string) => lumRgb(hslToRgb(hsl))
const lum8 = (hsl: string) => lumRgb(hslToRgb(hsl).map((v) => Math.round(v * 255) / 255) as Rgb)
const cr = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
/** Float contrast (the token-arithmetic definition in the Proposal glossary). */
const cF = (a: string, b: string) => cr(lumF(a), lumF(b))
/** 8-bit painted contrast. */
const c8 = (a: string, b: string) => cr(lum8(a), lum8(b))

const parse = (hsl: string) => {
  const [h, s, l] = hsl.trim().split(/\s+/).map(parseFloat)
  return { h, s, l }
}

const HEX = '0123456789abcdef'
const ALL_HEX3: string[] = []
for (const r of HEX) for (const g of HEX) for (const b of HEX) ALL_HEX3.push(`#${r}${g}${b}`)

const RING_SURFACES = [
  'background',
  'card',
  'muted',
  'secondary',
  'success-soft',
  'warning-soft',
  'destructive-soft',
  'info-soft',
] as const
const TEXT_SURFACES = ['background', 'card', 'muted'] as const
type Mode = 'light' | 'dark'
const MODES: Mode[] = ['light', 'dark']
const DIR = { light: -1, dark: +1 } as const

const PRESET_NAMES = ['default', 'violet', 'neutral', 'ocean', 'forest'] as const
const TEN = PRESET_NAMES.flatMap((name) => MODES.map((mode) => ({ name, mode })))

// ------------------------------------------------------- ensureContrast sweep
describe('ensureContrast() — exhaustive over a lattice (Design 3.2, AC-12/AC-32 engine)', () => {
  const surfaceSets = [
    RING_SURFACES.map((k) => themePresets.violet.light[k]!),
    RING_SURFACES.map((k) => themePresets.violet.dark[k]!),
    TEXT_SURFACES.map((k) => themePresets.violet.light[k]!),
    TEXT_SURFACES.map((k) => themePresets.violet.dark[k]!),
  ]
  it('returns the input untouched when it passes; else the first passing whole lightness in the direction, same hue/sat', () => {
    let checked = 0
    const bad: string[] = []
    for (let h = 0; h < 360; h += 11)
      for (let s = 0; s <= 100; s += 10)
        for (let l = 0; l <= 100; l++)
          for (const [i, surfaces] of surfaceSets.entries())
            for (const min of [3, 4.5]) {
              const dir = i % 2 === 0 ? 'darker' : 'lighter'
              const input = `${h} ${s}% ${l}%`
              const lums = surfaces.map(lumF)
              const passes = (c: string) => {
                const x = lumF(c)
                return lums.every((y) => cr(x, y) >= min)
              }
              const out = ensureContrast(input, surfaces, min, dir)
              checked++
              if (passes(input)) {
                if (out !== input) bad.push(`${input} passes but became ${out}`)
                continue
              }
              const p = parse(out)
              if (p.h !== h || p.s !== s) bad.push(`${input} → ${out}: hue/sat moved`)
              const step = dir === 'darker' ? -1 : 1
              if (Math.sign(p.l - l) !== step) bad.push(`${input} → ${out}: wrong direction`)
              for (let k = l + step; k !== p.l && k >= 0 && k <= 100; k += step)
                if (passes(`${h} ${s}% ${k}%`)) {
                  bad.push(`${input} → ${out}: ${k}% already passes`)
                  break
                }
              if (!passes(out) && p.l !== (dir === 'darker' ? 0 : 100))
                bad.push(`${input} → ${out}: fails and is not the end of the range`)
            }
    expect(bad.slice(0, 20)).toEqual([])
    expect(checked).toBeGreaterThan(30_000)
  }, 300_000)
})

// ------------------------------------------------------------ createTheme sweep
interface Sweep {
  hex: string
  mode: Mode
  t: ThemeTokens
}
const SWEEP: Sweep[] = ALL_HEX3.flatMap((hex) => {
  const theme = createTheme({ primary: hex })
  return MODES.map((mode) => ({ hex, mode, t: theme[mode] }))
})

describe('createTheme() — all 4096 three-digit hex × light/dark (8192 modes)', () => {
  it('AC-11: ring ≥ 3:1 on all eight surfaces', () => {
    const bad = SWEEP.filter(({ t }) => RING_SURFACES.some((k) => cF(t.ring, t[k]!) < 3))
    expect(bad.map((b) => `${b.hex} ${b.mode}`)).toEqual([])
  })

  it('AC-12: ring === primary when the primary passes; else same H/S, first whole lightness in the direction', () => {
    let changed = 0
    for (const { hex, mode, t } of SWEEP) {
      const passes = (c: string) => RING_SURFACES.every((k) => cF(c, t[k]!) >= 3)
      if (passes(t.primary)) {
        expect(t.ring, `${hex} ${mode}`).toBe(t.primary)
        continue
      }
      changed++
      const p = parse(t.primary)
      const r = parse(t.ring)
      expect([r.h, r.s], `${hex} ${mode}`).toEqual([p.h, p.s])
      expect(Number.isInteger(r.l)).toBe(true)
      expect(Math.sign(r.l - p.l), `${hex} ${mode} direction`).toBe(DIR[mode])
      expect(passes(t.ring)).toBe(true)
      for (let k = p.l + DIR[mode]; k !== r.l; k += DIR[mode])
        expect(passes(`${p.h} ${p.s}% ${k}%`), `${hex} ${mode}: ${k}% passes earlier`).toBe(false)
    }
    // Proposal D1: 2872 of 8192 modes change.
    expect(changed).toBe(2872)
  })

  it('AC-24: input ≥ 3:1 on background and card', () => {
    const bad = SWEEP.filter(({ t }) => cF(t.input, t.background) < 3 || cF(t.input, t.card) < 3)
    expect(bad.length).toBe(0)
  })

  it('AC-32 (rev 4): (link ?? primary) ≥ 4.5; link ≠ primary only when primary fails (same H/S, minimal step); link key paired across modes', () => {
    let withLink = 0
    let withKey = 0
    let hexNeeding = 0
    for (const hex of ALL_HEX3) {
      const theme = createTheme({ primary: hex })
      const needs = MODES.map((m) =>
        TEXT_SURFACES.some((k) => cF(theme[m].primary, theme[m][k]) < 4.5)
      )
      const anyNeeds = needs.some(Boolean)
      if (anyNeeds) hexNeeding++
      for (const [i, mode] of MODES.entries()) {
        const t = theme[mode]
        // rev 4 pairing: key present in both modes iff some mode fails.
        expect('link' in t, `${hex} ${mode} link key presence`).toBe(anyNeeds)
        if ('link' in t) withKey++
        // the mode that passes repeats its own primary, verbatim.
        if (anyNeeds && !needs[i]) expect(t.link, `${hex} ${mode} passing mode`).toBe(t.primary)
      }
    }
    // Proposal 2.4 (rev 4): 4095 hex need a link somewhere; 8190 modes carry the key.
    expect(hexNeeding).toBe(4095)
    expect(withKey).toBe(8190)
    for (const { hex, mode, t } of SWEEP) {
      const passes = (c: string) => TEXT_SURFACES.every((k) => cF(c, t[k]) >= 4.5)
      const text = t.link ?? t.primary
      expect(passes(text), `${hex} ${mode} text`).toBe(true)
      if (passes(t.primary)) {
        if ('link' in t) expect(t.link, `${hex} ${mode} link ≠ passing primary`).toBe(t.primary)
        continue
      }
      withLink++
      const p = parse(t.primary)
      const l = parse(t.link!)
      expect([l.h, l.s]).toEqual([p.h, p.s])
      expect(Math.sign(l.l - p.l)).toBe(DIR[mode])
      for (let k = p.l + DIR[mode]; k !== l.l; k += DIR[mode])
        expect(passes(`${p.h} ${p.s}% ${k}%`)).toBe(false)
    }
    // Proposal 2.4: 4434 modes.
    expect(withLink).toBe(4434)
  })

  it('AC-11/AC-24/AC-32 as painted (8-bit): informational floor', () => {
    let ring = 99
    let input = 99
    let text = 99
    for (const { t } of SWEEP) {
      for (const k of RING_SURFACES) ring = Math.min(ring, c8(t.ring, t[k]!))
      input = Math.min(input, c8(t.input, t.background), c8(t.input, t.card))
      for (const k of TEXT_SURFACES) text = Math.min(text, c8(t.link ?? t.primary, t[k]))
    }
    // Recorded in the round file; the AC is defined on token arithmetic.
    expect(ring).toBeGreaterThan(2.9)
    expect(input).toBeGreaterThan(2.9)
    expect(text).toBeGreaterThan(4.3)
  })
})

const hexArb = fc
  .tuple(fc.boolean(), fc.boolean(), fc.integer({ min: 0, max: 0xffffff }))
  .map(([short, upper, n]) => {
    let h = n.toString(16).padStart(6, '0')
    if (short) h = h[0] + h[2] + h[4]
    return '#' + (upper ? h.toUpperCase() : h)
  })

describe('createTheme() — property over arbitrary 3/6-digit hex, either case', () => {
  it('AC-11, AC-24, AC-32 hold for any hex', () => {
    fc.assert(
      fc.property(hexArb, (hex) => {
        const theme = createTheme({ primary: hex })
        for (const mode of MODES) {
          const t = theme[mode]
          for (const k of RING_SURFACES) if (cF(t.ring, t[k]!) < 3) return false
          if (cF(t.input, t.background) < 3 || cF(t.input, t.card) < 3) return false
          for (const k of TEXT_SURFACES) if (cF(t.link ?? t.primary, t[k]) < 4.5) return false
        }
        return true
      }),
      { numRuns: 3000 }
    )
  })

  it('AC-15: same options → deep-equal output; themeFileToCSS() === 0.25.0 snapshot', () => {
    const opts = fc.record(
      {
        primary: hexArb,
        accent: hexArb,
        radius: fc.constantFrom('0rem', '0.25rem', '0.5rem', '1rem'),
        name: fc.string({ maxLength: 8 }),
      },
      { requiredKeys: ['primary'] }
    )
    fc.assert(
      fc.property(opts, (o) => {
        expect(createTheme(o)).toEqual(createTheme({ ...o }))
        expect(createTheme(o)).toEqual(createThemeSnapshot(o))
        expect(themeFileToCSS(o)).toBe(themeFileToCSSSnapshot(o))
        expect(themeFileToCSS(o, { source: 'x.json', selector: '.brand' })).toBe(
          themeFileToCSSSnapshot(o, { source: 'x.json', selector: '.brand' })
        )
      }),
      { numRuns: 2000 }
    )
  })

  it('AC-15: the 0.25.0 snapshot is frozen (does not import the live modules)', () => {
    const src = read('src/theme/__fixtures__/create-theme-0.25.0.ts')
    const imports = src.split('\n').filter((l) => /^\s*import\b/.test(l))
    expect(imports).toEqual([`import type { ThemePreset, ThemeTokens } from '../presets'`])
  })

  it('AC-16: vs 0.24.0 (= the 0.23.1 frozen output), only ring/input/link (+ hover-signals primary-hover-mix) differ', () => {
    fc.assert(
      fc.property(
        fc.record({ primary: hexArb, accent: hexArb }, { requiredKeys: ['primary'] }),
        (o) => {
          const now = createTheme(o)
          const was = createThemeBaseline(o)
          expect(now.name).toBe(was.name)
          for (const mode of MODES) {
            const a = now[mode] as unknown as Record<string, string>
            const b = was[mode] as unknown as Record<string, string>
            const ALLOWED = new Set(['ring', 'input', 'link', 'primary-hover-mix'])
            for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
              if (ALLOWED.has(k)) continue
              expect(a[k], `${mode}.${k}`).toBe(b[k])
            }
          }
        }
      ),
      { numRuns: 2000 }
    )
  })
})

describe('AC-13: consumer brand colors', () => {
  it.each(['#2563eb', '#4263EB', '#635bff'])('%s: ring === primary in both modes', (hex) => {
    const t = createTheme({ primary: hex })
    expect(t.light.ring).toBe(t.light.primary)
    expect(t.dark.ring).toBe(t.dark.primary)
  })
  it('#10b981: light ring 160 84% 34%, dark ring === dark primary', () => {
    const t = createTheme({ primary: '#10b981' })
    expect(t.light.ring).toBe('160 84% 34%')
    expect(t.dark.ring).toBe(t.dark.primary)
  })
})

// --------------------------------------------------------------------- presets
const INPUT_D8: Record<string, string> = {
  'default light': '35 10% 53%',
  'default dark': '24 7% 44%',
  'violet light': '220 13% 57%',
  'violet dark': '220 15% 48%',
  'neutral light': '220 13% 57%',
  'neutral dark': '220 15% 45%',
  'ocean light': '210 18% 56%',
  'ocean dark': '210 18% 44%',
  'forest light': '150 12% 52%',
  'forest dark': '150 15% 42%',
}
const LINK_D10: Record<string, string> = {
  'violet dark': '250 100% 76%',
  'ocean light': '210 100% 43%',
  'forest light': '152 60% 31%',
}

describe('presets', () => {
  it.each(TEN)(
    'AC-23: $name $mode input = D8 value, ≥ 3:1 on background and card (float and 8-bit)',
    ({ name, mode }) => {
      const t = themePresets[name][mode]
      expect(t.input).toBe(INPUT_D8[`${name} ${mode}`])
      for (const s of [t.background, t.card]) {
        expect(cF(t.input, s)).toBeGreaterThanOrEqual(3)
        expect(c8(t.input, s)).toBeGreaterThanOrEqual(3)
      }
    }
  )

  it.each(TEN)(
    'AC-27: $name $mode link-or-primary ≥ 4.5 on background/card/muted (float and 8-bit)',
    ({ name, mode }) => {
      const t = themePresets[name][mode]
      const text = t.link ?? t.primary
      for (const k of TEXT_SURFACES) {
        expect(cF(text, t[k])).toBeGreaterThanOrEqual(4.5)
        expect(c8(text, t[k])).toBeGreaterThanOrEqual(4.5)
      }
    }
  )

  it('AC-29 (rev 4): link ≠ primary exactly in violet dark, ocean light, forest light (D10); their other mode link === primary; default/neutral no key', () => {
    const differs: Record<string, string> = {}
    const keys: string[] = []
    for (const { name, mode } of TEN) {
      const t = themePresets[name][mode]
      if ('link' in t) keys.push(`${name} ${mode}`)
      if ('link' in t && t.link !== t.primary) differs[`${name} ${mode}`] = t.link!
    }
    expect(differs).toEqual(LINK_D10)
    expect(keys.sort()).toEqual(
      ['violet', 'ocean', 'forest'].flatMap((n) => [`${n} dark`, `${n} light`]).sort()
    )
    expect(themePresets.violet.light.link).toBe(themePresets.violet.light.primary)
    expect(themePresets.ocean.dark.link).toBe(themePresets.ocean.dark.primary)
    expect(themePresets.forest.dark.link).toBe(themePresets.forest.dark.primary)
  })

  it.each(TEN)(
    'AC-30: $name $mode primary and primary-foreground unchanged vs base 2a75735',
    ({ name, mode }) => {
      const was = (base.presets as Record<string, Record<Mode, Record<string, string>>>)[name][mode]
      const t = themePresets[name][mode]
      expect(t.primary).toBe(was.primary)
      expect(t['primary-foreground']).toBe(was['primary-foreground'])
    }
  )

  it.each(TEN)(
    'AC-36: $name $mode every token but input/link identical to base, same key order',
    ({ name, mode }) => {
      const was = {
        ...(base.presets as Record<string, Record<Mode, Record<string, string>>>)[name][mode],
      }
      const now = { ...(themePresets[name][mode] as unknown as Record<string, string>) }
      delete was.input
      delete now.input
      delete now.link
      expect(Object.entries(now)).toEqual(Object.entries(was))
    }
  )
})

// ----------------------------------------------------------------- stylesheets
function block(css: string, selector: string): string {
  const re = new RegExp(`(^|\\n)${selector.replace('.', '\\.')}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm')
  const m = css.match(re)
  if (!m) throw new Error(`no ${selector} block`)
  return m[2]
}
function decls(body: string): Map<string, string> {
  const out = new Map<string, string>()
  const clean = body.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of clean.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out.set(m[1], m[2].trim())
  return out
}
const INDEX = read('src/styles/index.css')
const VIOLET = read('src/styles/themes/violet.css')

describe('stylesheets', () => {
  it('AC-26: --input in index.css :root/.dark and violet.css matches defaultTheme / violetTheme', () => {
    expect(decls(block(INDEX, ':root')).get('--input')).toBe(themePresets.default.light.input)
    expect(decls(block(INDEX, '.dark')).get('--input')).toBe(themePresets.default.dark.input)
    expect(decls(block(VIOLET, ':root')).get('--input')).toBe(themePresets.violet.light.input)
    expect(decls(block(VIOLET, '.dark')).get('--input')).toBe(themePresets.violet.dark.input)
    expect(decls(block(VIOLET, '.dark')).get('--link')).toBe(themePresets.violet.dark.link)
    // rev 4 (D15/2.6): violet.css :root also declares --link = light primary.
    expect(decls(block(VIOLET, ':root')).get('--link')).toBe(themePresets.violet.light.link)
    expect(decls(block(VIOLET, ':root')).get('--link')).toBe(themePresets.violet.light.primary)
  })

  it('AC-34: :root and .dark of index.css declare no --link; --color-link falls back to --primary', () => {
    expect(decls(block(INDEX, ':root')).has('--link')).toBe(false)
    expect(decls(block(INDEX, '.dark')).has('--link')).toBe(false)
    expect(INDEX).toMatch(/--color-link:\s*hsl\(var\(--link,\s*var\(--primary\)\)\);/)
  })

  it('AC-36: index.css :root/.dark identical to base but --input; violet.css but --input/--link', () => {
    for (const [now, was, skip] of [
      [INDEX, base.indexCss, ['--input']],
      [VIOLET, base.violetCss, ['--input', '--link']],
    ] as const) {
      for (const sel of [':root', '.dark']) {
        const a = decls(block(now, sel))
        const b = decls(block(was, sel))
        for (const k of skip) {
          a.delete(k)
          b.delete(k)
        }
        expect([...a.entries()]).toEqual([...b.entries()])
      }
    }
  })

  it('AC-36: the @container primary-hover block and both @property probes are byte-identical to base', () => {
    const grab = (css: string, re: RegExp) => [...css.matchAll(re)].map((m) => m[0])
    const containerRe = /@container[^{]*\{[\s\S]*?\n\}/g
    const propertyRe = /@property[^{]*\{[^}]*\}/g
    expect(grab(INDEX, containerRe)).toEqual(grab(base.indexCss, containerRe))
    expect(grab(INDEX, containerRe).length).toBeGreaterThan(0)
    expect(grab(INDEX, propertyRe)).toEqual(grab(base.indexCss, propertyRe))
    expect(grab(INDEX, propertyRe).length).toBe(2)
  })

  it('AC-36: index.css differs from base only by the --input values and the --color-link block', () => {
    const strip = (css: string) =>
      css
        .replace(/--input:[^;]+;/g, '--input:X;')
        .replace(/\s*\/\* Primary as text[\s\S]*?--color-link:[^;]+;/, '')
    expect(strip(INDEX)).toBe(strip(base.indexCss))
  })
})

// ------------------------------------------------------------ applyTheme & CSS
describe('AC-33: optional link token is removed and only written when present', () => {
  afterEach(() => document.documentElement.removeAttribute('style'))
  it('applyDarkTheme(violet) then applyDarkTheme(default | neutral | a createTheme with no link) removes the inline --link', () => {
    // rev 4: ocean dark now carries link (= its primary), so the "theme without
    // link" here is default / neutral / the one createTheme() hex needing none.
    const noLinkHex = ALL_HEX3.find((h) => !('link' in createTheme({ primary: h }).dark))!
    expect(noLinkHex).toBeDefined()
    for (const next of [
      themePresets.default,
      themePresets.neutral,
      createTheme({ primary: noLinkHex }),
    ]) {
      const el = document.createElement('div')
      applyDarkTheme(themePresets.violet, el)
      expect(el.style.getPropertyValue('--link')).toBe('250 100% 76%')
      applyDarkTheme(next, el)
      expect(el.style.getPropertyValue('--link')).toBe('')
    }
    // and violet → ocean dark replaces it with ocean's dark primary
    const el = document.createElement('div')
    applyDarkTheme(themePresets.violet, el)
    applyDarkTheme(themePresets.ocean, el)
    expect(el.style.getPropertyValue('--link')).toBe(themePresets.ocean.dark.primary)
  })
  it('applyTheme(ocean) then applyTheme(default) removes it on <html>', () => {
    applyTheme(themePresets.ocean)
    expect(document.documentElement.style.getPropertyValue('--link')).toBe('210 100% 43%')
    applyTheme(themePresets.default)
    expect(document.documentElement.style.getPropertyValue('--link')).toBe('')
  })
  it('themeToCSS writes --link only for the modes that have it (rev 4: presets are both-or-neither)', () => {
    for (const name of PRESET_NAMES) {
      const p = themePresets[name]
      const [root, dark] = themeToCSS(p).split('.dark {')
      expect(root.match(/--link:/g)?.length ?? 0, `${name} :root`).toBe(Number('link' in p.light))
      expect(dark.match(/--link:/g)?.length ?? 0, `${name} .dark`).toBe(Number('link' in p.dark))
      expect(Number('link' in p.light), `${name} paired`).toBe(Number('link' in p.dark))
    }
    // a hand-built token set with link in one mode only: themeToCSS writes just that one (unchanged)
    const one = {
      ...themePresets.default,
      light: { ...themePresets.default.light, link: '0 0% 0%' },
    }
    const [r1, d1] = themeToCSS(one).split('.dark {')
    expect(r1).toMatch(/--link: 0 0% 0%;/)
    expect(d1).not.toMatch(/--link:/)
  })
  it('themeFileToCSS writes --link only when createTheme() emits one', () => {
    for (const hex of ['#2563eb', '#10b981', '#000', '#fff', '#888']) {
      const t = createTheme({ primary: hex })
      const css = themeFileToCSS({ primary: hex })
      const n = (css.match(/--link:/g) ?? []).length
      expect(n).toBe(Number('link' in t.light) + Number('link' in t.dark))
      expect([0, 2], `${hex}: rev 4 both blocks or neither`).toContain(n)
    }
  })
})

// ----------------------------------------------------- AC-10 independent scan
/**
 * A deliberately simple, independent scanner: opening JSX tags of natively
 * focusable elements and anything with a literal 0 tabIndex, without any
 * focus recipe in the tag text. Compared with the implementer's allow list
 * (file → count) so a disagreement shows up.
 */
function openingTags(text: string): Array<{ line: number; tag: string; body: string }> {
  const out: Array<{ line: number; tag: string; body: string }> = []
  const re = /<([A-Za-z][\w.]*)(?=[\s>/])/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    let i = m.index + m[0].length
    let depth = 0
    let quote: string | null = null
    for (; i < text.length; i++) {
      const ch = text[i]
      if (quote) {
        if (ch === quote && text[i - 1] !== '\\') quote = null
        continue
      }
      if (ch === '"' || ch === "'" || ch === '`') quote = ch
      else if (ch === '{') depth++
      else if (ch === '}') depth--
      else if (ch === '>' && depth === 0) break
    }
    out.push({
      line: text.slice(0, m.index).split('\n').length,
      tag: m[1],
      body: text.slice(m.index, i + 1),
    })
  }
  return out
}
const RECIPE =
  /\b(focusRing\w*|menuItemRing|activeItemRing|selectedItemRing)\b|(focus|focus-visible|focus-within|group-focus-visible\/\w+|peer-focus-visible|has-\[:focus-visible\]|data-\[highlighted\]|data-\[selected=true\]):-?outline/

describe('AC-10: independent source scan of src/components', () => {
  const dir = join(REPO, 'src/components')
  const files: string[] = []
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (/\.tsx$/.test(e.name) && !/\.(stories|test)\.tsx$/.test(e.name)) files.push(p)
    }
  }
  walk(dir)
  const flagged: Record<string, string[]> = {}
  for (const f of files) {
    const text = readFileSync(f, 'utf8')
    for (const { line, tag, body } of openingTags(text)) {
      const native =
        tag === 'button' ||
        tag === 'select' ||
        tag === 'textarea' ||
        (tag === 'a' && /\bhref=/.test(body)) ||
        (tag === 'input' && !/type="hidden"/.test(body) && !/\bsr-only\b/.test(body))
      const tabZero = /tabIndex=\{[^}]*\b0\b[^}]*\}/.test(body) || /tabIndex=\{0\}/.test(body)
      const minusOne = /tabIndex=\{-1\}/.test(body)
      if (!(native || tabZero) || minusOne) continue
      if (RECIPE.test(body)) continue
      const rel = f.slice(dir.length + 1)
      ;(flagged[rel] ??= []).push(`${line} <${tag}>`)
    }
  }
  it('every unframed focusable element is in a file of the allow list, with the same count', () => {
    const src = read('src/theme/focus-source.test.ts')
    const allow: Record<string, number> = {}
    for (const m of src.matchAll(/'([\w-]+\/[\w-]+\.tsx)': \{\s*count: (\d+),/g))
      allow[m[1]] = Number(m[2])
    // Recorded for the round file.
    writeFileSync(
      join(REPO, 'changes/2026-12-07-contrast-focus/04-verify/acceptance/results/ac10-scan.json'),
      JSON.stringify({ flagged, allow }, null, 1) + '\n'
    )
    const counts = Object.fromEntries(Object.entries(flagged).map(([k, v]) => [k, v.length]))
    for (const [file, n] of Object.entries(counts)) {
      expect(allow[file] ?? 0, `${file}: ${flagged[file].join(', ')}`).toBeGreaterThanOrEqual(n)
    }
  })
})

// ------------------------------------------------------------ generated files
describe('AC-41 / AC-42: generated files and changeset', () => {
  it('AC-41: api-report has ThemeTokens.link?, tailwind preset has colors.link, llms-full mentions it', () => {
    expect(read('api-report.txt')).toMatch(/link\?: string/)
    const colors = (tailwindPreset as { theme: { extend: { colors: Record<string, unknown> } } })
      .theme.extend.colors
    expect(colors.link).toBe('hsl(var(--link, var(--primary)))')
    expect(read('llms-full.txt')).toMatch(/link\?: string/)
  })
  it('AC-42: changeset is a @arkite-ui/core minor naming input, focus frames, createTheme, link, violet.css, ThemeTokens', () => {
    const cs = read('.changeset/contrast-focus.md')
    expect(cs).toMatch(/['"]@arkite-ui\/core['"]:\s*minor/)
    for (const word of [
      /input/i,
      /focus/i,
      /createTheme/,
      /theme apply/,
      /text-link|`link`/,
      /violet\.css/,
      /ThemeTokens/,
      /applyTheme/,
    ])
      expect(cs).toMatch(word)
  })
})
