import { afterEach, describe, it, expect } from 'vitest'
import { applyTheme } from './apply-theme'
import { defaultTheme, themePresets, violetTheme } from './presets'
import { contrastRatio, hoverLuminance, hslLuminance, WCAG_AA } from './contrast'
import baseline from './__fixtures__/baseline-0.23.1.json'

/** WCAG 1.4.11 threshold for non-text UI such as a focus indicator. */
const WCAG_NON_TEXT = 3

describe('theme presets contrast (WCAG AA regression guard)', () => {
  // Every background/foreground pair the presets promise. If a palette
  // tweak drops any pair below 4.5:1, this fails instead of waiting for
  // someone to eyeball the Storybook contrast audit page.
  const pairs = [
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
  ] as const

  for (const [name, preset] of Object.entries(themePresets)) {
    for (const mode of ['light', 'dark'] as const) {
      it(`${name}.${mode}: every pair meets 4.5:1`, () => {
        const tokens = preset[mode]
        for (const [bgKey, fgKey] of pairs) {
          const ratio = contrastRatio(hslLuminance(tokens[fgKey]), hslLuminance(tokens[bgKey]))
          expect(
            ratio,
            `${name}.${mode}.${fgKey} (${tokens[fgKey]}) on ${name}.${mode}.${bgKey} (${tokens[bgKey]}) = ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(WCAG_AA)
        }
      })
    }
  }

  // #27: solid-fill buttons darken on hover (styles/index.css --color-*-hover). The old
  // `hover:bg-*/90` faded the fill and dropped white text below AA even on the default
  // theme (primary 5.11 → 4.31:1). Guard the hover shade, not just the resting one.
  for (const [name, preset] of Object.entries(themePresets)) {
    for (const mode of ['light', 'dark'] as const) {
      it(`${name}.${mode}: hover shades of primary/destructive keep 4.5:1`, () => {
        const tokens = preset[mode]
        for (const [bgKey, fgKey] of [
          ['primary', 'primary-foreground'],
          ['destructive', 'destructive-foreground'],
        ] as const) {
          const ratio = contrastRatio(hslLuminance(tokens[fgKey]), hoverLuminance(tokens[bgKey]))
          expect(
            ratio,
            `${name}.${mode}.${fgKey} on hover(${bgKey} ${tokens[bgKey]}) = ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(WCAG_AA)
        }
      })
    }
  }

  it('hover math matches the issue #27 measurement and only raises white-text contrast', () => {
    // Default light primary: resting 5.11:1, old /90 on white 4.31:1 (below AA).
    const white = hslLuminance('0 0% 100%')
    const rest = contrastRatio(white, hslLuminance('250 100% 65%'))
    const hover = contrastRatio(white, hoverLuminance('250 100% 65%'))
    expect(rest).toBeCloseTo(5.11, 1)
    expect(hover).toBeGreaterThan(rest)
    expect(hover).toBeGreaterThanOrEqual(WCAG_AA)
  })

  // Until v0.23 this was one rule: "ring always equals primary". The default
  // theme now has an ink primary and an ochre ring, so the rule splits into the
  // two things it was really protecting.

  // 1. A focus ring has to be visible on every surface a focusable control can
  //    sit on. Measured on the opaque token; components that paint it at
  //    reduced opacity are a separate, pre-existing gap.
  for (const [name, preset] of Object.entries(themePresets)) {
    for (const mode of ['light', 'dark'] as const) {
      it(`${name}.${mode}: ring meets 3:1 on every surface`, () => {
        const tokens = preset[mode]
        for (const surface of ['background', 'card', 'muted', 'secondary'] as const) {
          const ratio = contrastRatio(hslLuminance(tokens.ring), hslLuminance(tokens[surface]))
          expect(
            ratio,
            `${name}.${mode}.ring (${tokens.ring}) on ${surface} (${tokens[surface]}) = ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(WCAG_NON_TEXT)
        }
      })
    }
  }

  // 2. The brand presets still focus in their brand color. Only `default` is
  //    allowed a ring that differs from its primary.
  it('ring equals primary in every preset except default', () => {
    for (const [name, preset] of Object.entries(themePresets)) {
      if (name === 'default') continue
      for (const mode of ['light', 'dark'] as const) {
        expect(preset[mode].ring, `${name}.${mode}.ring`).toBe(preset[mode].primary)
      }
    }
  })

  // The 14 pairs above are each token's own foreground. The default theme also
  // gets read in these combinations: secondary text on every plain surface,
  // body text on the tinted ones, and primary used as a text color (links,
  // active nav items) now that primary is ink rather than a brand hue.
  for (const mode of ['light', 'dark'] as const) {
    it(`default.${mode}: cross-surface text pairs meet 4.5:1`, () => {
      const tokens = defaultTheme[mode]
      for (const [fgKey, bgKey] of [
        ['muted-foreground', 'background'],
        ['muted-foreground', 'card'],
        ['muted-foreground', 'secondary'],
        ['foreground', 'muted'],
        ['foreground', 'secondary'],
        ['primary', 'background'],
        ['primary', 'card'],
        ['primary', 'muted'],
      ] as const) {
        const ratio = contrastRatio(hslLuminance(tokens[fgKey]), hslLuminance(tokens[bgKey]))
        expect(
          ratio,
          `default.${mode}.${fgKey} (${tokens[fgKey]}) on ${bgKey} (${tokens[bgKey]}) = ${ratio.toFixed(2)}:1`
        ).toBeGreaterThanOrEqual(WCAG_AA)
      }
    })
  }
})

describe('theme presets (public shape and frozen values)', () => {
  it('exposes exactly five presets, default first', () => {
    expect(Object.keys(themePresets)).toEqual(['default', 'violet', 'neutral', 'ocean', 'forest'])
    for (const [key, preset] of Object.entries(themePresets)) {
      expect(preset.name, key).toBe(key)
    }
  })

  // `violet` is the look every consumer had through v0.23, kept so they can
  // stay on it. It is only worth keeping if it is exactly that look — and
  // createTheme() builds every brand theme on top of it.
  it('violet is the v0.23.1 default theme, token for token', () => {
    expect(themePresets.violet).toBe(violetTheme)
    expect(violetTheme.light).toEqual(baseline.presets.default.light)
    expect(violetTheme.dark).toEqual(baseline.presets.default.dark)
  })

  it.each(['neutral', 'ocean', 'forest'] as const)('%s is unchanged since v0.23.1', (name) => {
    expect(themePresets[name]).toEqual(baseline.presets[name])
  })

  describe('switching presets at runtime', () => {
    afterEach(() => {
      document.documentElement.removeAttribute('style')
    })

    // What the Storybook toolbar and a consumer's theme picker both do.
    it('applying violet puts the v0.23 primary and radius back on :root', () => {
      applyTheme(themePresets.violet)
      const style = document.documentElement.style
      expect(style.getPropertyValue('--primary')).toBe('250 100% 65%')
      expect(style.getPropertyValue('--radius')).toBe('0.5rem')
    })
  })
})
