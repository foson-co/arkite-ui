import { render, screen } from '@testing-library/react'
import { afterEach, describe, it, expect } from 'vitest'
import { Button } from './components/button'
import { Card } from './components/card'

// Pipeline check for the `style-browser` project itself: if Tailwind stops
// compiling `src/test-styles.css` here, every computed-style spec would read
// browser defaults and could pass or fail for the wrong reason. These three
// assertions only hold when the real stylesheet is applied.

const root = document.documentElement

afterEach(() => {
  root.style.removeProperty('--radius')
  root.style.removeProperty('--primary')
})

describe('style-browser pipeline', () => {
  it('resolves theme tokens into utilities', () => {
    root.style.setProperty('--primary', '120 100% 25%')
    render(<Button>Save</Button>)
    expect(getComputedStyle(screen.getByRole('button', { name: 'Save' })).backgroundColor).toBe(
      'rgb(0, 128, 0)'
    )
  })

  it('derives rounded-md from --radius', () => {
    // Pinned rather than read from the default theme, so this stays a check of
    // the pipeline and not of whichever radius the default currently ships.
    // Set on :root — `--radius-md` is computed there and inherited as a
    // resolved value, so overriding `--radius` on a descendant has no effect.
    root.style.setProperty('--radius', '0.5rem')
    render(<Button>Save</Button>)
    expect(getComputedStyle(screen.getByRole('button', { name: 'Save' })).borderRadius).toBe('6px')
  })

  it('compiles shadow utilities used by components in src', () => {
    // `shadow` is passed explicitly: this checks that the utility compiles,
    // not which shadow Card ships by default.
    render(
      <Card shadow="sm" data-testid="card">
        Body
      </Card>
    )
    expect(getComputedStyle(screen.getByTestId('card')).boxShadow).not.toBe('none')
  })
})
