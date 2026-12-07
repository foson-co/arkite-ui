import { describe, it, expect } from 'vitest'
import { defaultTheme } from './presets'
import { cssVars, readStylesheet } from './__fixtures__/css-vars'

/**
 * The primary hover (interaction signals D8, hover signals #17 / #20): the
 * `@theme` declaration darkens toward `--color-primary-hover-mix` — the
 * theme's `--primary-hover-mix`, black when unset, resolved once on `:root`
 * and inherited like `--color-primary` — and two container style queries
 * re-declare it on every element inside `<body>` from that element's own
 * `--color-primary` — darkening, or lightening where the parent paints the
 * default light ink — as long as the parent's hover is still the library's
 * own. This pins the source text of that arrangement; the browser behaviour
 * is in primary-hover.style.test.tsx.
 */

const source = readStylesheet()
// Comments mention `@container` and the probes by name; parse the rules only.
const css = source.replace(/\/\*[\s\S]*?\*\//g, '')

/** Prettier wraps long values; compare them on one line. */
const oneLine = (value: string) =>
  value.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim()
const theme = Object.fromEntries(
  Object.entries(cssVars(source, '@theme')).map(([key, value]) => [key, oneLine(value)])
)

// #17: the primary hover mixes toward the theme's --primary-hover-mix, read
// through --color-primary-hover-mix so the direction resolves on :root, where
// the fill does (verify round-01 FIX-1: read on each element, a nested .dark
// picked up the dark mode's direction for the light fill).
const DARKEN_PRIMARY =
  'color-mix(in oklab, var(--color-primary) 88%, var(--color-primary-hover-mix))'
const HOVER_MIX = 'hsl(var(--primary-hover-mix, 0 0% 0%))'
const DARKEN_DESTRUCTIVE = 'color-mix(in oklab, var(--color-destructive) 88%, black)'
const LIGHTEN_PRIMARY = 'color-mix(in oklab, var(--color-primary) 88%, white)'
/** The parent's hover is still the library's own (either direction). */
const GUARD = `style(--arkite-primary-hover-probe: ${DARKEN_PRIMARY}) or style(--arkite-primary-hover-probe: ${LIGHTEN_PRIMARY})`
const INK = 'style(--arkite-primary-probe: hsl(var(--arkite-ink)))'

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

const containers = [...css.matchAll(/@container\b/g)].map(({ index }) => ({
  at: index,
  prelude: oneLine(css.slice(index, css.indexOf('{', index))),
  body: blockAt(css, index),
}))

/** The selector and the declarations of the single rule inside a container. */
function ruleOf(body: string) {
  const selector = body.slice(0, body.indexOf('{')).trim()
  const declarations = cssVars(`\n@theme {${blockAt(body, 0)}\n}`, '@theme')
  return {
    selector,
    declarations: Object.fromEntries(
      Object.entries(declarations).map(([key, value]) => [key, oneLine(value)])
    ),
  }
}

describe('primary hover in styles/index.css', () => {
  it('@theme: the primary darkens toward --color-primary-hover-mix, the destructive toward black', () => {
    expect(theme['color-primary-hover']).toBe(DARKEN_PRIMARY)
    expect(theme['color-destructive-hover']).toBe(DARKEN_DESTRUCTIVE)
  })

  it('has exactly two @container rules, in one @layer base, after the .dark tokens', () => {
    expect(containers).toHaveLength(2)
    const layerAt = css.lastIndexOf('@layer base', containers[0].at)
    expect(layerAt).toBeGreaterThan(css.indexOf('\n.dark {'))
    expect(css.lastIndexOf('@layer base', containers[1].at)).toBe(layerAt)
    const layer = oneLine(blockAt(css, layerAt))
    for (const { prelude } of containers) expect(layer).toContain(prelude)
  })

  it('first rule: while the parent shows the library hover, every element darkens its own primary', () => {
    expect(containers[0].prelude).toBe(`@container ${GUARD}`)
    expect(ruleOf(containers[0].body)).toEqual({
      selector: 'body *',
      declarations: { 'color-primary-hover': DARKEN_PRIMARY },
    })
  })

  it('second rule: where the parent also paints the default ink, every element lightens', () => {
    expect(containers[1].prelude).toBe(`@container ${INK} and (${GUARD})`)
    expect(ruleOf(containers[1].body)).toEqual({
      selector: 'body *',
      declarations: { 'color-primary-hover': LIGHTEN_PRIMARY },
    })
  })

  it('compares no literal colors: Tailwind and lightningcss would rewrite them', () => {
    for (const { prelude } of containers) {
      const literals = prelude.split('hsl(var(--arkite-ink))').join('')
      expect(literals).not.toMatch(/#[0-9a-f]{3,8}\b|hsla?\(|oklab\(|oklch\(|rgba?\(/i)
    }
  })

  it('--arkite-ink is the default light primary (:root and defaultTheme)', () => {
    const declarations = [...css.matchAll(/--arkite-ink:\s*([^;]+);/g)].map((m) => m[1].trim())
    expect(declarations).toEqual([defaultTheme.light.primary])
    expect(cssVars(css, ':root').primary).toBe(defaultTheme.light.primary)
  })

  it('declares --color-primary-hover only in @theme and inside the @container rules', () => {
    const declarations = [...css.matchAll(/--color-primary-hover\s*:/g)].map(({ index }) => index)
    expect(declarations).toHaveLength(3)
    const themeAt = css.indexOf('\n@theme {')
    const themeEnd = css.indexOf('\n}', themeAt)
    const [inTheme, ...rest] = declarations
    expect(inTheme).toBeGreaterThan(themeAt)
    expect(inTheme).toBeLessThan(themeEnd)
    rest.forEach((index, i) => {
      expect(index).toBeGreaterThan(containers[i].at)
      expect(index).toBeLessThan(
        containers[i].at + containers[i].prelude.length + containers[i].body.length + 2
      )
    })
    // Nothing touches the destructive hover outside @theme.
    expect(css.match(/--color-destructive-hover\s*:/g)).toHaveLength(1)
  })

  it.each(['--arkite-primary-probe', '--arkite-primary-hover-probe'])(
    'registers %s as an inheriting <color>, set on body and every element in it',
    (probe) => {
      const at = css.indexOf(`@property ${probe}`)
      expect(at).toBeGreaterThan(-1)
      const body = blockAt(css, at)
      expect(body).toMatch(/syntax:\s*'<color>';/)
      expect(body).toMatch(/inherits:\s*true;/)
      expect(body).toMatch(/initial-value:\s*transparent;/)
      // Declarations only (one per line); the @container conditions also name it.
      const assignments = [...css.matchAll(new RegExp(`^\\s*${probe}:\\s*([^;]+);`, 'gm'))]
      expect(assignments.map((m) => m[1])).toEqual([
        probe === '--arkite-primary-probe' ? 'var(--color-primary)' : 'var(--color-primary-hover)',
      ])
      const open = css.lastIndexOf('{', assignments[0].index)
      const selectorStart = css.lastIndexOf('{', open - 1) + 1
      expect(oneLine(css.slice(selectorStart, open))).toBe('body, body *')
      expect(oneLine(css.slice(css.lastIndexOf('@layer', open), selectorStart))).toBe(
        '@layer base {'
      )
    }
  )

  it('@theme: the secondary hover is 10% toward the text color, declared once (#13)', () => {
    expect(theme['color-secondary-hover']).toBe(
      'color-mix(in oklab, var(--color-secondary) 90%, var(--color-foreground))'
    )
    expect(css.match(/--color-secondary-hover\s*:/g)).toHaveLength(1)
  })

  it('keeps the three brand-fixed gradient utilities as they were (#9 deprecates the variant only)', () => {
    const utility = (name: string) => oneLine(blockAt(css, css.indexOf(`@utility ${name} {`)))
    expect(utility('gradient-primary')).toBe(
      'background: linear-gradient(135deg, #635bff 0%, #7b73ff 100%);'
    )
    expect(utility('gradient-accent')).toBe(
      'background: linear-gradient(135deg, #00d4aa 0%, #00bfff 100%);'
    )
    expect(utility('gradient-mesh')).toBe(
      'background: radial-gradient(at 40% 20%, rgba(99, 91, 255, 0.2) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(0, 212, 170, 0.13) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(245, 166, 35, 0.13) 0px, transparent 50%);'
    )
  })

  it('never sets --primary-hover-mix itself: unset means darken (#17)', () => {
    // The name exactly — --color-primary-hover-mix is declared, below.
    expect(css).not.toMatch(/(?<![\w-])--primary-hover-mix\s*:/)
  })

  it('resolves the hover direction once, on :root, as --color-primary-hover-mix (FIX-1)', () => {
    const declarations = [...css.matchAll(/--color-primary-hover-mix\s*:\s*([^;]+);/g)]
    expect(declarations).toHaveLength(1)
    const [{ index, 1: value }] = declarations
    expect(oneLine(value)).toBe(HOVER_MIX)
    // In a top-level block whose selector is exactly :root — not in @theme,
    // which would turn it into utilities (bg-primary-hover-mix …).
    const open = css.lastIndexOf('{', index)
    const selectorStart = css.lastIndexOf('}', open) + 1
    expect(css.slice(selectorStart, open).trim()).toBe(':root')
    expect(blockAt(css, selectorStart)).toContain(value)
    expect(theme).not.toHaveProperty('color-primary-hover-mix')
    // Nothing else reads the raw token: everything goes through the resolved one.
    const reads = [...css.matchAll(/var\(--primary-hover-mix\b/g)].map((m) => m.index)
    expect(reads).toEqual([index + css.slice(index).indexOf('var(--primary-hover-mix')])
  })

  it('uses no relative color syntax and no if()', () => {
    expect(css).not.toMatch(/\(\s*from\s/)
    expect(css).not.toMatch(/\bif\(/)
  })
})
