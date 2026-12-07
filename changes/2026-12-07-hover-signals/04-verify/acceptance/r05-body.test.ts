// hover-signals round-05 independent verifier — rev 6 (verify round-04 FIX-5):
// AC-17 (<body> like <html>, iframe judged by ownerDocument) and the jsdom part
// of AC-41 (no --color-* on <body>, theme tokens written), plus the verifier's
// adversarial <body> edge cases. Runs in the `unit` project (jsdom) from
// src/__verify_r01__/ (r01-run.sh). Written from the AC text: expected strings
// come from the theme objects, not from applyTheme().
import fc from 'fast-check'
import { afterEach, describe, expect, it } from 'vitest'
import { applyDarkTheme, applyTheme } from '../theme/apply-theme'
import { createTheme } from '../theme/create-theme'
import { themePresets } from '../theme/presets'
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
const tokensOf = (el: HTMLElement, t: ThemeTokens) =>
  Object.fromEntries(Object.keys(t).map((k) => [k, el.style.getPropertyValue(`--${k}`)]))

const b2563 = createTheme({ primary: '#2563eb' })
const b4263 = createTheme({ primary: '#4263EB' })
// AC-41's T: five presets, createTheme #2563eb / #4263EB
const THEMES: [string, ThemePreset][] = [
  ...Object.entries(themePresets),
  ['createTheme #2563eb', b2563],
  ['createTheme #4263EB', b4263],
]
const call = (dark: boolean, t: ThemePreset, el?: HTMLElement) =>
  dark ? applyDarkTheme(t, el) : applyTheme(t, el)

const originalBody = document.body
afterEach(() => {
  if (document.body !== originalBody)
    document.documentElement.replaceChild(originalBody, document.body)
  document.documentElement.removeAttribute('style')
  document.documentElement.className = ''
  document.body.removeAttribute('style')
  document.body.innerHTML = ''
})

describe('round-05 AC-41 / AC-17 (rev 6): <body> gets no --color-*, the theme tokens are written', () => {
  for (const [n, t] of THEMES)
    for (const dark of [false, true])
      it(`AC-41 ${dark ? 'applyDarkTheme' : 'applyTheme'}(${n}, document.body)`, () => {
        call(dark, t, document.body)
        const tk = dark ? t.dark : t.light
        expect(colorProps(document.body)).toEqual([])
        expect(tokensOf(document.body, tk)).toEqual(tk)
        expect(colorProps(document.documentElement)).toEqual([])
      })

  it('AC-17 [property]: any sequence on <body> never leaves a --color-*; the raw key follows the last theme (D7)', () => {
    const pool = THEMES.map(([, t]) => t)
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.integer({ min: 0, max: pool.length - 1 }), fc.boolean()), {
          minLength: 1,
          maxLength: 6,
        }),
        (seq) => {
          document.body.removeAttribute('style')
          for (const [i, dark] of seq) call(dark, pool[i], document.body)
          const [li, ldark] = seq[seq.length - 1]
          const t = ldark ? pool[li].dark : pool[li].light
          expect(colorProps(document.body)).toEqual([])
          expect(document.body.style.getPropertyValue('--primary')).toBe(t.primary)
          expect(document.body.style.getPropertyValue('--primary-hover-mix')).toBe(
            t['primary-hover-mix'] ?? ''
          )
        }
      ),
      { numRuns: 200 }
    )
  })

  it('AC-17 iframe: its <html> and <body> get no --color-*, an element inside it gets the three', () => {
    const frame = document.createElement('iframe')
    document.body.appendChild(frame)
    const doc = frame.contentDocument!
    const inner = doc.createElement('div')
    doc.body.appendChild(inner)
    applyDarkTheme(b2563, doc.documentElement)
    applyDarkTheme(b2563, doc.body)
    applyTheme(themePresets.ocean, inner)
    expect(colorProps(doc.documentElement)).toEqual([])
    expect(colorProps(doc.body)).toEqual([])
    expect(doc.body.style.getPropertyValue('--primary')).toBe(b2563.dark.primary)
    expect(inline(inner)).toEqual(want(themePresets.ocean.light))
    // the top document's <body> is untouched
    expect(colorProps(document.body)).toEqual([])
  })

  it('AC-17 iframe: the top <body> passed while an iframe exists is still <body>; an iframe element is not', () => {
    const frame = document.createElement('iframe')
    document.body.appendChild(frame)
    const doc = frame.contentDocument!
    const section = doc.createElement('section')
    doc.body.appendChild(section)
    applyDarkTheme(themePresets.violet, document.body)
    applyDarkTheme(themePresets.violet, section)
    expect(colorProps(document.body)).toEqual([])
    expect(inline(section)).toEqual(want(themePresets.violet.dark))
  })
})

describe('round-05 adversarial <body> edges', () => {
  it('applyTheme(T, body) then applyTheme(T2, #root): #root gets T2’s three, <body> none', () => {
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
    applyDarkTheme(b2563, document.body)
    applyTheme(themePresets.violet, root)
    expect(colorProps(document.body)).toEqual([])
    expect(inline(root)).toEqual(want(themePresets.violet.light))
    // and the other order
    applyTheme(themePresets.forest, document.body)
    expect(colorProps(document.body)).toEqual([])
    expect(inline(root)).toEqual(want(themePresets.violet.light))
  })

  it('a replaced <body>: the new one is <body> (no --color-*), the detached old one is a plain element', () => {
    const old = document.body
    const fresh = document.createElement('body')
    document.documentElement.replaceChild(fresh, old)
    expect(document.body).toBe(fresh)
    applyDarkTheme(b2563, fresh)
    expect(colorProps(fresh)).toEqual([])
    applyDarkTheme(b2563, old)
    // detached: no longer the document's <body>; it is not in the page, so
    // whatever it holds paints nothing — recorded, not an AC
    expect(inline(old)).toEqual(want(b2563.dark))
    old.removeAttribute('style')
  })

  it('<body> as a shadow host is still <body>; an element inside its shadow root gets the three', () => {
    const host = document.body
    const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
    const inner = document.createElement('div')
    root.appendChild(inner)
    applyDarkTheme(themePresets.violet, host)
    applyDarkTheme(themePresets.violet, inner)
    expect(colorProps(host)).toEqual([])
    expect(inline(inner)).toEqual(want(themePresets.violet.dark))
  })

  it('SSR inline on <body>: existing tokens are replaced, a consumer --color-primary there is left alone (0.24.0)', () => {
    document.body.setAttribute(
      'style',
      '--primary: 0 80% 40%; --primary-hover-mix: 0 0% 100%; --color-primary: #123456'
    )
    applyTheme(themePresets.violet, document.body)
    expect(document.body.style.getPropertyValue('--primary')).toBe(
      themePresets.violet.light.primary
    )
    expect(document.body.style.getPropertyValue('--primary-hover-mix')).toBe('')
    // applyTheme neither writes nor removes --color-* on <body>
    expect(colorProps(document.body)).toEqual(['--color-primary'])
    expect(document.body.style.getPropertyValue('--color-primary')).toBe('#123456')
  })

  it('a <body> element created but never attached is not the document’s <body> (plain element)', () => {
    const stray = document.createElement('body')
    applyTheme(themePresets.ocean, stray)
    expect(inline(stray)).toEqual(want(themePresets.ocean.light))
  })
})
