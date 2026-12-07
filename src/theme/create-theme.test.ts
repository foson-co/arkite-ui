import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { createTheme, type CreateThemeOptions } from './create-theme'
import { contrastRatio, hoverLuminance, hslLuminance, WCAG_AA, WCAG_NON_TEXT } from './contrast'
import { defaultTheme, violetTheme, type ThemePreset, type ThemeTokens } from './presets'
import { themeFileToCSS } from './theme-file'
import { createThemeBaseline } from './__fixtures__/create-theme-0.23.1'
import { createThemeSnapshot, themeFileToCSSSnapshot } from './__fixtures__/create-theme-0.25.0'

describe('createTheme', () => {
  it('creates a theme from a primary color', () => {
    const theme = createTheme({ primary: '#FF6B00' })
    expect(theme.name).toBe('custom')
    expect(theme.light.primary).toMatch(/\d+ \d+% \d+%/)
    expect(theme.dark.primary).toMatch(/\d+ \d+% \d+%/)
  })

  it('uses custom name', () => {
    const theme = createTheme({ name: 'brand', primary: '#635BFF' })
    expect(theme.name).toBe('brand')
  })

  it('uses accent color when provided', () => {
    const theme = createTheme({ primary: '#FF6B00', accent: '#00B4D8' })
    expect(theme.light.accent).not.toBe(theme.light.primary)
    // Accent should be derived from the provided hex
    expect(theme.light.accent).toMatch(/\d+ \d+% \d+%/)
  })

  it('sets appropriate foreground for light primary', () => {
    // White-ish primary => dark foreground
    const theme = createTheme({ primary: '#FFFFFF' })
    expect(theme.light['primary-foreground']).toBe('0 0% 0%')
  })

  it('sets appropriate foreground for dark primary', () => {
    // Dark primary => light foreground
    const theme = createTheme({ primary: '#1a1a2e' })
    expect(theme.light['primary-foreground']).toBe('0 0% 100%')
  })

  it('sets custom radius', () => {
    const theme = createTheme({ primary: '#FF6B00', radius: '0.75rem' })
    expect(theme.light.radius).toBe('0.75rem')
    expect(theme.dark.radius).toBe('0.75rem')
  })

  it('dark mode has lighter primary than light mode', () => {
    const theme = createTheme({ primary: '#3B82F6' })
    const lightL = parseInt(theme.light.primary.split(' ')[2])
    const darkL = parseInt(theme.dark.primary.split(' ')[2])
    expect(darkL).toBeGreaterThanOrEqual(lightL)
  })

  it('picks foreground by actual contrast, not lightness threshold', () => {
    // hsl(210 100% 50%): the old L>55% heuristic paired this blue with
    // white at 3.81:1 — the exact pair fixed in the ocean preset. Real
    // contrast math picks black (5.51:1).
    const theme = createTheme({ primary: '#0080ff' })
    expect(theme.light['primary-foreground']).toBe('0 0% 0%')
  })

  it('computes dark-mode foregrounds instead of hardcoding white', () => {
    // Dark primary is the brand color lightened by 8 points, so a bright
    // brand needs a black foreground there too.
    const theme = createTheme({ primary: '#16a34a' })
    expect(theme.dark['primary-foreground']).toBe('0 0% 0%')
  })

  it('every generated brand pair meets WCAG AA for any input color', () => {
    // Sweep light/mid/dark hues across every channel mix, including the
    // mid-luminance colors where the old heuristic failed.
    const brands = [
      '#0080ff',
      '#16a34a',
      '#ef4444',
      '#f59e0b',
      '#a855f7',
      '#14b8a6',
      '#808080',
      '#FF6B00',
      '#1a1a2e',
      '#e2e8f0',
      '#635BFF',
      '#00B4D8',
    ]
    for (const hex of brands) {
      const theme = createTheme({ primary: hex })
      for (const mode of ['light', 'dark'] as const) {
        for (const [bg, fg] of [
          ['primary', 'primary-foreground'],
          ['accent', 'accent-foreground'],
        ] as const) {
          const ratio = contrastRatio(hslLuminance(theme[mode][fg]), hslLuminance(theme[mode][bg]))
          expect(
            ratio,
            `createTheme(${hex}) ${mode}.${fg} (${theme[mode][fg]}) on ${mode}.${bg} (${theme[mode][bg]}) = ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(WCAG_AA)
        }
      }
    }
  })

  it('computes saturation for dark colors instead of forcing 100%', () => {
    // d / (max - min) is d / d === 1, so every color with L <= 50% used to
    // come back fully saturated. #1a1a2e is a muted navy: 28%, not 100%.
    const theme = createTheme({ primary: '#1a1a2e' })
    expect(theme.light.primary).toBe('240 28% 14%')
  })

  it('round-trips known hex colors to HSL', () => {
    // Anchors both branches of the saturation formula: L <= 50% (dark, muted),
    // L > 50% (light, muted), and the L === 50% boundary that falls to `else`.
    const cases: Array<[string, string]> = [
      ['#1a1a2e', '240 28% 14%'], // dark + muted  -> else branch
      ['#0080ff', '210 100% 50%'], // exactly L 50% -> else branch
      ['#3B82F6', '217 91% 60%'], // light + saturated -> if branch
      ['#e2e8f0', '214 32% 91%'], // light + muted     -> if branch
      ['#808080', '0 0% 50%'], // achromatic
    ]
    for (const [hex, expected] of cases) {
      expect(createTheme({ primary: hex }).light.primary, hex).toBe(expected)
    }
  })

  it('preserves non-brand tokens from its base', () => {
    const theme = createTheme({ primary: '#FF6B00' })
    // Success, warning, destructive come from the base, not from the brand color
    expect(theme.light.success).toMatch(/145/)
    expect(theme.light.warning).toMatch(/38/)
    expect(theme.light.destructive).toMatch(/0 72%/)
  })

  it('builds on the violet neutrals, not on whatever the default theme currently is', () => {
    // A brand theme is a consumer's committed artifact. If it inherited its
    // greys, borders and surfaces from `defaultTheme`, changing the library's
    // default would recolor every branded app on upgrade without a line of
    // their code changing.
    const theme = createTheme({ primary: '#4263EB' })
    for (const mode of ['light', 'dark'] as const) {
      for (const key of ['background', 'foreground', 'muted', 'card', 'border', 'input'] as const) {
        expect(theme[mode][key], `${mode}.${key}`).toBe(violetTheme[mode][key])
      }
    }
    expect(theme.light.foreground).not.toBe(defaultTheme.light.foreground)
    expect(theme.light.radius).toBe('0.5rem')
    expect(theme.light.ring).toBe(theme.light.primary)
  })
})

describe('createTheme is stable (0.25.0 snapshot; vs v0.23.1 only the 0.25.0 keys differ)', () => {
  const hexDigit = fc.constantFrom(...'0123456789abcdefABCDEF')
  const hex = fc
    .oneof(
      fc.array(hexDigit, { minLength: 3, maxLength: 3 }),
      fc.array(hexDigit, { minLength: 6, maxLength: 6 })
    )
    .map((digits) => `#${digits.join('')}`)
  // Every shape parseThemeFile accepts for a radius: bare 0, or a number with rem/em/px.
  const radius = fc.oneof(
    fc.constant('0'),
    fc
      .tuple(
        fc.integer({ min: 0, max: 4 }),
        fc.integer({ min: 0, max: 999 }),
        fc.constantFrom('rem', 'em', 'px')
      )
      .map(([whole, fraction, unit]) => `${whole}.${fraction}${unit}`)
  )
  const options: fc.Arbitrary<CreateThemeOptions> = fc.record(
    {
      primary: hex,
      accent: hex,
      radius,
      name: fc.string({ minLength: 1 }).filter((name) => name.trim() !== ''),
    },
    { requiredKeys: ['primary'] }
  )

  /** Keys 0.25.0 changes or adds: #17's hover mix, contrast-focus's ring, input and link. */
  const CHANGED_IN_0_25 = ['primary-hover-mix', 'ring', 'input', 'link'] as const
  const withoutChanged = (theme: ThemePreset) => {
    const strip = (tokens: ThemeTokens) => {
      const rest: Partial<ThemeTokens> = { ...tokens }
      for (const key of CHANGED_IN_0_25) delete rest[key]
      return rest
    }
    return { ...theme, light: strip(theme.light), dark: strip(theme.dark) }
  }

  // 0.25.0 is the new promise (it replaces "same as v0.23.1"): same input,
  // same output as the frozen 0.25.0 reference, theme CSS included.
  it('returns what 0.25.0 returns for any valid options, and renders the same CSS', () => {
    fc.assert(
      fc.property(options, (input) => {
        expect(createTheme(input)).toEqual(createThemeSnapshot(input))
        expect(themeFileToCSS(input)).toBe(themeFileToCSSSnapshot(input))
      }),
      { numRuns: 500 }
    )
  })

  it('returns the same theme twice for the same options', () => {
    fc.assert(
      fc.property(options, (input) => {
        expect(createTheme(input)).toEqual(createTheme({ ...input }))
      }),
      { numRuns: 100 }
    )
  })

  // Against 0.24 (= v0.23.1 output for every input #17 leaves alone): only the
  // keys above may differ, every other key and value is what it was.
  it('differs from v0.23.1 only in the 0.25.0 keys', () => {
    fc.assert(
      fc.property(options, (input) => {
        expect(withoutChanged(createTheme(input))).toEqual(
          withoutChanged(createThemeBaseline(input))
        )
      }),
      { numRuns: 500 }
    )
  })

  it('holds for the theme files consumers have committed', () => {
    for (const input of [
      { name: 'Ark CRM', primary: '#2563eb', radius: '0.5rem' },
      { name: 'mutantgo', primary: '#4263EB' },
      { primary: '#10b981' },
    ]) {
      expect(createTheme(input)).toEqual(createThemeSnapshot(input))
      expect(themeFileToCSS(input)).toBe(themeFileToCSSSnapshot(input))
      expect(withoutChanged(createTheme(input))).toEqual(withoutChanged(createThemeBaseline(input)))
    }
  })
})

describe('createTheme primary-hover-mix (#17)', () => {
  it('lightens the dark-mode hover of ark-crm and mutant-go and keeps light darkening', () => {
    for (const primary of ['#2563eb', '#4263EB']) {
      const theme = createTheme({ primary })
      expect(theme.light['primary-hover-mix'], primary).toBe('0 0% 0%')
      expect(theme.dark['primary-hover-mix'], primary).toBe('0 0% 100%')
    }
  })

  it('writes no key when both modes can darken', () => {
    for (const primary of ['#10b981', '#635bff', '#1a1a2e', '#FFFFFF']) {
      const theme = createTheme({ primary })
      expect('primary-hover-mix' in theme.light, primary).toBe(false)
      expect('primary-hover-mix' in theme.dark, primary).toBe(false)
    }
  })

  it('puts the key right after primary-foreground', () => {
    const keys = Object.keys(createTheme({ primary: '#2563eb' }).dark)
    expect(keys[keys.indexOf('primary-foreground') + 1]).toBe('primary-hover-mix')
  })

  it('keeps the foreground at AA on the hover shade it picked (sampled)', () => {
    for (const primary of ['#2563eb', '#4263EB', '#10b981', '#635bff', '#885544', '#f16', '#854']) {
      const theme = createTheme({ primary })
      for (const mode of ['light', 'dark'] as const) {
        const tokens = theme[mode]
        const ratio = contrastRatio(
          hslLuminance(tokens['primary-foreground']),
          hoverLuminance(tokens.primary, tokens['primary-hover-mix'])
        )
        expect(ratio, `${primary} ${mode}`).toBeGreaterThanOrEqual(WCAG_AA)
      }
    }
  })
})

describe('createTheme ring (contrast-focus #15)', () => {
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

  it('keeps ring equal to primary for brand colors that already clear 3:1', () => {
    for (const primary of ['#2563eb', '#4263EB', '#635bff']) {
      const theme = createTheme({ primary })
      expect(theme.light.ring, primary).toBe(theme.light.primary)
      expect(theme.dark.ring, primary).toBe(theme.dark.primary)
    }
  })

  it('darkens the light ring of a bright brand color to the first passing lightness', () => {
    const theme = createTheme({ primary: '#10b981' })
    expect(theme.light.ring).toBe('160 84% 34%')
    expect(theme.dark.ring).toBe(theme.dark.primary)
  })

  it('puts the ring at 3:1 or more on every ring surface (sampled)', () => {
    for (const primary of ['#10b981', '#f59e0b', '#06b6d4', '#ffff00', '#fff', '#000', '#123']) {
      const theme = createTheme({ primary })
      for (const mode of ['light', 'dark'] as const) {
        const tokens = theme[mode]
        for (const surface of RING_SURFACES) {
          const ratio = contrastRatio(hslLuminance(tokens.ring), hslLuminance(tokens[surface]))
          expect(ratio, `${primary} ${mode} ring on ${surface}`).toBeGreaterThanOrEqual(
            WCAG_NON_TEXT
          )
        }
      }
    }
  })

  it('moves only the lightness of the ring', () => {
    const theme = createTheme({ primary: '#f59e0b' })
    const [h, s] = theme.light.primary.split(' ')
    expect(theme.light.ring.startsWith(`${h} ${s} `)).toBe(true)
    expect(theme.light.ring).not.toBe(theme.light.primary)
  })
})

describe('createTheme link (contrast-focus #16)', () => {
  it('adds a link where a mode’s primary is under 4.5:1 as text, in both modes', () => {
    // ark-crm: dark needs one; light repeats its primary so the generated
    // :root --link cannot be missing from .dark (verify round-01 FIX-1).
    const crm = createTheme({ primary: '#2563eb' })
    expect(crm.light.link).toBe(crm.light.primary)
    expect(crm.dark.link).not.toBe(crm.dark.primary)
    // ark-shield: light needs one; dark keeps its own primary as the link.
    const shield = createTheme({ primary: '#10b981' })
    expect(shield.light.link).toBe('160 84% 27%')
    expect(shield.dark.link).toBe(shield.dark.primary)
  })

  it('writes link in both modes or neither, for every three-digit hex (AC-32)', () => {
    const digits = '0123456789abcdef'
    const unpaired: string[] = []
    let withLink = 0
    for (const r of digits)
      for (const g of digits)
        for (const b of digits) {
          const theme = createTheme({ primary: `#${r}${g}${b}` })
          const [light, dark] = [theme.light.link !== undefined, theme.dark.link !== undefined]
          if (light !== dark) unpaired.push(`#${r}${g}${b}`)
          if (light) withLink++
        }
    expect(unpaired).toEqual([])
    expect(withLink).toBe(4095)
  })

  it('never inherits violet’s own link', () => {
    for (const primary of ['#1a1a2e', '#ffffff', '#635bff']) {
      const theme = createTheme({ primary })
      for (const mode of ['light', 'dark'] as const) {
        if (theme[mode].link !== undefined && violetTheme[mode].link !== theme[mode].primary) {
          expect(theme[mode].link).not.toBe(violetTheme[mode].link)
        }
      }
    }
    // #635bff: light needs a darker link; dark clears 4.5:1 and repeats its
    // primary rather than violet dark's 250 100% 76%.
    const brand = createTheme({ primary: '#635bff' })
    expect(brand.light.link).toBe('243 100% 66%')
    expect(brand.dark.link).toBe(brand.dark.primary)
  })

  it('puts link right after ring, keeps hue and saturation, clears 4.5:1 on background, card and muted (sampled)', () => {
    for (const primary of ['#2563eb', '#4263EB', '#10b981', '#f59e0b', '#ffff00', '#123']) {
      const theme = createTheme({ primary })
      for (const mode of ['light', 'dark'] as const) {
        const tokens = theme[mode]
        const text = tokens.link ?? tokens.primary
        for (const surface of ['background', 'card', 'muted'] as const) {
          const ratio = contrastRatio(hslLuminance(text), hslLuminance(tokens[surface]))
          expect(ratio, `${primary} ${mode} link on ${surface}`).toBeGreaterThanOrEqual(WCAG_AA)
        }
        if (tokens.link !== undefined) {
          const keys = Object.keys(tokens)
          expect(keys[keys.indexOf('ring') + 1]).toBe('link')
          const [h, sat] = tokens.primary.split(' ')
          expect(tokens.link.startsWith(`${h} ${sat} `)).toBe(true)
        }
      }
    }
  })
})
