import { render, screen } from '@testing-library/react'
import { afterEach, describe, it, expect } from 'vitest'
import { Button } from '../components/button'
import { whileHovered } from './__fixtures__/interaction'
import { resetTheme } from './__fixtures__/theme-matrix'
// After the main stylesheet, the order a consumer is told to use. It stays in
// this file: each spec file runs in its own iframe (see
// violet-theme.style.test.tsx).
import '../styles/themes/violet.css'

// `violet.css` swaps the primary on :root and .dark, so the default-light
// hover override (D8) must not apply anywhere: the hover is the @theme
// darkening, resolved in the same page on a reference element.

const DARKEN = 'color-mix(in oklab, var(--color-primary) 88%, black)'

const extraStyles: HTMLStyleElement[] = []

afterEach(() => {
  resetTheme()
  for (const style of extraStyles.splice(0)) style.remove()
})

async function read({ nestedDark = false } = {}) {
  render(
    <div className={nestedDark ? 'dark' : undefined}>
      <Button>Save</Button>
      <div data-testid="darken" style={{ backgroundColor: DARKEN }} />
    </div>
  )
  const button = screen.getByRole('button', { name: 'Save' })
  const hover = await whileHovered(button, () => getComputedStyle(button).backgroundColor)
  return { hover, darken: getComputedStyle(screen.getByTestId('darken')).backgroundColor }
}

describe('primary hover with violet.css', () => {
  it('light: the baseline darkening', async () => {
    const { hover, darken } = await read()
    expect(hover).toBe(darken)
    // hsl(250 100% 65%) mixed with 12% black, as in the interaction baseline.
    expect(hover).toMatch(/^oklab\(0\.495/)
  })

  it('dark (<html class="dark">): the baseline darkening', async () => {
    document.documentElement.classList.add('dark')
    const { hover, darken } = await read()
    expect(hover).toBe(darken)
  })

  it('nested .dark: the baseline darkening', async () => {
    const { hover, darken } = await read({ nestedDark: true })
    expect(hover).toBe(darken)
  })

  it('a consumer override on :root still wins', async () => {
    const style = document.createElement('style')
    style.textContent = ':root { --color-primary-hover: rgb(1, 2, 3); }'
    document.head.appendChild(style)
    extraStyles.push(style)
    const { hover } = await read()
    expect(hover).toBe('rgb(1, 2, 3)')
  })
})
