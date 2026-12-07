import type { ThemeTokens, ThemePreset } from './presets'
import { violetTheme } from './presets'
import {
  ensureContrast,
  HOVER_MIX_WHITE,
  pickForeground,
  primaryHoverMix,
  WCAG_AA,
  WCAG_NON_TEXT,
} from './contrast'

/**
 * Parse a hex color to HSL components.
 * Returns "H S% L%" string for CSS variable usage.
 */
function hexToHsl(hex: string): string {
  hex = hex.replace('#', '')
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
  }

  const r = parseInt(hex.substring(0, 2), 16) / 255
  const g = parseInt(hex.substring(2, 4), 16) / 255
  const b = parseInt(hex.substring(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2

  if (max === min) {
    return `0 0% ${Math.round(l * 100)}%`
  }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

  let h: number
  switch (max) {
    case r:
      h = ((g - b) / d + (g < b ? 6 : 0)) / 6
      break
    case g:
      h = ((b - r) / d + 2) / 6
      break
    default:
      h = ((r - g) / d + 4) / 6
      break
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

/**
 * `tokens` with `primary-hover-mix` inserted right after `primary-foreground`,
 * so themeToCSS() writes it next to the primary it belongs to.
 */
function withPrimaryHoverMix(tokens: ThemeTokens, mix: string): ThemeTokens {
  const entries: Array<[string, string]> = []
  for (const [key, value] of Object.entries(tokens)) {
    entries.push([key, value])
    if (key === 'primary-foreground') entries.push(['primary-hover-mix', mix])
  }
  return Object.fromEntries(entries) as unknown as ThemeTokens
}

/**
 * The surfaces a focus frame in `ring` is drawn on (contrast-focus D1): the
 * page, cards, muted panels, secondary fills and the four soft status fills
 * (Toast buttons sit on those).
 */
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

/**
 * The focus-ring color for a mode: the primary when it clears 3:1 on every
 * ring surface, else the primary darkened (light mode) or lightened (dark
 * mode) by the fewest whole lightness points that does.
 */
function ringFor(primary: string, tokens: ThemeTokens, direction: 'darker' | 'lighter'): string {
  return ensureContrast(
    primary,
    RING_SURFACES.map((key) => tokens[key]),
    WCAG_NON_TEXT,
    direction
  )
}

/**
 * The primary as text (#16) for a mode: the primary when it is 4.5:1 on
 * `background`, `card` and `muted`, else the primary darkened (light mode) or
 * lightened (dark mode) by the fewest whole lightness points that clears all
 * three.
 */
function linkFor(tokens: ThemeTokens, direction: 'darker' | 'lighter'): string {
  return ensureContrast(
    tokens.primary,
    [tokens.background, tokens.card, tokens.muted],
    WCAG_AA,
    direction
  )
}

/**
 * `tokens` without the `link` it inherited from `violetTheme`, and with
 * `link` inserted right after `ring` when one is given.
 */
function withLink(tokens: ThemeTokens, link: string | undefined): ThemeTokens {
  const { link: _inherited, ...rest } = tokens
  if (link === undefined) return rest as ThemeTokens
  const entries: Array<[string, string]> = []
  for (const [key, value] of Object.entries(rest)) {
    entries.push([key, value])
    if (key === 'ring') entries.push(['link', link])
  }
  return Object.fromEntries(entries) as unknown as ThemeTokens
}

/**
 * Adjust the lightness of an HSL string.
 */
function adjustLightness(hsl: string, delta: number): string {
  const parts = hsl.match(/(\d+)\s+(\d+)%\s+(\d+)%/)
  if (!parts) return hsl
  const h = parseInt(parts[1])
  const s = parseInt(parts[2])
  const l = Math.max(0, Math.min(100, parseInt(parts[3]) + delta))
  return `${h} ${s}% ${l}%`
}

export interface CreateThemeOptions {
  /** Theme name */
  name?: string
  /** Primary brand color (hex) */
  primary: string
  /** Accent color (hex). Defaults to a complementary color. */
  accent?: string
  /** Border radius. Defaults to "0.5rem". */
  radius?: string
}

/**
 * Create a complete theme from 1-2 input colors.
 *
 * @example
 * ```ts
 * import { createTheme, applyTheme } from '@arkite-ui/core'
 *
 * const myTheme = createTheme({
 *   primary: '#FF6B00',
 *   accent: '#00B4D8',
 * })
 *
 * applyTheme(myTheme) // applies to :root
 * ```
 */
export function createTheme(options: CreateThemeOptions): ThemePreset {
  const primaryHsl = hexToHsl(options.primary)
  const accentHsl = options.accent ? hexToHsl(options.accent) : adjustLightness(primaryHsl, 10)
  const radius = options.radius ?? '0.5rem'
  const darkPrimaryHsl = adjustLightness(primaryHsl, 8)
  const darkAccentHsl = adjustLightness(accentHsl, 8)

  // Built on `violetTheme`, deliberately not on `defaultTheme`: a brand theme
  // is something consumers generate once and commit (`arkite-ui theme apply`)
  // or apply at startup. Its neutrals, borders and status colors must not move
  // when the library's default theme does. Same input, same output — pinned by
  // a snapshot in create-theme.test.ts. 0.25.0 changed the output on purpose
  // (#17 hover mix; contrast-focus: `ring` kept at 3:1, see ringFor(); `input`
  // follows violet's; a `link` where the primary is too faint as text, see
  // linkFor() — violet's own `link` is never inherited).
  const lightBase: ThemeTokens = {
    ...violetTheme.light,
    primary: primaryHsl,
    'primary-foreground': pickForeground(primaryHsl),
    accent: accentHsl,
    'accent-foreground': pickForeground(accentHsl),
    ring: ringFor(primaryHsl, violetTheme.light, 'darker'),
    radius,
  }

  const darkBase: ThemeTokens = {
    ...violetTheme.dark,
    primary: darkPrimaryHsl,
    'primary-foreground': pickForeground(darkPrimaryHsl),
    accent: darkAccentHsl,
    'accent-foreground': pickForeground(darkAccentHsl),
    ring: ringFor(darkPrimaryHsl, violetTheme.dark, 'lighter'),
    radius,
  }

  // #16: a mode whose primary is too faint as text gets a `link`. Like #17's
  // mix below, the key is written only when some mode needs it, and then in
  // both modes — the other one with its own primary, which is what
  // `var(--link, var(--primary))` paints without it. The .dark block sits on
  // the same <html> as :root, so a `link` left only in :root would leak into
  // dark mode (contrast-focus verify round-01 FIX-1).
  const lightLink = linkFor(lightBase, 'darker')
  const darkLink = linkFor(darkBase, 'lighter')
  const needsLink = lightLink !== lightBase.primary || darkLink !== darkBase.primary
  const light = withLink(lightBase, needsLink ? lightLink : undefined)
  const dark = withLink(darkBase, needsLink ? darkLink : undefined)

  // #17: the darkened primary hover can drop a black foreground below AA
  // (bright brand colors, mostly in dark mode). Such a mode lightens instead.
  // The key is written only when some mode needs it, and then in both modes:
  // the .dark block sits on the same <html> as :root, so a lighten left only
  // in :root would leak into dark mode.
  const lightMix = primaryHoverMix(light.primary, light['primary-foreground'])
  const darkMix = primaryHoverMix(dark.primary, dark['primary-foreground'])
  if (lightMix === HOVER_MIX_WHITE || darkMix === HOVER_MIX_WHITE) {
    return {
      name: options.name ?? 'custom',
      light: withPrimaryHoverMix(light, lightMix),
      dark: withPrimaryHoverMix(dark, darkMix),
    }
  }

  return {
    name: options.name ?? 'custom',
    light,
    dark,
  }
}
