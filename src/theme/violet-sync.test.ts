import { describe, it, expect } from 'vitest'
import { violetTheme, type ThemeTokens } from './presets'
import baseline from './__fixtures__/baseline-0.23.1.json'
import { cssVars, readStylesheet } from './__fixtures__/css-vars'

/**
 * The violet theme has two carriers: `violetTheme` in presets.ts (what
 * `applyTheme` and `createTheme` read) and `styles/themes/violet.css` (the
 * one-line way back for a consumer who wants the pre-soot look). The CSS file
 * is hand-written, so nothing but this test keeps the two from drifting —
 * and a drifted file is a "switch back" that quietly does not switch back.
 */

const css = readStylesheet('themes/violet.css')
const stylesheet = { light: cssVars(css, ':root'), dark: cssVars(css, '.dark') }
const baselineCss = { light: baseline.css.root, dark: baseline.css.dark }
const modes = ['light', 'dark'] as const

// The two chart colors the default theme changed. They are not ThemeTokens,
// so `violetTheme` cannot carry them; the stylesheet has to.
const CHART = ['chart-1', 'chart-3'] as const

describe('violet theme: stylesheet ↔ violetTheme', () => {
  it.each(modes)('%s: every ThemeTokens key matches the stylesheet verbatim', (mode) => {
    const tokens = violetTheme[mode]
    for (const key of Object.keys(tokens) as Array<keyof ThemeTokens>) {
      // No inheritance fallback here, unlike the default theme: each block
      // declares the full set, `--radius` included.
      expect(stylesheet[mode][key], `--${key} in ${mode === 'light' ? ':root' : '.dark'}`).toBe(
        tokens[key]
      )
    }
  })

  it.each(modes)('%s: declares the theme tokens, two chart colors and nothing else', (mode) => {
    expect(Object.keys(stylesheet[mode]).sort()).toEqual(
      [...Object.keys(violetTheme[mode]), ...CHART].sort()
    )
  })

  it.each(modes)('%s: chart-1 and chart-3 are the v0.23.1 values', (mode) => {
    for (const key of CHART) {
      expect(stylesheet[mode][key], `--${key} (${mode})`).toBe(baselineCss[mode][`--${key}`])
    }
  })
})

describe('violet theme: stylesheet shape', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '')

  // Variables only. An `@theme` block would recompile utilities and an
  // `@import` would pull the main stylesheet in a second time.
  it('contains no at-rule', () => {
    expect(rules).not.toContain('@')
  })

  it('has exactly two top-level blocks, :root then .dark', () => {
    expect([...rules.matchAll(/^([^\s{}][^{}\n]*?)\s*\{/gm)].map((match) => match[1])).toEqual([
      ':root',
      '.dark',
    ])
  })
})
