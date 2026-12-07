// contrast-focus round-01 FIX-1 evidence (unit): a theme whose light mode has
// `link` and whose dark mode has none, delivered as CSS (themeToCSS /
// themeFileToCSS — what `arkite-ui theme apply` writes), keeps the light
// `--link` in dark mode: `.dark` sits on the same <html> as `:root`, and the
// `.dark` block never overrides --link. Expected to FAIL on b97d3b4.
import { describe, expect, it } from 'vitest'
import { createTheme } from '../theme/create-theme'
import { themeToCSS } from '../theme/apply-theme'
import { themeFileToCSS } from '../theme/theme-file'
import { themePresets } from '../theme/presets'

type Rgb = [number, number, number]
function hslToRgb(hsl: string): Rgb {
  const [h, s, l] = hsl.trim().split(/\s+/).map(parseFloat)
  const S = s / 100
  const L = l / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = S * Math.min(L, 1 - L)
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}
const lin = (s: number) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
const lum = (hsl: string) => {
  const [r, g, b] = hslToRgb(hsl)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** The custom properties in effect on <html class="dark"> for a `:root{} .dark{}` stylesheet. */
function darkCascade(css: string): Map<string, string> {
  const vars = new Map<string, string>()
  const blocks = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)].map(
    (m) => [m[1].trim(), m[2]] as const
  )
  for (const [, body] of blocks.filter(([sel]) => sel === ':root'))
    for (const d of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars.set(d[1], d[2].trim())
  for (const [, body] of blocks.filter(([sel]) => sel === '.dark'))
    for (const d of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars.set(d[1], d[2].trim())
  return vars
}
/** What `--color-link: hsl(var(--link, var(--primary)))` paints in dark mode. */
const darkLink = (vars: Map<string, string>) => vars.get('--link') ?? vars.get('--primary')!

const HEX = '0123456789abcdef'

describe('FIX-1: CSS-delivered themes leak the light --link into dark mode', () => {
  it('themeFileToCSS({ primary: "#10b981" }) (ark-shield): dark-mode link text ≥ 4.5:1 on background/card/muted', () => {
    const t = createTheme({ primary: '#10b981' })
    const vars = darkCascade(themeFileToCSS({ primary: '#10b981' }))
    const link = darkLink(vars)
    const ratios = [t.dark.background, t.dark.card, t.dark.muted].map((s) => contrast(link, s))
    expect({ link, ratios: ratios.map((r) => +r.toFixed(2)) }).toEqual({
      link: t.dark.link ?? t.dark.primary,
      ratios: expect.any(Array),
    })
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5)
  })

  it('every createTheme() hex: the dark-mode link painted from themeFileToCSS() ≥ 4.5:1', () => {
    const bad: string[] = []
    for (const r of HEX)
      for (const g of HEX)
        for (const b of HEX) {
          const hex = `#${r}${g}${b}`
          const t = createTheme({ primary: hex })
          const link = darkLink(darkCascade(themeFileToCSS({ primary: hex })))
          const min = Math.min(
            ...[t.dark.background, t.dark.card, t.dark.muted].map((s) => contrast(link, s))
          )
          if (min < 4.5) bad.push(`${hex} ${min.toFixed(2)}`)
        }
    expect({ count: bad.length, sample: bad.slice(0, 5) }).toEqual({ count: 0, sample: [] })
  })

  it.each(['ocean', 'forest'] as const)('themeToCSS(%sTheme): dark-mode link ≥ 4.5:1', (name) => {
    const theme = themePresets[name]
    const link = darkLink(darkCascade(themeToCSS(theme)))
    expect(contrast(link, theme.dark.background)).toBeGreaterThanOrEqual(4.5)
  })
})
