import { describe, it, expect } from 'vitest'
import { applyDarkTheme, applyTheme, themeToCSS } from './apply-theme'
import { contrastRatio, hslLuminance, WCAG_AA } from './contrast'
import { createTheme } from './create-theme'
import { themePresets, type ThemePreset } from './presets'
import { themeFileToCSS } from './theme-file'

// contrast-focus verify round-01 FIX-1 (AC-45): a theme delivered as CSS —
// themeToCSS(), themeFileToCSS(), i.e. what `arkite-ui theme apply` writes —
// must paint the same link color as the same theme applied at runtime.
// `:root {…}` and `.dark {…}` both sit on <html>, so a `--link` that only
// :root declares stays in effect in dark mode; that is how a light-mode link
// leaked into dark mode (2449 of the 4096 three-digit hex brand colors, down
// to 2.66:1) before createTheme() and the presets wrote `link` in both modes.

type Mode = 'light' | 'dark'
const MODES = ['light', 'dark'] as const

/** Declarations inside every `<selector> { … }` block of `css`, in source order. */
function declarations(css: string, selector: string): Array<[string, string]> {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const found: Array<[string, string]> = []
  for (const [, sel, body] of rules.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (sel.trim() !== selector) continue
    for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      found.push([name, value.trim()])
    }
  }
  return found
}

/**
 * The link color `--color-link: hsl(var(--link, var(--primary)))` resolves to
 * on `<html>` (`<html class="dark">` for dark) under a `:root {…} .dark {…}`
 * stylesheet: `.dark` wins where it declares a variable, `:root` elsewhere.
 */
function linkFromStylesheet(css: string, mode: Mode): string {
  const vars = new Map(declarations(css, ':root'))
  if (mode === 'dark') for (const [name, value] of declarations(css, '.dark')) vars.set(name, value)
  return vars.get('--link') ?? vars.get('--primary')!
}

/** The same, for the theme applied at runtime with applyTheme() / applyDarkTheme(). */
function linkFromRuntime(theme: ThemePreset, mode: Mode): string {
  const element = document.createElement('div')
  if (mode === 'dark') applyDarkTheme(theme, element)
  else applyTheme(theme, element)
  return (
    element.style.getPropertyValue('--link') || element.style.getPropertyValue('--primary')
  ).trim()
}

function minTextContrast(theme: ThemePreset, mode: Mode, link: string): number {
  const tokens = theme[mode]
  return Math.min(
    ...[tokens.background, tokens.card, tokens.muted].map((surface) =>
      contrastRatio(hslLuminance(link), hslLuminance(surface))
    )
  )
}

const HEX = '0123456789abcdef'
const THREE_DIGIT_HEX = [...HEX].flatMap((r) =>
  [...HEX].flatMap((g) => [...HEX].map((b) => `#${r}${g}${b}`))
)

describe('a theme delivered as CSS paints the runtime link color in both modes (AC-45)', () => {
  it('themeFileToCSS() (`theme apply`) for ark-shield #10b981: dark keeps its own primary', () => {
    const css = themeFileToCSS({ primary: '#10b981' })
    expect(linkFromStylesheet(css, 'light')).toBe('160 84% 27%')
    expect(linkFromStylesheet(css, 'dark')).toBe('160 84% 47%')
  })

  // Split by the first digit so no single test runs long enough to time out
  // when the unit project runs in parallel; together they still cover all 4096.
  it.each([...HEX])(
    'themeFileToCSS() for every three-digit hex #%s__: same link as applyTheme() / applyDarkTheme(), 4.5:1 on background, card and muted',
    (first) => {
      const mismatched: string[] = []
      const faint: string[] = []
      for (const primary of THREE_DIGIT_HEX.filter((hex) => hex[1] === first)) {
        const theme = createTheme({ primary })
        const css = themeFileToCSS({ primary })
        for (const mode of MODES) {
          const painted = linkFromStylesheet(css, mode)
          if (painted !== linkFromRuntime(theme, mode)) mismatched.push(`${primary} ${mode}`)
          const ratio = minTextContrast(theme, mode, painted)
          if (ratio < WCAG_AA) faint.push(`${primary} ${mode} ${ratio.toFixed(2)}`)
        }
      }
      expect({ count: mismatched.length, sample: mismatched.slice(0, 5) }).toEqual({
        count: 0,
        sample: [],
      })
      expect({ count: faint.length, sample: faint.slice(0, 5) }).toEqual({ count: 0, sample: [] })
    }
  )

  it.each(Object.keys(themePresets) as Array<keyof typeof themePresets>)(
    'themeToCSS(%s): same link as applyTheme() / applyDarkTheme(), 4.5:1 on background, card and muted',
    (name) => {
      const theme = themePresets[name]
      const css = themeToCSS(theme)
      for (const mode of MODES) {
        const painted = linkFromStylesheet(css, mode)
        expect(painted, `${name} ${mode}`).toBe(linkFromRuntime(theme, mode))
        expect(minTextContrast(theme, mode, painted), `${name} ${mode}`).toBeGreaterThanOrEqual(
          WCAG_AA
        )
      }
    }
  )
})
