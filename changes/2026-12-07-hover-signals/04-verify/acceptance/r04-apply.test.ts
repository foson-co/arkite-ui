// hover-signals round-04 independent verifier — AC-17 (rev 5 element version,
// <html> part), AC-38 inline literals, D20. Runs in the `unit` project (jsdom)
// from src/__verify_r01__/ (r01-run.sh). Written from the AC text: the
// expected strings are built from the theme objects, not read back from
// applyTheme().
import fc from 'fast-check'
import { afterEach, describe, expect, it } from 'vitest'
import { applyDarkTheme, applyTheme } from '../theme/apply-theme'
import { createTheme } from '../theme/create-theme'
import { defaultTheme, themePresets } from '../theme/presets'
import type { ThemePreset, ThemeTokens } from '../theme/presets'

const KEYS = ['--color-primary', '--color-primary-foreground', '--color-primary-hover-mix'] as const
const want = (t: ThemeTokens) => ({
  '--color-primary': `hsl(${t.primary})`,
  '--color-primary-foreground': `hsl(${t['primary-foreground']})`,
  '--color-primary-hover-mix': `hsl(${t['primary-hover-mix'] ?? '0 0% 0%'})`,
})
const inline = (el: HTMLElement) =>
  Object.fromEntries(KEYS.map((k) => [k, el.style.getPropertyValue(k)]))
const colorProps = (el: HTMLElement) => Array.from(el.style).filter((p) => p.startsWith('--color-'))

const b2563 = createTheme({ primary: '#2563eb' })
const b4263 = createTheme({ primary: '#4263EB' })
const presets: [string, ThemePreset][] = Object.entries(themePresets)

afterEach(() => {
  document.documentElement.removeAttribute('style')
  document.body.removeAttribute('style')
  document.body.innerHTML = ''
})

const mkEl = () => {
  const el = document.createElement('section')
  document.body.appendChild(el)
  return el
}
const call = (dark: boolean, t: ThemePreset, el?: HTMLElement) =>
  dark ? applyDarkTheme(t, el) : applyTheme(t, el)

describe('round-04 AC-17 (rev 5, element version)', () => {
  it('AC-17 named: applyDarkTheme(#2563eb, el) then applyDarkTheme(violet, el) leaves violet dark only', () => {
    applyDarkTheme(b2563)
    const el = mkEl()
    applyDarkTheme(b2563, el)
    expect(el.style.getPropertyValue('--primary-hover-mix')).toBe('0 0% 100%')
    applyDarkTheme(themePresets.violet, el)
    expect(inline(el)).toEqual(want(themePresets.violet.dark))
    expect(el.style.getPropertyValue('--primary-hover-mix')).toBe('')
    expect(colorProps(document.documentElement)).toEqual([])
  })

  it('AC-17 [property]: any sequence of themes/modes on el ends with exactly the last one', () => {
    const pool: ThemePreset[] = [
      ...presets.map(([, t]) => t),
      b2563,
      b4263,
      createTheme({ primary: '#07e' }),
      createTheme({ primary: '#10b981' }),
    ]
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.integer({ min: 0, max: pool.length - 1 }), fc.boolean()), {
          minLength: 1,
          maxLength: 6,
        }),
        (seq) => {
          document.body.innerHTML = ''
          const el = mkEl()
          for (const [i, dark] of seq) call(dark, pool[i], el)
          const [li, ldark] = seq[seq.length - 1]
          const t = ldark ? pool[li].dark : pool[li].light
          expect(inline(el)).toEqual(want(t))
          // the raw key also follows the last theme (D7)
          expect(el.style.getPropertyValue('--primary-hover-mix')).toBe(
            t['primary-hover-mix'] ?? ''
          )
        }
      ),
      { numRuns: 200 }
    )
  })

  it('AC-17 <html>: no --color-* inline, element omitted or documentElement passed', () => {
    for (const [, t] of [...presets, ['b', b2563] as [string, ThemePreset]]) {
      applyTheme(t)
      applyDarkTheme(t)
      applyTheme(t, document.documentElement)
      applyDarkTheme(t, document.documentElement)
      expect(colorProps(document.documentElement)).toEqual([])
    }
  })

  it('AC-17 adversarial: an iframe <html> (other document) also gets no --color-*', () => {
    const frame = document.createElement('iframe')
    document.body.appendChild(frame)
    const doc = frame.contentDocument!
    applyDarkTheme(b2563, doc.documentElement)
    expect(colorProps(doc.documentElement)).toEqual([])
    expect(doc.documentElement.style.getPropertyValue('--primary')).toBe(b2563.dark.primary)
    // and an element inside the iframe gets the three
    const inner = doc.createElement('div')
    doc.body.appendChild(inner)
    applyTheme(themePresets.ocean, inner)
    expect(inline(inner)).toEqual(want(themePresets.ocean.light))
  })
})

describe('round-04 AC-38: inline literals for every preset and named createTheme mode', () => {
  const themes: [string, ThemePreset][] = [
    ...presets,
    ['default', defaultTheme],
    ['#2563eb', b2563],
    ['#4263EB', b4263],
  ]
  for (const [n, t] of themes)
    for (const dark of [false, true])
      it(`${n} ${dark ? 'dark' : 'light'}`, () => {
        const el = mkEl()
        call(dark, t, el)
        expect(inline(el)).toEqual(want(dark ? t.dark : t.light))
        expect(colorProps(document.documentElement)).toEqual([])
      })
})
