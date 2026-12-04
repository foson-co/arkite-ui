/**
 * FROZEN REFERENCE — DO NOT EDIT.
 *
 * `createTheme` and `themeFileToCSS` exactly as shipped in v0.23.1 (git tag
 * `v0.23.1`), together with everything they read from other modules at that
 * tag: the base tokens (`defaultTheme`, taken here from `baseline-0.23.1.json`),
 * `pickForeground` (`src/theme/contrast.ts`) and `themeToCSS`
 * (`src/theme/apply-theme.ts`).
 *
 * It exists so tests can hold today's code to the promise that a brand theme
 * does not change when the library's default theme does: same input, same
 * output as 0.23.1 — including the generated `arkite-theme.css` that
 * consumers commit. Inlining the dependencies is the point: a reference that
 * imported the live `presets.ts` or `contrast.ts` would drift together with
 * the code it is supposed to pin.
 *
 * Three things differ from the tagged sources: the import lines, the `export`
 * keywords dropped from the inlined helpers, and the `Baseline` suffix on the
 * two exported functions (so a test can import them next to the live ones).
 * Function bodies are otherwise verbatim. Used by tests only, never exported
 * from the package.
 */
import type { ThemeTokens, ThemePreset } from '../presets'
import baseline from './baseline-0.23.1.json'

const defaultTheme: ThemePreset = baseline.presets.default

// --- src/theme/contrast.ts @ v0.23.1 (the parts pickForeground needs) ---

function channelToLinear(v: number): number {
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}

function luminanceFromRgb([r, g, b]: [number, number, number]): number {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b)
}

/** sRGB (0..1) of an `"H S% L%"` HSL triplet. */
function hslToRgb(hsl: string): [number, number, number] {
  const [h, s, l] = hsl.split(' ').map((v, i) => parseFloat(v) / (i ? 100 : 1))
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

/** WCAG contrast ratio (1..21) between two luminances. */
function contrastRatio(lum1: number, lum2: number): number {
  const [lighter, darker] = lum1 > lum2 ? [lum1, lum2] : [lum2, lum1]
  return (lighter + 0.05) / (darker + 0.05)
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

// --- src/theme/create-theme.ts @ v0.23.1 ---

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
export function createThemeBaseline(options: CreateThemeOptions): ThemePreset {
  const primaryHsl = hexToHsl(options.primary)
  const accentHsl = options.accent ? hexToHsl(options.accent) : adjustLightness(primaryHsl, 10)
  const radius = options.radius ?? '0.5rem'
  const darkPrimaryHsl = adjustLightness(primaryHsl, 8)
  const darkAccentHsl = adjustLightness(accentHsl, 8)

  const light: ThemeTokens = {
    ...defaultTheme.light,
    primary: primaryHsl,
    'primary-foreground': pickForeground(primaryHsl),
    accent: accentHsl,
    'accent-foreground': pickForeground(accentHsl),
    ring: primaryHsl,
    radius,
  }

  const dark: ThemeTokens = {
    ...defaultTheme.dark,
    primary: darkPrimaryHsl,
    'primary-foreground': pickForeground(darkPrimaryHsl),
    accent: darkAccentHsl,
    'accent-foreground': pickForeground(darkAccentHsl),
    ring: darkPrimaryHsl,
    radius,
  }

  return {
    name: options.name ?? 'custom',
    light,
    dark,
  }
}

// --- src/theme/apply-theme.ts @ v0.23.1 (themeToCSS) ---

function themeToCSS(theme: ThemePreset, selector = ':root'): string {
  const lightVars = Object.entries(theme.light)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n')

  const darkVars = Object.entries(theme.dark)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n')

  return `${selector} {\n${lightVars}\n}\n\n.dark {\n${darkVars}\n}`
}

// --- src/theme/theme-file.ts @ v0.23.1 (themeFileToCSS) ---

export function themeFileToCSSBaseline(
  file: CreateThemeOptions,
  options: { source?: string; selector?: string } = {}
): string {
  const { source = 'arkite.theme.json', selector = ':root' } = options
  const css = themeToCSS(createThemeBaseline(file), selector)
  return `/* Generated from ${source} by \`arkite-ui theme apply\` — do not edit.\n   Change the source file and re-run instead. */\n\n${css}\n`
}
