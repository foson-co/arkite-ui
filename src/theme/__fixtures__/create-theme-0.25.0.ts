/**
 * FROZEN REFERENCE — DO NOT EDIT.
 *
 * `createTheme` and `themeFileToCSS` exactly as they ship in 0.25.0 (generated
 * from the sources at the contrast-focus build, which also carries the
 * hover-signals change #17; regenerated before release by contrast-focus
 * rev 4, which writes `link` in both modes or neither — verify round-01
 * FIX-1), together with everything they read from other
 * modules: the base tokens (`violetTheme` at 0.25.0, inlined below), the
 * contrast helpers (`src/theme/contrast.ts`) and `themeToCSS`
 * (`src/theme/apply-theme.ts`).
 *
 * It replaces create-theme-0.23.1.ts as the promise a brand theme is held to:
 * same input, same output as 0.25.0 — including the generated
 * `arkite-theme.css` consumers commit. Inlining the dependencies is the point:
 * a reference that imported the live modules would drift together with the
 * code it is supposed to pin. create-theme-0.23.1.ts stays, for the "only
 * ring, input, link and primary-hover-mix differ from 0.24" comparison.
 *
 * Differences from the sources: the import lines, the `export` keywords
 * dropped from the inlined helpers, the `Snapshot` suffix on the two exported
 * functions, and the base tokens as a literal. Function bodies are verbatim.
 * Used by tests only, never exported from the package.
 */
import type { ThemePreset, ThemeTokens } from '../presets'

export interface CreateThemeOptions {
  name?: string
  primary: string
  accent?: string
  radius?: string
}

const violetTheme: ThemePreset = {
  name: 'violet',
  light: {
    primary: '250 100% 65%',
    'primary-foreground': '0 0% 100%',
    secondary: '220 14% 96%',
    'secondary-foreground': '220 9% 35%',
    accent: '168 80% 45%',
    'accent-foreground': '0 0% 0%',
    success: '145 65% 42%',
    'success-foreground': '0 0% 0%',
    warning: '38 92% 50%',
    'warning-foreground': '0 0% 0%',
    destructive: '0 72% 51%',
    'destructive-foreground': '0 0% 100%',
    info: '217 91% 53%',
    'info-foreground': '0 0% 100%',
    'success-soft': '138 76% 97%',
    'success-soft-foreground': '143 64% 24%',
    'success-border': '141 79% 85%',
    'warning-soft': '55 92% 95%',
    'warning-soft-foreground': '32 81% 29%',
    'warning-border': '53 98% 77%',
    'destructive-soft': '0 86% 97%',
    'destructive-soft-foreground': '0 70% 35%',
    'destructive-border': '0 96% 89%',
    'info-soft': '214 100% 97%',
    'info-soft-foreground': '226 71% 40%',
    'info-border': '213 97% 87%',
    background: '0 0% 100%',
    foreground: '220 15% 20%',
    muted: '220 14% 96%',
    'muted-foreground': '220 9% 40%',
    card: '0 0% 100%',
    'card-foreground': '220 15% 20%',
    border: '220 13% 91%',
    input: '220 13% 57%',
    ring: '250 100% 65%',
    link: '250 100% 65%',
    radius: '0.5rem',
  },
  dark: {
    primary: '250 100% 67%',
    'primary-foreground': '0 0% 100%',
    secondary: '220 15% 18%',
    'secondary-foreground': '0 0% 95%',
    accent: '168 80% 50%',
    'accent-foreground': '0 0% 0%',
    success: '145 65% 50%',
    'success-foreground': '0 0% 0%',
    warning: '38 92% 55%',
    'warning-foreground': '0 0% 0%',
    destructive: '0 72% 53%',
    'destructive-foreground': '0 0% 100%',
    info: '217 91% 60%',
    'info-foreground': '0 0% 0%',
    'success-soft': '145 80% 10%',
    'success-soft-foreground': '141 79% 85%',
    'success-border': '144 61% 20%',
    'warning-soft': '26 83% 14%',
    'warning-soft-foreground': '53 98% 77%',
    'warning-border': '28 73% 26%',
    'destructive-soft': '0 75% 15%',
    'destructive-soft-foreground': '0 96% 89%',
    'destructive-border': '0 63% 31%',
    'info-soft': '226 57% 21%',
    'info-soft-foreground': '213 97% 87%',
    'info-border': '224 64% 33%',
    background: '220 20% 10%',
    foreground: '0 0% 95%',
    muted: '220 15% 18%',
    'muted-foreground': '220 9% 60%',
    card: '220 18% 13%',
    'card-foreground': '0 0% 95%',
    border: '220 15% 22%',
    input: '220 15% 48%',
    ring: '250 100% 67%',
    link: '250 100% 76%',
    radius: '0.5rem',
  },
}

// --- src/theme/contrast.ts @ 0.25.0 (the parts createTheme needs) ---

function channelToLinear(v: number): number {
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}

function luminanceFromRgb([r, g, b]: [number, number, number]): number {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b)
}

/** sRGB (0..1) of an `"H S% L%"` HSL triplet. */
function hslToRgb(hsl: string): [number, number, number] {
  const [h, s, l] = hsl
    .trim()
    .split(/\s+/)
    .map((v, i) => parseFloat(v) / (i ? 100 : 1))
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let rgb: [number, number, number]
  if (h < 60) rgb = [c, x, 0]
  else if (h < 120) rgb = [x, c, 0]
  else if (h < 180) rgb = [0, c, x]
  else if (h < 240) rgb = [0, x, c]
  else if (h < 300) rgb = [x, 0, c]
  else rgb = [c, 0, x]
  return [rgb[0] + m, rgb[1] + m, rgb[2] + m]
}

/** Luminance of an `"H S% L%"` HSL triplet (the theme-preset format). */
function hslLuminance(hsl: string): number {
  return luminanceFromRgb(hslToRgb(hsl))
}

/**
 * Share of the base color kept by the solid-fill hover tokens — must match
 * `--color-primary-hover` / `--color-destructive-hover` in styles/index.css:
 * `color-mix(in oklab, <color> 88%, black)`. Black is the oklab origin, so the
 * mix simply scales L, a and b by this factor.
 *
 * The primary hover mixes the same share with white instead where the theme
 * says so (`primary-hover-mix: 0 0% 100%`, see `primaryHoverMix()`) and for
 * the default light primary (the `@container` block in styles/index.css).
 */
const HOVER_MIX = 0.88

/** `--primary-hover-mix` values `createTheme()` writes: darken (black) or lighten (white). */
const HOVER_MIX_BLACK = '0 0% 0%'

const HOVER_MIX_WHITE = '0 0% 100%'

/**
 * The `primary-hover-mix` a generated theme mode needs (#17): darken unless
 * `foreground` (an `"H S% L%"` triplet) would drop below WCAG AA on the
 * darkened hover — then lighten. Darkening first keeps the hover visible for
 * light brand colors whose black text already clears AA on the darker shade.
 */
function primaryHoverMix(
  primary: string,
  foreground: string
): typeof HOVER_MIX_BLACK | typeof HOVER_MIX_WHITE {
  const darkened = mixLuminance(primary, HOVER_MIX, 'black')
  return contrastRatio(hslLuminance(foreground), darkened) < WCAG_AA
    ? HOVER_MIX_WHITE
    : HOVER_MIX_BLACK
}

/**
 * Luminance of `color-mix(in oklab, <hsl> <keep>, <toward>)`. In oklab black is
 * L 0 and white is L 1, both with a = b = 0, so the mix scales a and b by
 * `keep` and moves L by the same share toward 0 or 1.
 */
function mixLuminance(hsl: string, keep: number, toward: 'black' | 'white'): number {
  const lin = hslToRgb(hsl).map(channelToLinear)
  const lms = [
    0.4122214708 * lin[0] + 0.5363325363 * lin[1] + 0.0514459929 * lin[2],
    0.2119034982 * lin[0] + 0.6806995451 * lin[1] + 0.1073969566 * lin[2],
    0.0883024619 * lin[0] + 0.2817188376 * lin[1] + 0.6299787005 * lin[2],
  ].map(Math.cbrt)
  const L =
    (0.2104542553 * lms[0] + 0.793617785 * lms[1] - 0.0040720468 * lms[2]) * keep +
    (toward === 'white' ? 1 - keep : 0)
  const A = (1.9779984951 * lms[0] - 2.428592205 * lms[1] + 0.4505937099 * lms[2]) * keep
  const B = (0.0259040371 * lms[0] + 0.7827717662 * lms[1] - 0.808675766 * lms[2]) * keep
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
  const b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  // Back in linear-light sRGB: clamp to gamut and take relative luminance directly.
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  return 0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(b)
}

/** WCAG contrast ratio (1..21) between two luminances. */
function contrastRatio(lum1: number, lum2: number): number {
  const [lighter, darker] = lum1 > lum2 ? [lum1, lum2] : [lum2, lum1]
  return (lighter + 0.05) / (darker + 0.05)
}

/** WCAG AA threshold for normal-size text. */
const WCAG_AA = 4.5

/** WCAG 2.x SC 1.4.11 threshold for non-text contrast (focus frames, control borders). */
const WCAG_NON_TEXT = 3

/**
 * `hsl` itself when it contrasts at least `min` with every one of `surfaces`
 * (all `"H S% L%"` triplets); otherwise the first color, keeping hue and
 * saturation, whose lightness — moved one whole percent at a time in
 * `direction` — does. Used by createTheme() to derive `ring` and `link` from
 * the brand color (contrast-focus Design 3.2).
 *
 * The input comes back untouched (not re-formatted) when it already passes,
 * so a theme that needs no adjustment keeps `ring` identical to `primary`.
 * The loop ends: at 0% (or 100%) lightness the color is black (or white),
 * which clears 3:1 and 4.5:1 against the light (or dark) surfaces of every
 * theme this is used with; past that it returns the end of the range.
 */
function ensureContrast(
  hsl: string,
  surfaces: readonly string[],
  min: number,
  direction: 'darker' | 'lighter'
): string {
  const surfaceLums = surfaces.map(hslLuminance)
  const passes = (candidate: string) => {
    const lum = hslLuminance(candidate)
    return surfaceLums.every((surface) => contrastRatio(lum, surface) >= min)
  }
  if (passes(hsl)) return hsl
  const [h, s, l] = hsl.trim().split(/\s+/)
  const step = direction === 'darker' ? -1 : 1
  let lightness = Math.round(parseFloat(l))
  let candidate = hsl
  while (lightness + step >= 0 && lightness + step <= 100) {
    lightness += step
    candidate = `${parseFloat(h)} ${parseFloat(s)}% ${lightness}%`
    if (passes(candidate)) return candidate
  }
  return candidate
}

/**
 * Pick black or white foreground for an `"H S% L%"` background, whichever
 * contrasts more. Because contrast(white, bg) × contrast(black, bg) ≡ 21,
 * the winning side is always ≥ √21 ≈ 4.58 — WCAG AA holds for any color.
 */
function pickForeground(hsl: string): string {
  const bg = hslLuminance(hsl)
  return contrastRatio(0, bg) >= contrastRatio(1, bg) ? '0 0% 0%' : '0 0% 100%'
}

// --- src/theme/create-theme.ts @ 0.25.0 ---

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
export function createThemeSnapshot(options: CreateThemeOptions): ThemePreset {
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

// --- src/theme/apply-theme.ts @ 0.25.0 (themeToCSS) ---

/**
 * Generate a CSS string from a theme preset.
 * Useful for SSR or injecting into a <style> tag.
 *
 * @example
 * ```ts
 * const css = themeToCSS(myTheme)
 * // Returns:
 * // :root { --primary: <H S% L%>; ... }
 * // .dark { --primary: <H S% L%>; ... }
 * ```
 */
function themeToCSS(theme: ThemePreset, selector = ':root'): string {
  const lightVars = Object.entries(theme.light)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n')

  const darkVars = Object.entries(theme.dark)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n')

  return `${selector} {\n${lightVars}\n}\n\n.dark {\n${darkVars}\n}`
}

// --- src/theme/theme-file.ts @ 0.25.0 (themeFileToCSS) ---

/**
 * Render a theme file as CSS variables, with a header marking it generated.
 *
 * Server-safe: this module touches no DOM, so a build script or a Server
 * Component can emit theme CSS without pulling in the component library.
 */
export function themeFileToCSSSnapshot(
  file: CreateThemeOptions,
  options: { source?: string; selector?: string } = {}
): string {
  const { source = 'arkite.theme.json', selector = ':root' } = options
  const css = themeToCSS(createThemeSnapshot(file), selector)
  return `/* Generated from ${source} by \`arkite-ui theme apply\` — do not edit.\n   Change the source file and re-run instead. */\n\n${css}\n`
}
