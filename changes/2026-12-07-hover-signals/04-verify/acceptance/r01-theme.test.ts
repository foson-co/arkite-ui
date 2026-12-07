// hover-signals round-01 independent verifier — unit-level acceptance tests.
// Runs in the `unit` project from src/__verify_r01__/ (see r01-run.sh).
// Written from the Proposal's AC text; the colour maths used for the
// AC-13/AC-14 cross-check is an independent re-implementation (below), the
// AC itself is evaluated with src/theme/contrast.ts as the AC requires.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { createTheme } from '../theme/create-theme'
import { contrastRatio, hoverLuminance, hslLuminance, mixLuminance } from '../theme/contrast'
import {
  createThemeBaseline,
  themeFileToCSSBaseline,
} from '../theme/__fixtures__/create-theme-0.23.1'
import { themeFileToCSS } from '../theme/theme-file'
import { themePresets } from '../theme/presets'

const REPO = resolve(__dirname, '../..')
const BASE = 'c77bf1b' // spec commit; src identical to v0.24.0
const atBase = (file: string) =>
  execFileSync('git', ['show', `${BASE}:${file}`], { cwd: REPO, encoding: 'utf8' })
const read = (file: string) => readFileSync(resolve(REPO, file), 'utf8')

// ---- independent colour maths (not contrast.ts) ----------------------------
function hsl2rgb(hsl: string): number[] {
  const [h, s, l] = hsl
    .trim()
    .split(/\s+/)
    .map((v, i) => parseFloat(v) / (i ? 100 : 1))
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [f(0), f(8), f(4)]
}
const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
function rgb2oklab([r, g, b]: number[]): number[] {
  const [R, G, B] = [r, g, b].map(toLin)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
function oklab2rgb([L, a, b]: number[]): number[] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(1, Math.max(0, toGam(c))))
}
const lum = ([r, g, b]: number[]) => 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b)
const cr = (x: number, y: number) => (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
/** colour-mix(in oklab, c 88%, white|black) luminance, independently. */
function mixLum(hsl: string, toward: 'white' | 'black') {
  const c = rgb2oklab(hsl2rgb(hsl))
  const t = toward === 'white' ? [1, 0, 0] : [0, 0, 0]
  return lum(oklab2rgb(c.map((v, i) => v * 0.88 + t[i] * 0.12)))
}

const HEX3 = Array.from({ length: 4096 }, (_, i) => '#' + i.toString(16).padStart(3, '0'))
const NAMED = ['#2563eb', '#4263EB', '#10b981', '#635bff', '#885544']
const INPUTS = [...HEX3, ...NAMED]
const WHITE = '0 0% 100%'
const BLACK = '0 0% 0%'
const MODES = ['light', 'dark'] as const

/** contrast.ts contrast of primary-foreground on the darkened hover. */
const darkenedContrast = (primary: string, fg: string) =>
  contrastRatio(hslLuminance(fg), mixLuminance(primary, 0.88, 'black'))

describe('AC-13 [property] createTheme hover contrast, 4096 three-digit hex exhaustively + 5 named', () => {
  it('every mode: primary-foreground on the hover (per primary-hover-mix, else black) >= 4.5', () => {
    const failures: string[] = []
    let min = Infinity
    let minAt = ''
    const stats = { affected: 0, both: 0, lightOnly: 0, darkOnly: 0, modesLightened: 0 }
    for (const primary of INPUTS) {
      const t = createTheme({ primary })
      const needs = MODES.map((m) => t[m]['primary-hover-mix'] === WHITE)
      if (needs[0] || needs[1]) stats.affected++
      if (needs[0] && needs[1]) stats.both++
      else if (needs[0]) stats.lightOnly++
      else if (needs[1]) stats.darkOnly++
      for (const mode of MODES) {
        const tok = t[mode]
        const mix = tok['primary-hover-mix']
        const hover = mixLuminance(tok.primary, 0.88, mix === WHITE ? 'white' : 'black')
        const c = contrastRatio(hslLuminance(tok['primary-foreground']), hover)
        if (mix === WHITE) stats.modesLightened++
        if (c < min) {
          min = c
          minAt = `${primary} ${mode}`
        }
        if (c < 4.5) failures.push(`${primary} ${mode} ${c.toFixed(3)}`)
        // Independent cross-check of the same quantity.
        const ci = cr(
          lum(hsl2rgb(tok['primary-foreground'])),
          mixLum(tok.primary, mix === WHITE ? 'white' : 'black')
        )
        if (ci < 4.5) failures.push(`${primary} ${mode} independent ${ci.toFixed(3)}`)
        // What the browser paints also honours the ink exception (hoverLuminance).
        const ch = contrastRatio(
          hslLuminance(tok['primary-foreground']),
          hoverLuminance(tok.primary, mix)
        )
        if (ch < 4.5) failures.push(`${primary} ${mode} hoverLuminance ${ch.toFixed(3)}`)
      }
    }
    console.log(`AC-13 min contrast ${min.toFixed(3)} at ${minAt}; stats ${JSON.stringify(stats)}`)
    expect(failures).toEqual([])
  })

  it('discrimination: without the fix (plain darkening) the same sweep fails 1187 modes', () => {
    let fails = 0
    for (const primary of HEX3) {
      const t = createThemeBaseline({ primary })
      for (const mode of MODES)
        if (darkenedContrast(t[mode].primary, t[mode]['primary-foreground']) < 4.5) fails++
    }
    expect(fails).toBe(1187)
  })
})

describe('AC-14 [property] direction rule and the narrowed 0.23.1 promise', () => {
  const check = (opts: Parameters<typeof createTheme>[0]) => {
    const t = createTheme(opts)
    const b = createThemeBaseline(opts)
    const need = MODES.map((m) => darkenedContrast(b[m].primary, b[m]['primary-foreground']) < 4.5)
    // (a)
    MODES.forEach((m, i) => {
      if (need[i]) expect(t[m]['primary-hover-mix'], `(a) ${opts.primary} ${m}`).toBe(WHITE)
    })
    if (need[0] || need[1]) {
      // (b) both modes carry it; WHITE where needed, BLACK otherwise
      MODES.forEach((m, i) =>
        expect(t[m]['primary-hover-mix'], `(b) ${opts.primary} ${m}`).toBe(need[i] ? WHITE : BLACK)
      )
    } else {
      // (c) deep-equal + verbatim CSS
      expect(t).toEqual(b)
      MODES.forEach((m) => expect('primary-hover-mix' in t[m]).toBe(false))
      expect(themeFileToCSS(opts)).toBe(themeFileToCSSBaseline(opts))
    }
    // (d) every other key equal
    for (const m of MODES) {
      const { ['primary-hover-mix']: _drop, ...rest } = t[m]
      expect(rest, `(d) ${opts.primary} ${m}`).toEqual(b[m])
    }
    expect(t.name).toBe(b.name)
    return need[0] || need[1]
  }

  it('exhaustive primaries (4096 + 5 named), default options', () => {
    let affected = 0
    for (const primary of INPUTS) if (check({ primary })) affected++
    console.log(`AC-14 affected inputs (incl. named): ${affected}`)
    expect(affected).toBeGreaterThan(0)
  })

  it('sampled with random accent, radius and name', () => {
    const hex = fc.constantFrom(...INPUTS)
    const color = fc
      .tuple(
        fc.integer({ min: 0, max: 255 }),
        fc.integer({ min: 0, max: 255 }),
        fc.integer({ min: 0, max: 255 })
      )
      .map((c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''))
    fc.assert(
      fc.property(
        hex,
        fc.option(color, { nil: undefined }),
        fc.option(fc.constantFrom('0rem', '0.25rem', '0.5rem', '0.75rem', '1rem'), {
          nil: undefined,
        }),
        fc.option(fc.string({ minLength: 1, maxLength: 12 }), { nil: undefined }),
        (primary, accent, radius, name) => {
          const opts: Record<string, string> = { primary }
          if (accent) opts.accent = accent
          if (radius) opts.radius = radius
          if (name) opts.name = name
          check(opts as Parameters<typeof createTheme>[0])
        }
      ),
      { numRuns: 3000, seed: 20261207 }
    )
  })

  it('cross-check (a) with independent oklab maths: decisions agree except at the 4.5 edge', () => {
    const disagree: string[] = []
    for (const primary of HEX3) {
      const t = createTheme({ primary })
      for (const m of MODES) {
        const ci = cr(lum(hsl2rgb(t[m]['primary-foreground'])), mixLum(t[m].primary, 'black'))
        const lighten = t[m]['primary-hover-mix'] === WHITE
        if (lighten !== ci < 4.5 && Math.abs(ci - 4.5) > 0.005)
          disagree.push(`${primary} ${m} ${ci.toFixed(4)}`)
      }
    }
    expect(disagree).toEqual([])
  })
})

describe('AC-18 presets do not carry primary-hover-mix; fixture not regenerated', () => {
  it('five presets, both modes', () => {
    for (const [name, p] of Object.entries(themePresets))
      for (const m of MODES) expect('primary-hover-mix' in p[m], `${name} ${m}`).toBe(false)
  })
  it('interaction-baseline.json is byte-identical to the spec commit', () => {
    const f = 'src/theme/__fixtures__/interaction-baseline.json'
    expect(read(f)).toBe(atBase(f))
  })
  it('create-theme-0.23.1.ts and baseline-0.23.1.json untouched', () => {
    for (const f of [
      'src/theme/__fixtures__/create-theme-0.23.1.ts',
      'src/theme/__fixtures__/baseline-0.23.1.json',
    ])
      expect(read(f)).toBe(atBase(f))
  })
})

describe('stylesheet source (AC-08, I-5, AC-23, AC-27, AC-29)', () => {
  const css = read('src/styles/index.css')
  const base = atBase('src/styles/index.css')
  const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '')
  const code = strip(css)

  it('AC-08: every --color-primary-hover declaration except @theme sits inside @container style(...)', () => {
    // walk blocks and record the at-rule ancestry of each declaration
    const decls: string[] = []
    const stack: string[] = []
    let buf = ''
    for (const ch of code) {
      if (ch === '{') {
        stack.push(buf.trim())
        buf = ''
      } else if (ch === '}') {
        stack.pop()
        buf = ''
      } else if (ch === ';') {
        if (/^--color-primary-hover\s*:/.test(buf.trim())) decls.push(stack.join(' >> '))
        buf = ''
      } else buf += ch
    }
    expect(decls.length).toBeGreaterThanOrEqual(2)
    const outsideTheme = decls.filter((d) => !/^@theme$/.test(d))
    expect(decls.filter((d) => /^@theme$/.test(d))).toHaveLength(1)
    for (const d of outsideTheme) expect(d).toMatch(/@container style\(/)
    expect(code).not.toMatch(/\bfrom\s+(var|hsl|#|rgb)/)
    expect(code).not.toMatch(/\bif\(/)
  })

  it('I-5: the stylesheet never declares --primary-hover-mix', () => {
    // round-02: rev 3 adds --color-primary-hover-mix; match the exact name only
    expect(code).not.toMatch(/(?<![\w-])--primary-hover-mix\s*:/)
  })

  it('AC-23: --color-secondary-hover declared as the AC says', () => {
    expect(code.replace(/\s+/g, ' ')).toContain(
      '--color-secondary-hover: color-mix(in oklab, var(--color-secondary) 90%, var(--color-foreground));'
    )
  })

  it('AC-27: the three gradient utilities are verbatim v0.24.0 and not deprecated', () => {
    for (const u of ['gradient-primary', 'gradient-accent', 'gradient-mesh']) {
      const grab = (s: string) => s.match(new RegExp(`@utility ${u} \\{[^}]*\\}`))?.[0]
      expect(grab(css), u).toBeDefined()
      expect(grab(css)).toBe(grab(base))
      expect(grab(css)).not.toMatch(/deprecat/i)
    }
  })

  it('AC-29: --color-destructive-hover declaration verbatim v0.24.0', () => {
    const grab = (s: string) => strip(s).match(/--color-destructive-hover:[^;]*;/)?.[0]
    expect(grab(css)).toBeDefined()
    expect(grab(css)).toBe(grab(base))
  })

  it('AC-11 (source): --arkite-ink is 24 10% 13%', () => {
    expect(code).toMatch(/--arkite-ink:\s*24 10% 13%;/)
  })
})

describe('AC-28 deprecation surface', () => {
  const dts = resolve(REPO, 'dist/index.d.ts')
  it.skipIf(!existsSync(dts))(
    "dist/index.d.ts: 'gradient' directly preceded by a @deprecated JSDoc",
    () => {
      const d = readFileSync(dts, 'utf8')
      const m = d.match(/type ButtonVariant =([\s\S]*?);/)
      expect(m).not.toBeNull()
      const body = m![1]
      const j = body.match(/\/\*\*([\s\S]*?)\*\/\s*\|\s*'gradient'/)
      expect(j, body).not.toBeNull()
      expect(j![1]).toMatch(/@deprecated/)
      expect(j![1]).toMatch(/'primary'/)
      expect(j![1]).toMatch(/1\.0/)
      // the JSDoc belongs to 'gradient' only: nothing between it and the member
      expect(body).toMatch(/\*\/\s*\|\s*'gradient'/)
    }
  )
  it('api-report.txt ButtonVariant line unchanged; only ThemeTokens gains a line', () => {
    const now = read('api-report.txt').split('\n')
    const then = atBase('api-report.txt').split('\n')
    expect(now.filter((l) => /ButtonVariant/.test(l))).toEqual(
      then.filter((l) => /ButtonVariant/.test(l))
    )
    const added = now.filter((l) => !then.includes(l))
    const removed = then.filter((l) => !now.includes(l))
    expect(removed).toEqual([])
    expect(added.map((l) => l.trim())).toEqual(['primary-hover-mix?: string | undefined'])
  })
  it('Button.tsx / CopyButton.tsx drop the old classes; README marks gradient deprecated', () => {
    for (const f of [
      'src/components/button/Button.tsx',
      'src/components/copy-button/CopyButton.tsx',
    ]) {
      const s = read(f)
      for (const bad of ['gradient-primary', 'text-white', 'opacity-90', 'bg-secondary/80'])
        expect(s, `${f} ${bad}`).not.toContain(bad)
    }
    const row = read('README.md')
      .split('\n')
      .find((l) => /^\|\s*`Button`\s*\|/.test(l))
    expect(row, 'README Button row').toBeDefined()
    expect(row).toMatch(/gradient/)
    expect(row).toMatch(/deprecat|棄用/i)
  })
})
