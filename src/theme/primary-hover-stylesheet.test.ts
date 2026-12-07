import { describe, it, expect } from 'vitest'
import { defaultTheme } from './presets'
import { cssVars, readStylesheet } from './__fixtures__/css-vars'

/**
 * The primary hover of the default light theme (interaction signals, D8):
 * the `@theme` declarations keep darkening every theme, and a container style
 * query on `<body>` turns the primary hover into a lighter shade only while
 * the primary is exactly the default light one and the hover is still the
 * library's own. This pins the source text of that arrangement; the browser
 * behaviour is in primary-hover.style.test.tsx.
 */

const source = readStylesheet()
/** Prettier wraps long values; compare them on one line. */
const oneLine = (value: string) =>
  value.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')')
const theme = Object.fromEntries(
  Object.entries(cssVars(source, '@theme')).map(([key, value]) => [key, oneLine(value)])
)
// Comments mention `@container` and the probe by name; parse the rules only.
const css = source.replace(/\/\*[\s\S]*?\*\//g, '')

// #17: the primary hover mixes toward the theme's --primary-hover-mix (black when unset).
const DARKEN_PRIMARY =
  'color-mix(in oklab, var(--color-primary) 88%, hsl(var(--primary-hover-mix, 0 0% 0%)))'
const DARKEN_DESTRUCTIVE = 'color-mix(in oklab, var(--color-destructive) 88%, black)'
const LIGHTEN_PRIMARY = 'color-mix(in oklab, var(--color-primary) 88%, white)'

/** The body of the first `{ … }` block that starts at `from`, braces balanced. */
function blockAt(source: string, from: number): string {
  const open = source.indexOf('{', from)
  let depth = 0
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++
    else if (source[i] === '}' && --depth === 0) return source.slice(open + 1, i)
  }
  throw new Error('unbalanced braces')
}

const containerAt = css.indexOf('@container')
const containerPrelude = css.slice(containerAt, css.indexOf('{', containerAt))
const containerBody = containerAt < 0 ? '' : blockAt(css, containerAt)

describe('primary hover in styles/index.css', () => {
  it('@theme keeps both hover declarations (primary mixes toward --primary-hover-mix)', () => {
    expect(theme['color-primary-hover']).toBe(DARKEN_PRIMARY)
    expect(theme['color-destructive-hover']).toBe(DARKEN_DESTRUCTIVE)
  })

  it('has exactly one @container rule, inside @layer base, after the .dark tokens', () => {
    expect(css.match(/@container\b/g)).toHaveLength(1)
    const layerAt = css.lastIndexOf('@layer base', containerAt)
    expect(layerAt).toBeGreaterThan(css.indexOf('\n.dark {'))
    expect(blockAt(css, layerAt)).toContain(containerPrelude)
  })

  it('the @container condition is the default light primary and the library hover', () => {
    const primary = containerPrelude.match(/style\(--primary:\s*([^)]+)\)/)?.[1]
    // Three places hold this value: :root, defaultTheme and the condition.
    expect(primary).toBe(defaultTheme.light.primary)
    expect(primary).toBe(cssVars(css, ':root').primary)
    // The second condition compares the painted primary (the registered
    // probe) with the default ink, the third the hover probe with the @theme
    // declaration, both computed on <body>. A hard-coded color here would be
    // pre-computed by Tailwind 4.2 into a value that never matches (a literal
    // hsl(24 10% 13%) becomes the hex #24201e), so both go through var().
    expect(containerPrelude).toContain('style(--arkite-primary-probe: hsl(var(--primary)))')
    expect(containerPrelude).toContain(`style(--arkite-primary-hover-probe: ${DARKEN_PRIMARY})`)
    const literals = containerPrelude
      .replace('hsl(var(--primary))', '')
      .replace('hsl(var(--primary-hover-mix, 0 0% 0%))', '')
    expect(literals).not.toMatch(/#[0-9a-f]{3,8}\b|hsla?\(|oklab\(|oklch\(|rgba?\(/i)
  })

  it('lightens only inside the @container rule, on body > *', () => {
    expect(css.split(LIGHTEN_PRIMARY)).toHaveLength(2)
    expect(containerBody).toContain(LIGHTEN_PRIMARY)
    const selector = containerBody.slice(0, containerBody.indexOf('{')).trim()
    expect(selector).toBe('body > *')
    expect(cssVars(`\n@theme {${blockAt(containerBody, 0)}\n}`, '@theme')).toEqual({
      'color-primary-hover': LIGHTEN_PRIMARY,
    })
    // Nothing touches the destructive hover outside @theme.
    expect(css.match(/--color-destructive-hover\s*:/g)).toHaveLength(1)
  })

  it('registers the probe as an inheriting <color>, set from the hover on :root', () => {
    const at = css.indexOf('@property --arkite-primary-hover-probe')
    expect(at).toBeGreaterThan(-1)
    const body = blockAt(css, at)
    expect(body).toMatch(/syntax:\s*'<color>';/)
    expect(body).toMatch(/inherits:\s*true;/)
    expect(body).toMatch(/initial-value:\s*transparent;/)
    // Declarations only (one per line); the @container condition also names it.
    const assignments = [...css.matchAll(/^\s*--arkite-primary-hover-probe:\s*([^;]+);/gm)]
    expect(assignments.map((m) => m[1])).toEqual(['var(--color-primary-hover)'])
    const rule = css.slice(css.lastIndexOf('}', assignments[0].index) + 1, assignments[0].index)
    expect(rule.replace(/\s+/g, ' ').trim()).toBe('@layer base { :root, :host {')
  })

  it('registers the primary probe as an inheriting <color>, set from the primary on <body>', () => {
    const at = css.indexOf('@property --arkite-primary-probe')
    expect(at).toBeGreaterThan(-1)
    const body = blockAt(css, at)
    expect(body).toMatch(/syntax:\s*'<color>';/)
    expect(body).toMatch(/inherits:\s*true;/)
    expect(body).toMatch(/initial-value:\s*transparent;/)
    const assignments = [...css.matchAll(/^\s*--arkite-primary-probe:\s*([^;]+);/gm)]
    expect(assignments.map((m) => m[1])).toEqual(['var(--color-primary)'])
    // On the container itself, so it reads the --color-primary <body> inherits.
    const rule = css.slice(css.lastIndexOf('}', assignments[0].index) + 1, assignments[0].index)
    expect(rule.replace(/\s+/g, ' ').trim()).toBe('body {')
    expect(css.lastIndexOf('@layer base', assignments[0].index)).toBe(
      css.lastIndexOf('@layer base', containerAt)
    )
  })

  it('never sets --primary-hover-mix itself: unset means darken (#17)', () => {
    expect(css).not.toMatch(/--primary-hover-mix\s*:/)
  })

  it('uses no relative color syntax', () => {
    expect(css).not.toMatch(/\(\s*from\s/)
  })
})
