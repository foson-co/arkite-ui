import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Button } from '../components/button'
import baseline from './__fixtures__/baseline-0.23.1.json'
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

describe('violet theme in the browser', () => {
  it('resolves every v0.23.1 light token on :root', () => {
    const root = document.documentElement
    for (const [key, value] of Object.entries(baseline.presets.default.light)) {
      expect(token(root, `--${key}`), `--${key}`).toBe(value)
    }
    for (const name of CHART) {
      expect(token(root, name), name).toBe(baseline.css.root[name])
    }
  })

  it('resolves every v0.23.1 dark token under .dark', () => {
    render(<div className="dark" data-testid="dark" />)
    const dark = screen.getByTestId('dark')
    for (const [key, value] of Object.entries(baseline.presets.default.dark)) {
      expect(token(dark, `--${key}`), `--${key}`).toBe(value)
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
