import type { ThemePreset, ThemeTokens } from './presets'

/**
 * Apply a theme preset's CSS variables to a DOM element.
 * Applies light tokens to the element and dark tokens to `.dark` selector.
 *
 * @param theme - Theme preset to apply
 * @param element - Target element (defaults to document.documentElement)
 */
export function applyTheme(theme: ThemePreset, element?: HTMLElement): void {
  const target = element ?? document.documentElement
  applyTokens(target, theme.light)
}

/**
 * Apply dark mode tokens to an element.
 *
 * @param theme - Theme preset to apply
 * @param element - Target element (defaults to document.documentElement)
 */
export function applyDarkTheme(theme: ThemePreset, element?: HTMLElement): void {
  const target = element ?? document.documentElement
  applyTokens(target, theme.dark)
}

function applyTokens(element: HTMLElement, tokens: ThemeTokens): void {
  for (const [key, value] of Object.entries(tokens)) {
    element.style.setProperty(`--${key}`, value)
  }
  // The one optional token: a theme without it must not inherit the previous
  // theme's value — switching from a createTheme() theme that lightens its
  // hover to a preset would otherwise keep lightening the preset's primary.
  if (tokens['primary-hover-mix'] === undefined) {
    element.style.removeProperty('--primary-hover-mix')
  }
}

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
export function themeToCSS(theme: ThemePreset, selector = ':root'): string {
  const lightVars = Object.entries(theme.light)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n')

  const darkVars = Object.entries(theme.dark)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n')

  return `${selector} {\n${lightVars}\n}\n\n.dark {\n${darkVars}\n}`
}
