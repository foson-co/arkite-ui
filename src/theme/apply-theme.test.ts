import { afterEach, describe, it, expect } from 'vitest'
import { applyDarkTheme, applyTheme, themeToCSS } from './apply-theme'
import { createTheme } from './create-theme'
import { violetTheme } from './presets'

afterEach(() => {
  document.documentElement.removeAttribute('style')
})

describe('applyTheme / applyDarkTheme and the optional primary-hover-mix (#17)', () => {
  const brand = createTheme({ primary: '#2563eb' })

  it('writes the key when the theme has it', () => {
    applyDarkTheme(brand)
    expect(document.documentElement.style.getPropertyValue('--primary-hover-mix')).toBe('0 0% 100%')
  })

  it('removes a previous theme’s key when the new theme has none', () => {
    applyDarkTheme(brand)
    applyDarkTheme(violetTheme)
    expect(document.documentElement.style.getPropertyValue('--primary-hover-mix')).toBe('')

    const el = document.createElement('div')
    applyTheme(brand, el)
    applyTheme(violetTheme, el)
    expect(el.style.getPropertyValue('--primary-hover-mix')).toBe('')
  })

  it('leaves every other token as set', () => {
    applyTheme(violetTheme)
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe(
      violetTheme.light.primary
    )
  })
})

describe('themeToCSS', () => {
  it('writes the key in both blocks exactly as the theme has it', () => {
    const css = themeToCSS(createTheme({ primary: '#2563eb' }))
    expect(css.match(/--primary-hover-mix: [^;]+;/g)).toEqual([
      '--primary-hover-mix: 0 0% 0%;',
      '--primary-hover-mix: 0 0% 100%;',
    ])
    expect(themeToCSS(violetTheme)).not.toContain('--primary-hover-mix')
  })
})
