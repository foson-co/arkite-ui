import { describe, it, expect } from 'vitest'
import arkiteConfig from './tailwind-preset'
import { cssVars, readStylesheet } from './theme/__fixtures__/css-vars'

/**
 * The radius scale is written twice: `@theme` in styles/index.css (what the
 * components are compiled against) and `borderRadius` in the JS preset (what a
 * consumer on `@config "@arkite-ui/core/tailwind"` gets). Same `--radius` must
 * give the same `rounded-lg/md/sm` either way, so the two are held to the same
 * expression text rather than to "roughly equivalent" math.
 */
describe('tailwind preset radius scale', () => {
  const theme = cssVars(readStylesheet(), '@theme')
  const { borderRadius } = arkiteConfig.theme.extend

  it.each(['lg', 'md', 'sm'] as const)('borderRadius.%s matches its --radius-* token', (step) => {
    expect(borderRadius[step]).toBe(theme[`radius-${step}`])
  })

  it('defines exactly the three steps the stylesheet derives from --radius', () => {
    expect(Object.keys(borderRadius).sort()).toEqual(['lg', 'md', 'sm'])
    expect(Object.keys(theme).filter((key) => key.startsWith('radius-'))).toHaveLength(3)
  })

  it('floors md and sm instead of letting a small --radius go to zero or below', () => {
    expect(borderRadius.md).toBe('max(calc(var(--radius) - 2px), min(var(--radius), 2px))')
    expect(borderRadius.sm).toBe('max(calc(var(--radius) - 4px), min(var(--radius), 2px))')
  })
})
