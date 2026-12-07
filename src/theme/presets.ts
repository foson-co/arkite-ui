/**
 * Built-in theme presets for Arkite UI.
 *
 * Each preset defines CSS variable values (HSL format without the hsl() wrapper).
 * Apply by calling `applyTheme(preset)` or import the CSS directly.
 */

export interface ThemeTokens {
  primary: string
  'primary-foreground': string
  /**
   * Optional: the color the primary hover mixes 12% of into the primary, as an
   * `"H S% L%"` triplet (`--primary-hover-mix`). Unset means black — the hover
   * darkens. `createTheme()` sets `0 0% 100%` (lighten) for a mode where
   * `primary-foreground` would drop below 4.5:1 on the darkened hover, and then
   * writes the key in both modes. Presets leave it out.
   *
   * As a raw token it only takes effect on `:root` / `html`: the stylesheet
   * resolves it there as `--color-primary-hover-mix`, which every element
   * inherits. `applyTheme(theme, el)` on an element inside `<body>` writes
   * that element's `--color-primary-hover-mix` (with `--color-primary` and
   * `--color-primary-foreground`) from it — black when unset — so a whole
   * theme on a subtree needs no CSS of its own (see DESIGN.md, Hover).
   */
  'primary-hover-mix'?: string
  secondary: string
  'secondary-foreground': string
  accent: string
  'accent-foreground': string
  success: string
  'success-foreground': string
  warning: string
  'warning-foreground': string
  destructive: string
  'destructive-foreground': string
  info: string
  'info-foreground': string
  'success-soft': string
  'success-soft-foreground': string
  'success-border': string
  'warning-soft': string
  'warning-soft-foreground': string
  'warning-border': string
  'destructive-soft': string
  'destructive-soft-foreground': string
  'destructive-border': string
  'info-soft': string
  'info-soft-foreground': string
  'info-border': string
  background: string
  foreground: string
  muted: string
  'muted-foreground': string
  card: string
  'card-foreground': string
  border: string
  input: string
  ring: string
  /**
   * Optional: the primary as a text color (`--link`; `text-link`) — links,
   * today's date, the current Sidebar / Navbar item. Unset means `primary`.
   * Differs from `primary` only where `primary` is under 4.5:1 as text on
   * `background`, `card` or `muted`: violet dark, ocean light, forest light,
   * and `createTheme()` modes that need it. Set in both modes or in neither —
   * the mode that does not need it repeats its `primary`: `themeToCSS()`
   * writes `:root` and `.dark` onto the same element, so a `--link` only
   * `:root` declares would also paint dark mode. `applyTheme()` removes a
   * previous theme's `--link` when the new one has none.
   */
  link?: string
  radius: string
}

export interface ThemePreset {
  name: string
  light: ThemeTokens
  dark: ThemeTokens
}

// --- Default ("soot": warm ink, ochre focus ring, 2px corners) ---
// Near-neutral chrome; color is spent on state and data. The one place the
// ring differs from the primary: ink would not read as a focus indicator.
// Mirrors :root / .dark in styles/index.css — default-sync.test.ts fails if
// the two drift. Status colors are shared with every other preset.
export const defaultTheme: ThemePreset = {
  name: 'default',
  light: {
    primary: '24 10% 13%',
    'primary-foreground': '40 20% 97%',
    secondary: '40 12% 93%',
    'secondary-foreground': '24 10% 22%',
    accent: '40 12% 93%',
    'accent-foreground': '24 10% 12%',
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
    foreground: '24 10% 12%',
    muted: '40 12% 95%',
    'muted-foreground': '28 6% 38%',
    card: '0 0% 100%',
    'card-foreground': '24 10% 12%',
    border: '35 10% 87%',
    input: '35 10% 53%',
    ring: '30 70% 40%',
    radius: '0.125rem',
  },
  dark: {
    primary: '40 15% 94%',
    'primary-foreground': '24 10% 10%',
    secondary: '24 7% 17%',
    'secondary-foreground': '0 0% 95%',
    accent: '24 7% 17%',
    'accent-foreground': '40 15% 94%',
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
    background: '24 8% 8%',
    foreground: '0 0% 95%',
    muted: '24 7% 15%',
    'muted-foreground': '30 6% 62%',
    card: '24 7% 11%',
    'card-foreground': '0 0% 95%',
    border: '24 7% 20%',
    input: '24 7% 44%',
    ring: '32 75% 55%',
    radius: '0.125rem',
  },
}

// --- Violet (Stripe-inspired purple) ---
// The default theme before soot, kept value for value so a consumer can stay
// on it. It is also the base createTheme() builds brand themes on — see
// create-theme.ts — so these values are frozen: presets.test.ts compares them
// with the v0.23.1 fixture.
export const violetTheme: ThemePreset = {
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

// --- Neutral (Zinc/Slate monochrome) ---
export const neutralTheme: ThemePreset = {
  name: 'neutral',
  light: {
    primary: '220 9% 20%',
    'primary-foreground': '0 0% 100%',
    secondary: '220 14% 96%',
    'secondary-foreground': '220 9% 35%',
    accent: '220 9% 48%',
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
    foreground: '220 15% 15%',
    muted: '220 14% 96%',
    'muted-foreground': '220 9% 40%',
    card: '0 0% 100%',
    'card-foreground': '220 15% 15%',
    border: '220 13% 91%',
    input: '220 13% 57%',
    ring: '220 9% 20%',
    radius: '0.375rem',
  },
  dark: {
    primary: '0 0% 98%',
    'primary-foreground': '220 15% 10%',
    secondary: '220 15% 18%',
    'secondary-foreground': '0 0% 95%',
    accent: '220 9% 60%',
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
    background: '220 15% 8%',
    foreground: '0 0% 95%',
    muted: '220 15% 14%',
    'muted-foreground': '220 9% 55%',
    card: '220 15% 11%',
    'card-foreground': '0 0% 95%',
    border: '220 15% 20%',
    input: '220 15% 45%',
    ring: '0 0% 98%',
    radius: '0.375rem',
  },
}

// --- Ocean (Blue tones) ---
export const oceanTheme: ThemePreset = {
  name: 'ocean',
  light: {
    primary: '210 100% 45%',
    'primary-foreground': '0 0% 100%',
    secondary: '210 20% 96%',
    'secondary-foreground': '210 12% 35%',
    accent: '190 90% 45%',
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
    background: '210 20% 99%',
    foreground: '210 20% 15%',
    muted: '210 20% 96%',
    'muted-foreground': '210 12% 40%',
    card: '0 0% 100%',
    'card-foreground': '210 20% 15%',
    border: '210 18% 90%',
    input: '210 18% 56%',
    ring: '210 100% 45%',
    link: '210 100% 43%',
    radius: '0.5rem',
  },
  dark: {
    primary: '210 100% 60%',
    'primary-foreground': '0 0% 0%',
    secondary: '210 20% 18%',
    'secondary-foreground': '0 0% 95%',
    accent: '190 90% 55%',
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
    background: '210 25% 8%',
    foreground: '0 0% 95%',
    muted: '210 20% 14%',
    'muted-foreground': '210 12% 55%',
    card: '210 22% 11%',
    'card-foreground': '0 0% 95%',
    border: '210 18% 20%',
    input: '210 18% 44%',
    ring: '210 100% 60%',
    link: '210 100% 60%',
    radius: '0.5rem',
  },
}

// --- Forest (Green tones) ---
export const forestTheme: ThemePreset = {
  name: 'forest',
  light: {
    primary: '152 60% 33%',
    'primary-foreground': '0 0% 100%',
    secondary: '150 15% 96%',
    'secondary-foreground': '150 12% 35%',
    accent: '30 80% 55%',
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
    background: '150 10% 99%',
    foreground: '150 15% 15%',
    muted: '150 12% 95%',
    'muted-foreground': '150 8% 40%',
    card: '0 0% 100%',
    'card-foreground': '150 15% 15%',
    border: '150 12% 90%',
    input: '150 12% 52%',
    ring: '152 60% 33%',
    link: '152 60% 31%',
    radius: '0.5rem',
  },
  dark: {
    primary: '152 60% 48%',
    'primary-foreground': '0 0% 0%',
    secondary: '150 15% 18%',
    'secondary-foreground': '0 0% 95%',
    accent: '30 80% 60%',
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
    background: '150 20% 8%',
    foreground: '0 0% 95%',
    muted: '150 15% 15%',
    'muted-foreground': '150 8% 55%',
    card: '150 18% 11%',
    'card-foreground': '0 0% 95%',
    border: '150 15% 20%',
    input: '150 15% 42%',
    ring: '152 60% 48%',
    link: '152 60% 48%',
    radius: '0.5rem',
  },
}

/** All built-in theme presets */
export const themePresets = {
  default: defaultTheme,
  violet: violetTheme,
  neutral: neutralTheme,
  ocean: oceanTheme,
  forest: forestTheme,
} as const

export type ThemePresetName = keyof typeof themePresets
