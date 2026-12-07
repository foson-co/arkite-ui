import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { defaultTheme, type ThemeTokens } from './presets'
import baseline from './__fixtures__/baseline-0.23.1.json'
import { cssVars, hslToHex, parseHsl, readStylesheet, STYLES_DIR } from './__fixtures__/css-vars'

/**
 * The default theme lives in two places that nothing used to tie together:
 * `styles/index.css` (what a consumer's browser actually gets) and
 * `defaultTheme` in presets.ts (what `applyTheme`, `themeToCSS` and the
 * Storybook toolbar hand out). Change one and forget the other, and the theme
 * picker's "default" silently stops being the default.
 */

const css = readStylesheet()
const stylesheet = { light: cssVars(css, ':root'), dark: cssVars(css, '.dark') }
// The fixture keeps the custom-property names as written (`--primary`).
const unprefixed = (vars: Record<string, string>) =>
  Object.fromEntries(Object.entries(vars).map(([key, value]) => [key.slice(2), value]))
const baselineCss = { light: unprefixed(baseline.css.root), dark: unprefixed(baseline.css.dark) }
const modes = ['light', 'dark'] as const

/**
 * The default theme ("soot"): every value that differs from the v0.23.1
 * default, or that the design deliberately holds in place. Source of truth is
 * Appendix A of changes/2026-12-04-default-theme-soot/00-proposal.md — change
 * a value there first.
 *
 * `radius` has no `.dark` declaration in the stylesheet (it is inherited from
 * `:root`), so it is listed once.
 */
const SOOT: Record<string, { light: string; dark?: string }> = {
  primary: { light: '24 10% 13%', dark: '40 15% 94%' },
  'primary-foreground': { light: '40 20% 97%', dark: '24 10% 10%' },
  secondary: { light: '40 12% 93%', dark: '24 7% 17%' },
  'secondary-foreground': { light: '24 10% 22%', dark: '0 0% 95%' },
  accent: { light: '40 12% 93%', dark: '24 7% 17%' },
  'accent-foreground': { light: '24 10% 12%', dark: '40 15% 94%' },
  background: { light: '0 0% 100%', dark: '24 8% 8%' },
  foreground: { light: '24 10% 12%', dark: '0 0% 95%' },
  muted: { light: '40 12% 95%', dark: '24 7% 15%' },
  'muted-foreground': { light: '28 6% 38%', dark: '30 6% 62%' },
  card: { light: '0 0% 100%', dark: '24 7% 11%' },
  'card-foreground': { light: '24 10% 12%', dark: '0 0% 95%' },
  border: { light: '35 10% 87%', dark: '24 7% 20%' },
  // contrast-focus #11 (0.25.0): control borders at 3:1 on background and card.
  input: { light: '35 10% 53%', dark: '24 7% 44%' },
  ring: { light: '30 70% 40%', dark: '32 75% 55%' },
  radius: { light: '0.125rem' },
  'chart-1': { light: '30 70% 42%', dark: '28 65% 48%' },
  'chart-2': { light: '168 80% 45%', dark: '168 80% 55%' },
  'chart-3': { light: '70 45% 38%', dark: '70 45% 55%' },
  'chart-4': { light: '280 65% 60%', dark: '280 65% 68%' },
  'chart-5': { light: '200 80% 50%', dark: '200 80% 58%' },
}

describe('default theme: stylesheet ↔ defaultTheme', () => {
  it.each(modes)('%s: every ThemeTokens key matches the stylesheet verbatim', (mode) => {
    const tokens = defaultTheme[mode]
    for (const key of Object.keys(tokens) as Array<keyof ThemeTokens>) {
      // `--radius` is declared once on :root and inherited by .dark.
      const declared =
        stylesheet[mode][key] ?? (key === 'radius' ? stylesheet.light[key] : undefined)
      expect(declared, `--${key} in ${mode === 'light' ? ':root' : '.dark'}`).toBe(tokens[key])
    }
  })

  it('light and dark define the same set of tokens', () => {
    expect(Object.keys(defaultTheme.dark)).toEqual(Object.keys(defaultTheme.light))
  })

  // contrast-focus #16: --color-link falls back to the primary. A --link here
  // would win over a 0.24 brand stylesheet that only overrides --primary.
  it.each(modes)('%s: neither the stylesheet nor defaultTheme sets link', (mode) => {
    expect(Object.keys(stylesheet[mode]).filter((key) => /^(--)?link$/.test(key))).toEqual([])
    expect('link' in defaultTheme[mode]).toBe(false)
  })
})

describe('default theme: values', () => {
  it.each(modes)('%s: the stylesheet carries the soot palette verbatim', (mode) => {
    for (const [key, value] of Object.entries(SOOT)) {
      if (value[mode] === undefined) continue
      expect(stylesheet[mode][key], `--${key} (${mode})`).toBe(value[mode])
    }
  })

  it('keeps a white page and white cards in light mode', () => {
    expect(stylesheet.light.background).toBe('0 0% 100%')
    expect(stylesheet.light.card).toBe('0 0% 100%')
  })

  // Status colors, presence dots and three of the five chart colors are shared
  // vocabulary across every preset and every consumer's own theme. A new
  // default has no business moving them.
  it.each(modes)('%s: everything outside the soot palette is unchanged since v0.23.1', (mode) => {
    const declared = stylesheet[mode]
    expect(Object.keys(declared)).toEqual(Object.keys(baselineCss[mode]))
    for (const [key, value] of Object.entries(declared)) {
      if (key in SOOT) continue
      expect(value, `--${key} (${mode})`).toBe(baselineCss[mode][key])
    }
  })

  it.each(modes)(
    '%s: status, presence and chart-2/4/5 tokens are unchanged since v0.23.1',
    (mode) => {
      const frozen = Object.keys(baselineCss[mode]).filter(
        (key) =>
          /^(success|warning|destructive|info)(-|$)/.test(key) ||
          key.startsWith('status-') ||
          ['chart-2', 'chart-4', 'chart-5'].includes(key)
      )
      // 4 status colors × (solid, foreground, soft, soft-foreground, border) + 4 presence + 3 chart
      expect(frozen).toHaveLength(27)
      for (const key of frozen) {
        expect(stylesheet[mode][key], `--${key} (${mode})`).toBe(baselineCss[mode][key])
      }
    }
  )

  it('leaves fonts and every shadow token unchanged since v0.23.1', () => {
    const theme = cssVars(css, '@theme')
    const frozen = Object.keys(baseline.css.theme).filter((key) => /^--(font|shadow)-/.test(key))
    // 2 fonts + xs…2xl (6) + 3 sticky
    expect(frozen).toHaveLength(11)
    for (const key of frozen) {
      expect(theme[key.slice(2)], key).toBe((baseline.css.theme as Record<string, string>)[key])
    }
  })
})

describe('default theme: where color is allowed', () => {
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

  // The direction in one rule: the interface itself is near-neutral, and
  // color is spent on state and data.
  it.each(modes)('%s: chrome tokens stay at or below 20% saturation', (mode) => {
    for (const key of chrome) {
      const [, saturation] = parseHsl(stylesheet[mode][key])
      expect(saturation, `--${key} (${mode}) = ${stylesheet[mode][key]}`).toBeLessThanOrEqual(20)
    }
  })

  it.each(modes)('%s: ochre appears only on the focus ring and the first chart color', (mode) => {
    const ochre = Object.keys(SOOT).filter((key) => {
      const value = stylesheet[mode][key]
      if (value === undefined || value === baselineCss[mode][key] || key === 'radius') return false
      const [hue, saturation] = parseHsl(value)
      return hue >= 25 && hue <= 35 && saturation >= 50
    })
    expect(ochre).toEqual(['ring', 'chart-1'])
  })
})

describe('default theme: not the parent brand', () => {
  // The product theme sits in the same family as the Foson mark but must not
  // be the mark's own colors, and the brand color is not a theme token.
  const FOSON = ['#85301f', '#63261a', '#dd5f37', '#c8822f']
  const files = readdirSync(STYLES_DIR, { recursive: true, encoding: 'utf8' }).filter((file) =>
    file.endsWith('.css')
  )

  it('finds the stylesheets it is supposed to scan', () => {
    expect(files).toContain('index.css')
  })

  it.each(files)('%s neither defines --color-foson-brand nor uses a Foson swatch', (file) => {
    const source = readStylesheet(file)
    expect(source).not.toContain('--color-foson-brand')
    for (const hex of FOSON) {
      expect(source.toLowerCase(), hex).not.toContain(hex)
    }
    for (const match of source.matchAll(/:\s*(\d+(?:\.\d+)? \d+(?:\.\d+)?% \d+(?:\.\d+)?%)\s*;/g)) {
      expect(FOSON, `${match[1]} = ${hslToHex(match[1])}`).not.toContain(hslToHex(match[1]))
    }
  })
})
