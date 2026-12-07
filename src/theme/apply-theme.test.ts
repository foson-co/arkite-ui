import { afterEach, describe, it, expect } from 'vitest'
import { applyDarkTheme, applyTheme, themeToCSS } from './apply-theme'
import { createTheme } from './create-theme'
import { defaultTheme, neutralTheme, oceanTheme, violetTheme } from './presets'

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

// Hover signals rev 5 (verify round-03 FIX-4): on an element other than
// <html>, the theme's primary fill, foreground and hover direction are written
// as literal --color-* on the element, so the subtree needs no CSS of its own.
describe('applyTheme / applyDarkTheme on an element other than <html>', () => {
  const brand = createTheme({ primary: '#2563eb' })
  const SUBTREE = ['--color-primary', '--color-primary-foreground', '--color-primary-hover-mix']

  const subtreeColors = (element: HTMLElement) =>
    SUBTREE.map((name) => element.style.getPropertyValue(name))

  const element = () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    return el
  }

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('writes the primary fill, foreground and direction as literal colors', () => {
    const el = element()
    applyTheme(violetTheme, el)
    expect(subtreeColors(el)).toEqual([
      `hsl(${violetTheme.light.primary})`,
      `hsl(${violetTheme.light['primary-foreground']})`,
      'hsl(0 0% 0%)',
    ])
  })

  it('uses the mode’s primary-hover-mix when the theme has one', () => {
    const el = element()
    applyDarkTheme(brand, el)
    expect(subtreeColors(el)).toEqual([
      `hsl(${brand.dark.primary})`,
      `hsl(${brand.dark['primary-foreground']})`,
      'hsl(0 0% 100%)',
    ])
    applyTheme(brand, el)
    expect(subtreeColors(el)).toEqual([
      `hsl(${brand.light.primary})`,
      `hsl(${brand.light['primary-foreground']})`,
      'hsl(0 0% 0%)',
    ])
  })

  it('replaces all three when another theme is applied, leaving nothing of the previous one', () => {
    const el = element()
    applyDarkTheme(brand, el)
    applyDarkTheme(violetTheme, el)
    expect(subtreeColors(el)).toEqual([
      `hsl(${violetTheme.dark.primary})`,
      `hsl(${violetTheme.dark['primary-foreground']})`,
      'hsl(0 0% 0%)',
    ])
    expect(el.style.getPropertyValue('--primary-hover-mix')).toBe('')
    expect(el.style.getPropertyValue('--primary')).toBe(violetTheme.dark.primary)
  })

  it('overwrites --color-* a consumer wrote inline before', () => {
    const el = element()
    el.style.cssText =
      '--primary-hover-mix: initial; --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));'
    applyDarkTheme(violetTheme, el)
    expect(subtreeColors(el)).toEqual([
      `hsl(${violetTheme.dark.primary})`,
      `hsl(${violetTheme.dark['primary-foreground']})`,
      'hsl(0 0% 0%)',
    ])
    expect(el.style.getPropertyValue('--primary-hover-mix')).toBe('')
  })

  it('also on <body>, which is not <html>', () => {
    applyTheme(violetTheme, document.body)
    expect(subtreeColors(document.body)[0]).toBe(`hsl(${violetTheme.light.primary})`)
    document.body.removeAttribute('style')
  })

  it('writes no --color-* on <html>, given or by default', () => {
    applyDarkTheme(brand)
    applyTheme(violetTheme, document.documentElement)
    expect(subtreeColors(document.documentElement)).toEqual(['', '', ''])
  })
})

describe('applyTheme / applyDarkTheme and the optional link (contrast-focus #16)', () => {
  it('writes link when the theme has it and removes it when the next has none', () => {
    applyDarkTheme(violetTheme)
    expect(document.documentElement.style.getPropertyValue('--link')).toBe('250 100% 76%')
    applyDarkTheme(defaultTheme)
    expect(document.documentElement.style.getPropertyValue('--link')).toBe('')

    const el = document.createElement('div')
    applyTheme(oceanTheme, el)
    expect(el.style.getPropertyValue('--link')).toBe('210 100% 43%')
    applyTheme(neutralTheme, el)
    expect(el.style.getPropertyValue('--link')).toBe('')
  })

  it('writes the link a mode repeats from its primary (ocean dark)', () => {
    applyDarkTheme(violetTheme)
    applyDarkTheme(oceanTheme)
    expect(document.documentElement.style.getPropertyValue('--link')).toBe(oceanTheme.dark.primary)
  })
})

describe('themeToCSS', () => {
  it('writes --link in each block exactly as the mode has it', () => {
    const [light, dark] = themeToCSS(violetTheme).split('.dark {')
    expect(light).toContain('  --ring: 250 100% 65%;\n  --link: 250 100% 65%;\n')
    expect(dark).toContain('  --ring: 250 100% 67%;\n  --link: 250 100% 76%;\n')
    expect(themeToCSS(neutralTheme)).not.toContain('--link')
  })

  it('writes the key in both blocks exactly as the theme has it', () => {
    const css = themeToCSS(createTheme({ primary: '#2563eb' }))
    expect(css.match(/--primary-hover-mix: [^;]+;/g)).toEqual([
      '--primary-hover-mix: 0 0% 0%;',
      '--primary-hover-mix: 0 0% 100%;',
    ])
    expect(themeToCSS(violetTheme)).not.toContain('--primary-hover-mix')
  })
})
