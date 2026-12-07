import { afterEach, describe, it, expect } from 'vitest'
import { applyTheme } from './apply-theme'
import { defaultTheme, themePresets, violetTheme } from './presets'
import fc from 'fast-check'
import {
  contrastRatio,
  HOVER_MIX,
  hoverLuminance,
  hslLuminance,
  mixLuminance,
  primaryHoverLightens,
  WCAG_AA,
} from './contrast'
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

  // #17: presets darken their hover (or, default light, lighten it through the
  // stylesheet); none of them carries the createTheme()-only direction key.
  it('no preset sets primary-hover-mix', () => {
    for (const [name, preset] of Object.entries(themePresets)) {
      for (const mode of ['light', 'dark'] as const) {
        expect('primary-hover-mix' in preset[mode], `${name}.${mode}`).toBe(false)
      }
    }
  })

  it('hoverLuminance follows primary-hover-mix', () => {
    const primary = '221 83% 61%'
    expect(hoverLuminance(primary, '0 0% 100%')).toBe(mixLuminance(primary, HOVER_MIX, 'white'))
    expect(hoverLuminance(primary, '0 0% 0%')).toBe(mixLuminance(primary, HOVER_MIX, 'black'))
    expect(hoverLuminance(primary)).toBe(mixLuminance(primary, HOVER_MIX, 'black'))
    expect(() => hoverLuminance(primary, '0 100% 50%')).toThrow(/unsupported/)
  })

  it('hover math matches the issue #27 measurement and only raises white-text contrast', () => {
    // Default light primary: resting 5.11:1, old /90 on white 4.31:1 (below AA).
    const white = hslLuminance('0 0% 100%')
    const rest = contrastRatio(white, hslLuminance('250 100% 65%'))
    const hover = contrastRatio(white, hoverLuminance('250 100% 65%'))
    expect(rest).toBeCloseTo(5.11, 1)
    expect(hover).toBeGreaterThan(rest)
    expect(hover).toBeGreaterThanOrEqual(WCAG_AA)
  })

  // D8 (interaction signals): the ink primary of the default light theme
  // barely darkens (1.07x), so there — and only there — the primary hover mixes
  // with white instead. Every other preset and mode keeps the darkening exactly.
  it('default.light: the primary hover lightens enough to see (luminance ratio >= 1.3)', () => {
    const primary = defaultTheme.light.primary
    const rest = hslLuminance(primary)
    const hover = hoverLuminance(primary)
    const darkened = mixLuminance(primary, HOVER_MIX, 'black')
    expect(primaryHoverLightens(primary)).toBe(true)
    expect(hover).toBe(mixLuminance(primary, HOVER_MIX, 'white'))
    expect((hover + 0.05) / (rest + 0.05)).toBeGreaterThanOrEqual(1.3)
    // What the soot baseline did (and what browsers without style queries still do).
    expect((rest + 0.05) / (darkened + 0.05)).toBeLessThan(1.1)
  })

  for (const [name, preset] of Object.entries(themePresets)) {
    for (const mode of ['light', 'dark'] as const) {
      if (name === 'default' && mode === 'light') continue
      it(`${name}.${mode}: the primary hover still darkens by HOVER_MIX`, () => {
        const primary = preset[mode].primary
        expect(primaryHoverLightens(primary)).toBe(false)
        expect(hoverLuminance(primary)).toBe(mixLuminance(primary, HOVER_MIX, 'black'))
        expect(hoverLuminance(primary)).toBeLessThan(hslLuminance(primary))
      })
    }
  }

  it('only the default light ink, however it is spelled, lightens on hover', () => {
    const soot = defaultTheme.light.primary
    // Hover signals (#20): the stylesheet's queries compare the painted color
    // with the ink, so other spellings of the same color lighten too — and here.
    for (const spelling of ['24deg 10% 13%', '24  10% 13%', ' 24 10% 13%', '24 10% 13.0%']) {
      expect(primaryHoverLightens(spelling), JSON.stringify(spelling)).toBe(true)
    }
    for (const near of ['24 10% 14%', '25 10% 13%', '24 11% 13%']) {
      expect(primaryHoverLightens(near), near).toBe(false)
    }
    const hsl = fc
      .tuple(
        fc.integer({ min: 0, max: 359 }),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 100 })
      )
      .map(([h, s, l]) => `${h} ${s}% ${l}%`)
      .filter((value) => value !== soot)
    fc.assert(
      fc.property(hsl, (primary) => {
        expect(hoverLuminance(primary)).toBe(mixLuminance(primary, HOVER_MIX, 'black'))
      })
    )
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
  // contrast-focus (0.25.0) moves exactly these, for accessibility: the
  // control border (#11, every theme) and the primary as text (#16, three
  // modes). Everything else stays v0.23.1.
  const CHANGED_IN_0_25 = ['input', 'link'] as const
  const without = (tokens: object) => {
    const rest: Record<string, string> = { ...(tokens as Record<string, string>) }
    for (const key of CHANGED_IN_0_25) delete rest[key]
    return rest
  }

  it('violet is the v0.23.1 default theme, token for token apart from input and link', () => {
    expect(themePresets.violet).toBe(violetTheme)
    expect(without(violetTheme.light)).toEqual(without(baseline.presets.default.light))
    expect(without(violetTheme.dark)).toEqual(without(baseline.presets.default.dark))
  })

  it.each(['neutral', 'ocean', 'forest'] as const)(
    '%s is unchanged since v0.23.1 apart from input and link',
    (name) => {
      const preset = themePresets[name]
      const frozen = baseline.presets[name]
      expect(preset.name).toBe(frozen.name)
      expect(without(preset.light)).toEqual(without(frozen.light))
      expect(without(preset.dark)).toEqual(without(frozen.dark))
    }
  )

  it('link differs from primary exactly in violet dark, ocean light and forest light (#16)', () => {
    const set = Object.entries(themePresets).flatMap(([name, preset]) =>
      (['light', 'dark'] as const)
        .filter((mode) => (preset[mode].link ?? preset[mode].primary) !== preset[mode].primary)
        .map((mode) => `${name} ${mode} ${preset[mode].link}`)
    )
    expect(set).toEqual([
      'violet dark 250 100% 76%',
      'ocean light 210 100% 43%',
      'forest light 152 60% 31%',
    ])
  })

  // contrast-focus rev 4 (verify round-01 FIX-1): `link` is set in both modes
  // or neither. themeToCSS() writes :root and .dark onto the same <html>, so a
  // --link only :root declared would paint dark mode too; the mode that needs
  // none repeats its primary, which is what var(--link, var(--primary)) paints.
  it('link is set in both modes or neither; the other mode repeats its primary', () => {
    const paired = Object.entries(themePresets).map(([name, preset]) => [
      name,
      preset.light.link !== undefined,
      preset.dark.link !== undefined,
    ])
    expect(paired).toEqual([
      ['default', false, false],
      ['violet', true, true],
      ['neutral', false, false],
      ['ocean', true, true],
      ['forest', true, true],
    ])
    expect(violetTheme.light.link).toBe(violetTheme.light.primary)
    expect(themePresets.ocean.dark.link).toBe(themePresets.ocean.dark.primary)
    expect(themePresets.forest.dark.link).toBe(themePresets.forest.dark.primary)
    for (const preset of Object.values(themePresets)) {
      for (const mode of ['light', 'dark'] as const) {
        const keys = Object.keys(preset[mode])
        if (preset[mode].link !== undefined) {
          expect(keys[keys.indexOf('ring') + 1], `${preset.name} ${mode}`).toBe('link')
        }
      }
    }
  })

  it.each(Object.keys(themePresets) as Array<keyof typeof themePresets>)(
    '%s: the link color (link, else primary) is 4.5:1 text on background, card and muted (#16)',
    (name) => {
      for (const mode of ['light', 'dark'] as const) {
        const tokens = themePresets[name][mode]
        const text = tokens.link ?? tokens.primary
        for (const surface of ['background', 'card', 'muted'] as const) {
          const ratio = contrastRatio(hslLuminance(text), hslLuminance(tokens[surface]))
          expect(ratio, `${name} ${mode} link on ${surface}`).toBeGreaterThanOrEqual(WCAG_AA)
        }
      }
    }
  )

  it.each(Object.keys(themePresets) as Array<keyof typeof themePresets>)(
    '%s: input is a 3:1 control border on background and card (#11)',
    (name) => {
      for (const mode of ['light', 'dark'] as const) {
        const tokens = themePresets[name][mode]
        for (const surface of ['background', 'card'] as const) {
          const ratio = contrastRatio(hslLuminance(tokens.input), hslLuminance(tokens[surface]))
          expect(ratio, `${name} ${mode} input on ${surface}`).toBeGreaterThanOrEqual(WCAG_NON_TEXT)
        }
      }
    }
  )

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
