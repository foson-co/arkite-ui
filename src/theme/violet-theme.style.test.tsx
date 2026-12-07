import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Button } from '../components/button'
import baseline from './__fixtures__/baseline-0.23.1.json'
import { violetTheme } from './presets'
// The main stylesheet is already on the page (test-setup.style.ts); this lands
// after it, which is the order a consumer is told to use. It stays inside this
// file: each spec file runs in its own iframe, and
// default-theme.style.test.tsx would fail if it leaked.
import '../styles/themes/violet.css'

// What the browser resolves for a consumer who imports the main stylesheet and
// then `themes/violet.css`. violet-sync.test.ts checks the source text; this
// checks the cascade — that the later file really wins on `:root` and `.dark`.

const token = (element: Element, name: string) =>
  getComputedStyle(element).getPropertyValue(name).trim()

const CHART = ['--chart-1', '--chart-3'] as const

/** Tokens contrast-focus (0.25.0) moved away from v0.23.1 on purpose: #11. */
const CHANGED_IN_0_25 = new Set(['input'])
const expectedToken = (mode: 'light' | 'dark', key: string, value: string) =>
  CHANGED_IN_0_25.has(key) ? violetTheme[mode][key as 'input'] : value

describe('violet theme in the browser', () => {
  it('resolves every v0.23.1 light token on :root, input as of 0.25.0', () => {
    const root = document.documentElement
    for (const [key, value] of Object.entries(baseline.presets.default.light)) {
      expect(token(root, `--${key}`), `--${key}`).toBe(expectedToken('light', key, value))
    }
    for (const name of CHART) {
      expect(token(root, name), name).toBe(baseline.css.root[name])
    }
  })

  it('resolves every v0.23.1 dark token under .dark, input as of 0.25.0', () => {
    render(<div className="dark" data-testid="dark" />)
    const dark = screen.getByTestId('dark')
    for (const [key, value] of Object.entries(baseline.presets.default.dark)) {
      expect(token(dark, `--${key}`), `--${key}`).toBe(expectedToken('dark', key, value))
    }
    for (const name of CHART) {
      expect(token(dark, name), name).toBe(baseline.css.dark[name])
    }
  })

  it('leaves the chart colors it does not declare at the default theme’s values', () => {
    // chart-2/4/5 are the same in both themes, so the file does not repeat them.
    for (const name of ['--chart-2', '--chart-4', '--chart-5'] as const) {
      expect(token(document.documentElement, name), name).toBe(baseline.css.root[name])
    }
  })

  it('paints a primary button in violet with the v0.23 corner radius', () => {
    render(<Button>Save</Button>)
    const style = getComputedStyle(screen.getByRole('button', { name: 'Save' }))
    // hsl(250 100% 65%)
    expect(style.backgroundColor).toBe('rgb(106, 77, 255)')
    // --radius 0.5rem → rounded-md = 6px, as in v0.23.1.
    expect(style.borderRadius).toBe('6px')
  })
})

// The file header, MIGRATION.md and ThemeSystem.mdx describe what the
// `.dark { --radius: 0.5rem }` line does and does not do. These two pin that
// description to the browser.
describe('violet.css `.dark { --radius }` with a consumer override on :root', () => {
  function withRootOverride(run: () => void) {
    // After violet.css in document order, as the docs tell consumers to do.
    const style = document.createElement('style')
    style.textContent = ':root { --radius: 1rem; }'
    document.head.appendChild(style)
    try {
      run()
    } finally {
      style.remove()
    }
  }

  it('dark class on <html>: the :root override applies', () => {
    const root = document.documentElement
    withRootOverride(() => {
      root.classList.add('dark')
      try {
        render(<div data-testid="lg" className="rounded-lg" />)
        expect(token(root, '--radius')).toBe('1rem')
        expect(getComputedStyle(screen.getByTestId('lg')).borderRadius).toBe('16px')
      } finally {
        root.classList.remove('dark')
      }
    })
  })

  it('dark class on a nested element: the utilities keep the :root scale, only a direct var(--radius) reads 0.5rem', () => {
    withRootOverride(() => {
      render(
        <div className="dark" data-testid="dark">
          <div data-testid="lg" className="rounded-lg" />
          <div data-testid="md" className="rounded-md" />
          <div data-testid="sm" className="rounded-sm" />
          <div data-testid="raw" style={{ borderRadius: 'var(--radius)' }} />
        </div>
      )
      const radius = (id: string) => getComputedStyle(screen.getByTestId(id)).borderRadius

      expect(token(screen.getByTestId('dark'), '--radius')).toBe('0.5rem')
      expect(radius('lg')).toBe('16px')
      expect(radius('md')).toBe('14px')
      expect(radius('sm')).toBe('12px')
      expect(radius('raw')).toBe('8px')
    })
  })
})
