// hover-signals round-01 — AC-16 [property]: contrast.ts hover luminance
// (with the mode's primary-hover-mix) vs what the browser painted, |Δ| <= 0.005.
// Browser numbers come from hover20.mjs (results/ac16-<engine>.json: the deep
// bg-primary-hover of each theme mode, applied on <html>).
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { hoverLuminance } from '../theme/contrast'
import { createTheme } from '../theme/create-theme'
import { themePresets } from '../theme/presets'

const DIR = resolve(
  __dirname,
  '../../changes/2026-12-07-hover-signals/04-verify/acceptance/results'
)
type Row = { theme: string; mode: 'light' | 'dark'; primary: string; mix: string; L: number }

describe.each(['chromium', 'webkit'])('AC-16 hoverLuminance vs %s', (engine) => {
  const rows: Row[] = JSON.parse(readFileSync(resolve(DIR, `ac16-${engine}.json`), 'utf8'))
  it('covers 5 presets and 5 named createTheme primaries, both modes', () => {
    expect(rows).toHaveLength(20)
  })
  it.each(rows.map((r) => [`${r.theme} ${r.mode}`, r] as const))('%s', (_n, r) => {
    const theme = r.theme.startsWith('b-')
      ? createTheme({ name: 'b', primary: '#' + r.theme.slice(2) })
      : themePresets[r.theme as keyof typeof themePresets]
    const tok = theme[r.mode]
    expect(r.primary).toBe(tok.primary)
    expect(r.mix || undefined).toBe(tok['primary-hover-mix'])
    const L = hoverLuminance(tok.primary, tok['primary-hover-mix'])
    expect(Math.abs(L - r.L)).toBeLessThanOrEqual(0.005)
  })
})
