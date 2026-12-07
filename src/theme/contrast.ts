/**
 * WCAG 2.1 relative-luminance contrast math.
 *
 * Used by createTheme() to pick guaranteed-AA foregrounds, and by the
 * token/preset contrast regression tests. Same formula as the Storybook
 * "Foundation / Design Tokens" audit page.
 */

import { defaultTheme } from './presets'

function channelToLinear(v: number): number {
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}

function luminanceFromRgb([r, g, b]: [number, number, number]): number {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b)
}

/** Luminance of a `#rrggbb` hex color. */
export function hexLuminance(hex: string): number {
  const h = hex.replace('#', '')
  return luminanceFromRgb([
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ])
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
export function hslLuminance(hsl: string): number {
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
export const HOVER_MIX = 0.88

/**
 * Whether the primary hover of an `"H S% L%"` primary lightens rather than
 * darkens on its own (whatever the theme's `primary-hover-mix`): true for the
 * default light ink. The stylesheet's queries compare the *painted* color with
 * `hsl(var(--arkite-ink))`, so any spelling of the same color counts —
 * `24deg 10% 13%`, `24 10% 13.0%` — and nothing else does (in the browser the
 * direction comes from the parent's painted primary; for a theme applied to
 * the page, parent and element paint the same one).
 */
export function primaryHoverLightens(primary: string): boolean {
  const painted = hslToRgb(primary)
  const ink = hslToRgb(defaultTheme.light.primary)
  return painted.every((channel, i) => Math.abs(channel - ink[i]) < 1e-9)
}

/** `--primary-hover-mix` values `createTheme()` writes: darken (black) or lighten (white). */
export const HOVER_MIX_BLACK = '0 0% 0%'
export const HOVER_MIX_WHITE = '0 0% 100%'

/**
 * Luminance of the hover shade of an `"H S% L%"` color, computed exactly like the
 * browser resolves the hover tokens: `color-mix(in oklab, color 88%,
 * var(--color-primary-hover-mix))`, where `--color-primary-hover-mix` is
 * `hsl(var(--primary-hover-mix, 0 0% 0%))` resolved on `:root` (#27: hover must
 * not fade), except that the default light primary mixes with white
 * (`primaryHoverLightens()`).
 *
 * `mix` is the theme mode's `primary-hover-mix` (#17); leave it out for a theme
 * without the key, which darkens. Only the two values the library generates
 * are supported. No preset's destructive equals the ink primary and
 * `--color-destructive-hover` ignores the mix, so `hoverLuminance(destructive)`
 * serves that token too.
 */
export function hoverLuminance(hsl: string, mix?: string, keep: number = HOVER_MIX): number {
  if (mix !== undefined && mix !== HOVER_MIX_BLACK && mix !== HOVER_MIX_WHITE) {
    throw new Error(`hoverLuminance: unsupported primary-hover-mix ${JSON.stringify(mix)}`)
  }
  const lightens = primaryHoverLightens(hsl) || mix === HOVER_MIX_WHITE
  return mixLuminance(hsl, keep, lightens ? 'white' : 'black')
}

/**
 * The `primary-hover-mix` a generated theme mode needs (#17): darken unless
 * `foreground` (an `"H S% L%"` triplet) would drop below WCAG AA on the
 * darkened hover — then lighten. Darkening first keeps the hover visible for
 * light brand colors whose black text already clears AA on the darker shade.
 */
export function primaryHoverMix(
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
export function mixLuminance(hsl: string, keep: number, toward: 'black' | 'white'): number {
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
export function contrastRatio(lum1: number, lum2: number): number {
  const [lighter, darker] = lum1 > lum2 ? [lum1, lum2] : [lum2, lum1]
  return (lighter + 0.05) / (darker + 0.05)
}

/** WCAG AA threshold for normal-size text. */
export const WCAG_AA = 4.5

/** WCAG 2.x SC 1.4.11 threshold for non-text contrast (focus frames, control borders). */
export const WCAG_NON_TEXT = 3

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
export function ensureContrast(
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
export function pickForeground(hsl: string): string {
  const bg = hslLuminance(hsl)
  return contrastRatio(0, bg) >= contrastRatio(1, bg) ? '0 0% 0%' : '0 0% 100%'
}
