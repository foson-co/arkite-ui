import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Button } from '../components/button'

// What the browser actually resolves for a consumer who imports the
// stylesheet and configures nothing. default-sync.test.ts checks the source
// text; this checks the cascade — that `.dark` wins over `:root`, and that the
// tokens reach a component.

const token = (element: Element, name: string) =>
  getComputedStyle(element).getPropertyValue(name).trim()

describe('default theme in the browser', () => {
  it('resolves the light tokens on :root', () => {
    expect(token(document.documentElement, '--primary')).toBe('24 10% 13%')
    expect(token(document.documentElement, '--ring')).toBe('30 70% 40%')
    expect(token(document.documentElement, '--radius')).toBe('0.125rem')
  })

  it('resolves the dark tokens under .dark, and inherits --radius', () => {
    render(
      <div className="dark" data-testid="dark">
        <Button>Save</Button>
      </div>
    )
    const dark = screen.getByTestId('dark')
    expect(token(dark, '--primary')).toBe('40 15% 94%')
    expect(token(dark, '--ring')).toBe('32 75% 55%')
    expect(token(dark, '--radius')).toBe('0.125rem')
  })

  it('paints a primary button in ink with near-white text', () => {
    render(<Button>Save</Button>)
    const style = getComputedStyle(screen.getByRole('button', { name: 'Save' }))
    // hsl(24 10% 13%) and hsl(40 20% 97%)
    expect(style.backgroundColor).toBe('rgb(36, 32, 30)')
    expect(style.color).toBe('rgb(249, 248, 246)')
  })
})
