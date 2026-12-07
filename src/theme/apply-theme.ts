import type { ThemePreset, ThemeTokens } from './presets'

/**
 * Apply a theme preset's CSS variables to a DOM element.
 * Applies light tokens to the element and dark tokens to `.dark` selector.
 *
 * On an element inside `<body>` (a tenant section, an embedded widget, an
 * app's `#root`) it also writes that subtree's primary fill, foreground and
 * hover direction — `--color-primary`, `--color-primary-foreground` and
 * `--color-primary-hover-mix` — as literal colors in the element's inline
 * style, so the subtree's primary buttons take the theme without any CSS of
 * their own. Applying another theme to the same element replaces all three.
 * Only these three change: the other tokens (`ring`, `input`, `link`,
 * background, borders, secondary …) keep the page's values, and portals mounted on
 * `<body>` (Modal, Popover, Toast) are outside the subtree.
 *
 * On `<html>` and on `<body>` it writes the theme tokens only, as in 0.24.0:
 * the stylesheet resolves the page's colors on `:root`. Put a subtree theme on
 * an element inside `<body>`.
 *
 * @param theme - Theme preset to apply
 * @param element - Target element (defaults to document.documentElement)
 */
export function applyTheme(theme: ThemePreset, element?: HTMLElement): void {
  const target = element ?? document.documentElement
  applyTokens(target, theme.light)
}

/**
 * Apply dark mode tokens to an element. On an element inside `<body>` it also
 * writes the subtree's primary colors, as `applyTheme()` does; on `<html>`
 * and `<body>` it writes the tokens only.
 *
 * @param theme - Theme preset to apply
 * @param element - Target element (defaults to document.documentElement)
 */
export function applyDarkTheme(theme: ThemePreset, element?: HTMLElement): void {
  const target = element ?? document.documentElement
  applyTokens(target, theme.dark)
}

/** The `ThemeTokens` keys a theme may leave out. */
const OPTIONAL_TOKENS = ['primary-hover-mix', 'link'] as const

function applyTokens(element: HTMLElement, tokens: ThemeTokens): void {
  for (const [key, value] of Object.entries(tokens)) {
    element.style.setProperty(`--${key}`, value)
  }
  // Optional tokens: a theme without one must not inherit the previous theme's
  // value — switching from a createTheme() theme that lightens its hover to a
  // preset would otherwise keep lightening the preset's primary, and switching
  // from violet dark to ocean dark would keep violet's link color.
  for (const key of OPTIONAL_TOKENS) {
    if (tokens[key] === undefined) element.style.removeProperty(`--${key}`)
  }
  const { documentElement, body } = element.ownerDocument
  if (element !== documentElement && element !== body) {
    applySubtreePrimary(element, tokens)
  }
}

/**
 * The stylesheet resolves `--color-primary*` on `:root` and every element
 * inherits the finished colors, so the raw tokens written on a subtree do not
 * reach its buttons by themselves. Written as literals — not
 * `hsl(var(--primary))` — they do not depend on which raw tokens reach the
 * element either: a theme file's `.dark { --primary-hover-mix: … }` matching
 * a dark tenant section, or the page's direction inherited when the theme has
 * no `primary-hover-mix`, cannot change the subtree's hover (hover signals,
 * verify round-03 FIX-4). The default ink still lightens: the stylesheet's
 * @container rule compares the painted fill, not this direction.
 *
 * Never on `<body>`: the per-element hover rules match `body *`, so `<body>`
 * itself keeps the page's hover, and a literal fill there would hover in the
 * page's color instead (black text 1.21:1 for createTheme('#2563eb') dark;
 * hover signals, verify round-04 FIX-5). `ownerDocument` keeps an iframe's
 * `<html>` and `<body>` out too.
 */
function applySubtreePrimary(element: HTMLElement, tokens: ThemeTokens): void {
  const { style } = element
  style.setProperty('--color-primary', `hsl(${tokens.primary})`)
  style.setProperty('--color-primary-foreground', `hsl(${tokens['primary-foreground']})`)
  style.setProperty('--color-primary-hover-mix', `hsl(${tokens['primary-hover-mix'] ?? '0 0% 0%'})`)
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
