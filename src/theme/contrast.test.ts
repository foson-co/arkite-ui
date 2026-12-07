import { describe, it, expect } from 'vitest'
import { contrastRatio, ensureContrast, hslLuminance } from './contrast'

describe('ensureContrast', () => {
  const white = '0 0% 100%'
  const ratio = (a: string, b: string) => contrastRatio(hslLuminance(a), hslLuminance(b))

  it('returns the input string untouched when it already passes', () => {
    expect(ensureContrast('221 83% 53%', [white], 3, 'darker')).toBe('221 83% 53%')
    // Not re-formatted, even when the spelling is unusual.
    expect(ensureContrast('221  83%  53%', [white], 3, 'darker')).toBe('221  83%  53%')
  })

  it('returns the first whole lightness step that passes, keeping hue and saturation', () => {
    const result = ensureContrast('160 84% 39%', [white], 3, 'darker')
    expect(result).toMatch(/^160 84% \d+%$/)
    const lightness = parseInt(result.split(' ')[2])
    expect(ratio(result, white)).toBeGreaterThanOrEqual(3)
    expect(ratio(`160 84% ${lightness + 1}%`, white)).toBeLessThan(3)
  })

  it('moves the other way for dark surfaces', () => {
    const dark = '220 20% 10%'
    const result = ensureContrast('250 100% 40%', [dark], 4.5, 'lighter')
    const lightness = parseInt(result.split(' ')[2])
    expect(lightness).toBeGreaterThan(40)
    expect(ratio(result, dark)).toBeGreaterThanOrEqual(4.5)
    expect(ratio(`250 100% ${lightness - 1}%`, dark)).toBeLessThan(4.5)
  })

  it('must clear every surface, not just one', () => {
    const result = ensureContrast('38 92% 50%', [white, '55 92% 95%'], 3, 'darker')
    expect(ratio(result, white)).toBeGreaterThanOrEqual(3)
    expect(ratio(result, '55 92% 95%')).toBeGreaterThanOrEqual(3)
  })
})
