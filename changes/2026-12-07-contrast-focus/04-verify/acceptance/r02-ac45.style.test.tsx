// contrast-focus round-02 independent verifier — AC-45 (rev 4) and the rev 4
// halves of AC-29 / AC-32 / AC-33, in a real browser (Chromium + WebKit).
//
// AC-45: a theme delivered as CSS — themeToCSS() of the five presets,
// themeFileToCSS() of every three-digit hex `{ primary }`, and the files the
// real CLI `arkite-ui theme apply` wrote (r02-cli-gen.sh, optional input
// r02-cli.json) — injected on <html> / <html class="dark"> must resolve
// `--color-link` to the same painted colour as applyTheme() / applyDarkTheme()
// of the same theme (= that mode's `link ?? primary`), ≥ 4.5:1 on that mode's
// background / card / muted. No light --link may take effect in dark mode.
//
// D16 (rev 4): the mode that does not need a link writes its own primary;
// painting must be identical to the same CSS without that --link line.
//
// Written from Proposal rev 4 §4, not from the implementation.
import { afterEach, describe, expect, it } from 'vitest'
import { applyDarkTheme, applyTheme, themeToCSS } from '../theme/apply-theme'
import { themeFileToCSS } from '../theme/theme-file'
import { createTheme } from '../theme/create-theme'
import { themePresets, type ThemePreset, type ThemeTokens } from '../theme/presets'
import { resolveColor, type Rgb } from '../theme/__fixtures__/browser-color'

const cliModules = import.meta.glob<{ default: Record<string, string> }>('./r02-cli.json', {
  eager: true,
})
const CLI: Record<string, string> | undefined = Object.values(cliModules)[0]?.default

type Mode = 'light' | 'dark'
const MODES: Mode[] = ['light', 'dark']
const HEXD = '0123456789abcdef'
const ALL_HEX3: string[] = []
for (const r of HEXD) for (const g of HEXD) for (const b of HEXD) ALL_HEX3.push(`#${r}${g}${b}`)

// ---------------------------------------------------------------- colour math
function hslToRgbF(hsl: string): [number, number, number] {
  const [h, s, l] = hsl.trim().split(/\s+/).map(parseFloat)
  const S = s / 100
  const L = l / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = S * Math.min(L, 1 - L)
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}
const lin = (s: number) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
const lumF = (c: [number, number, number]) =>
  0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])
const lum8 = (c: Rgb) => lumF(c.map((v) => v / 255) as [number, number, number])
const cr = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
const cTok = (a: string, b: string) => cr(lumF(hslToRgbF(a)), lumF(hslToRgbF(b)))

// --------------------------------------------------------------- the probes
let style: HTMLStyleElement
let probes: Record<'link' | 'background' | 'card' | 'muted' | 'primary', HTMLElement>
function setup() {
  style = document.createElement('style')
  document.head.appendChild(style)
  const mk = (prop: string, v: string) => {
    const d = document.createElement('div')
    d.style.setProperty(prop, `var(${v})`)
    document.body.appendChild(d)
    return d
  }
  probes = {
    link: mk('color', '--color-link'),
    primary: mk('color', '--color-primary'),
    background: mk('color', '--color-background'),
    card: mk('color', '--color-card'),
    muted: mk('color', '--color-muted'),
  }
}
function teardown() {
  style?.remove()
  for (const p of Object.values(probes ?? {})) p.remove()
  document.documentElement.removeAttribute('style')
  document.documentElement.classList.remove('dark')
}
afterEach(teardown)

const painted = (el: HTMLElement): Rgb => resolveColor(getComputedStyle(el).color).rgb
function read() {
  return {
    link: painted(probes.link),
    background: painted(probes.background),
    card: painted(probes.card),
    muted: painted(probes.muted),
  }
}
const key = (c: Rgb) => c.join(',')

/** Path A: CSS on the page, html classes only. */
function viaCss(css: string, mode: Mode) {
  document.documentElement.removeAttribute('style')
  style.textContent = css
  document.documentElement.classList.toggle('dark', mode === 'dark')
  return read()
}
/** Path B: applyTheme()/applyDarkTheme() on <html>, no theme CSS. */
function viaApply(theme: ThemePreset, mode: Mode) {
  style.textContent = ''
  document.documentElement.removeAttribute('style')
  document.documentElement.classList.toggle('dark', mode === 'dark')
  if (mode === 'light') applyTheme(theme)
  else applyDarkTheme(theme)
  return read()
}
/** What the token says the mode's link is. */
function tokenColor(hsl: string): Rgb {
  probes.primary.style.setProperty('color', `hsl(${hsl})`)
  const c = painted(probes.primary)
  probes.primary.style.setProperty('color', 'var(--color-primary)')
  return c
}

interface Bad {
  id: string
  mode: Mode
  why: string
}
function check(
  id: string,
  theme: ThemePreset,
  css: string,
  bad: Bad[],
  floors: { f: number; p: number }
) {
  for (const mode of MODES) {
    const t: ThemeTokens = theme[mode]
    const a = viaCss(css, mode)
    const b = viaApply(theme, mode)
    const expected = tokenColor(t.link ?? t.primary)
    if (key(a.link) !== key(b.link))
      bad.push({ id, mode, why: `css ${key(a.link)} ≠ applyTheme ${key(b.link)}` })
    if (key(a.link) !== key(expected))
      bad.push({ id, mode, why: `css ${key(a.link)} ≠ token link??primary ${key(expected)}` })
    if (mode === 'dark' && t.link === undefined && theme.light.link !== undefined) {
      bad.push({ id, mode, why: 'light has link, dark has none (unpaired)' })
    }
    // ≥ 4.5 — token arithmetic (Proposal glossary) is the assertion; the painted
    // 8-bit floor is recorded.
    for (const s of ['background', 'card', 'muted'] as const) {
      const f = cTok(t.link ?? t.primary, t[s])
      const p = cr(lum8(a.link), lum8(a[s]))
      floors.f = Math.min(floors.f, f)
      floors.p = Math.min(floors.p, p)
      if (f < 4.5) bad.push({ id, mode, why: `token ${s} ${f.toFixed(3)} < 4.5` })
    }
  }
}

describe('AC-45 (rev 4): CSS-delivered link === applyTheme link, ≥ 4.5:1, in a real browser', () => {
  it('themeToCSS() × five presets × light/dark', () => {
    setup()
    const bad: Bad[] = []
    const floors = { f: 99, p: 99 }
    for (const [name, theme] of Object.entries(themePresets))
      check(name, theme, themeToCSS(theme), bad, floors)
    console.info(
      `[r02] AC-45 presets: token floor ${floors.f.toFixed(3)}, painted floor ${floors.p.toFixed(3)}`
    )
    expect(bad).toEqual([])
  })

  it('themeFileToCSS({ primary }) × all 4096 three-digit hex × light/dark', () => {
    setup()
    const bad: Bad[] = []
    const floors = { f: 99, p: 99 }
    for (const hex of ALL_HEX3)
      check(hex, createTheme({ primary: hex }), themeFileToCSS({ primary: hex }), bad, floors)
    console.info(
      `[r02] AC-45 themeFileToCSS: token floor ${floors.f.toFixed(3)}, painted floor ${floors.p.toFixed(3)}`
    )
    expect({ count: bad.length, sample: bad.slice(0, 8) }).toEqual({ count: 0, sample: [] })
  }, 600_000)

  it.skipIf(!CLI)(
    'CLI `arkite-ui theme apply` output × all 4096 three-digit hex × light/dark',
    () => {
      setup()
      expect(Object.keys(CLI!).length).toBe(4096)
      const bad: Bad[] = []
      const floors = { f: 99, p: 99 }
      for (const hex of ALL_HEX3) {
        const css = CLI![hex]
        // the CLI output is the library's themeFileToCSS() (default source/selector)
        if (css !== themeFileToCSS({ primary: hex }))
          bad.push({ id: hex, mode: 'light', why: 'CLI ≠ themeFileToCSS' })
        check(hex, createTheme({ primary: hex }), css, bad, floors)
      }
      console.info(
        `[r02] AC-45 CLI: token floor ${floors.f.toFixed(3)}, painted floor ${floors.p.toFixed(3)}`
      )
      expect({ count: bad.length, sample: bad.slice(0, 8) }).toEqual({ count: 0, sample: [] })
    },
    600_000
  )

  it('ark-shield #10b981 through the CLI: dark link is 160 84% 47% (not the light 27%)', () => {
    setup()
    const css = CLI?.['#10b981'] ?? themeFileToCSS({ primary: '#10b981' })
    const t = createTheme({ primary: '#10b981' })
    expect(t.dark.link).toBe(t.dark.primary)
    expect(key(viaCss(css, 'dark').link)).toBe(key(tokenColor('160 84% 47%')))
    expect(key(viaCss(css, 'light').link)).toBe(key(tokenColor(t.light.link!)))
  })
})

describe('D16 / AC-32 (rev 4): the mode that does not need a link paints exactly as with no --link', () => {
  // "as if --link were not set" for the mode: no --link anywhere (stripping
  // only the .dark line would re-create the round-01 leak from :root).
  const stripLink = (css: string, _mode: Mode) => css.replace(/\n\s*--link:[^;]*;/g, '')
  it('all 4096 themeFileToCSS() outputs and the five presets, both modes', () => {
    setup()
    const bad: string[] = []
    let compared = 0
    const cases: Array<[string, ThemePreset, string]> = [
      ...Object.entries(themePresets).map(
        ([n, t]) => [n, t, themeToCSS(t)] as [string, ThemePreset, string]
      ),
      ...ALL_HEX3.map(
        (h) =>
          [h, createTheme({ primary: h }), themeFileToCSS({ primary: h })] as [
            string,
            ThemePreset,
            string,
          ]
      ),
    ]
    for (const [id, theme, css] of cases)
      for (const mode of MODES) {
        const t = theme[mode]
        if (t.link === undefined || t.link !== t.primary) continue
        compared++
        const withLink = viaCss(css, mode).link
        const without = viaCss(stripLink(css, mode), mode).link
        if (key(withLink) !== key(without))
          bad.push(`${id} ${mode}: ${key(withLink)} vs ${key(without)}`)
      }
    console.info(`[r02] D16 passing-mode comparisons: ${compared}`)
    // 4095 hex need a link in some mode; 4434 modes differ → 8190 − 4434 = 3756 passing modes carry link = primary, + 3 presets
    expect(compared).toBe(3756 + 3)
    expect(bad).toEqual([])
  }, 600_000)
})
