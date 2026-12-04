/**
 * Independent acceptance tests (verifier, round 02) — default stylesheet
 * followed by themes/violet.css, real Chromium. Re-verifies F-1 of round 01:
 * the new wording about violet.css's `.dark { --radius: 0.5rem }`, including
 * the advice "an override on `:root` after violet.css is enough; repeat it on
 * `.dark` only when `dark` sits on a nested element and you read
 * var(--radius) directly".
 *
 * Run through ./run-browser-acceptance.sh (copied to src/__verify__/).
 */
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Button } from '../components/button'
import { Card } from '../components/card'
// Lands after the main stylesheet (test-setup.style.ts) — the documented order.
import '../styles/themes/violet.css'

const root = document.documentElement

afterEach(() => {
  document.querySelectorAll('style[data-consumer]').forEach((s) => s.remove())
  root.classList.remove('dark')
})

function consumerCss(css: string, where: 'after' | 'before' = 'after') {
  const style = document.createElement('style')
  style.setAttribute('data-consumer', '')
  style.textContent = css
  if (where === 'after') document.head.appendChild(style)
  else document.head.insertBefore(style, document.head.firstChild)
}

const r = (id: string) => getComputedStyle(screen.getByTestId(id)).borderTopLeftRadius
const token = (el: Element) => getComputedStyle(el).getPropertyValue('--radius').trim()

function Samples({ prefix }: { prefix: string }) {
  return (
    <>
      <div data-testid={`${prefix}-lg`} className="rounded-lg" />
      <div data-testid={`${prefix}-md`} className="rounded-md" />
      <div data-testid={`${prefix}-sm`} className="rounded-sm" />
      <div data-testid={`${prefix}-raw`} style={{ borderRadius: 'var(--radius)' }} />
    </>
  )
}
const all = (prefix: string) => ['lg', 'md', 'sm', 'raw'].map((k) => r(`${prefix}-${k}`))

describe('F-1 (round 02): violet.css and a consumer --radius override', () => {
  it('sanity: violet.css really is in effect (8 / 6 / 4px, nested .dark reads 0.5rem)', () => {
    render(
      <>
        <Samples prefix="x" />
        <div className="dark" data-testid="dark" />
      </>
    )
    expect(all('x')).toEqual(['8px', '6px', '4px', '8px'])
    expect(token(screen.getByTestId('dark'))).toBe('0.5rem')
  })

  it('`:root` override after violet.css, dark class on <html>: applies in light AND dark, for utilities, components and direct var(--radius)', () => {
    consumerCss(':root { --radius: 1rem; }')
    render(
      <>
        <Samples prefix="x" />
        <Button>Go</Button>
        <Card data-testid="card">Body</Card>
      </>
    )
    const read = () => [
      token(root),
      ...all('x'),
      getComputedStyle(screen.getByRole('button', { name: 'Go' })).borderTopLeftRadius,
      r('card'),
    ]
    const expected = ['1rem', '16px', '14px', '12px', '16px', '14px', '16px']
    expect(read()).toEqual(expected) // light
    root.classList.add('dark')
    expect(read()).toEqual(expected) // dark on <html>
  })

  it('"after this file" matters: the same override placed before violet.css loses', () => {
    consumerCss(':root { --radius: 1rem; }', 'before')
    render(<Samples prefix="x" />)
    expect(token(root)).toBe('0.5rem')
    expect(all('x')).toEqual(['8px', '6px', '4px', '8px'])
  })

  it('dark class on a nested element, `:root` override only: utilities keep 16 / 14 / 12px; only a direct var(--radius) reads 0.5rem', () => {
    consumerCss(':root { --radius: 1rem; }')
    render(
      <div className="dark" data-testid="dark">
        <Samples prefix="d" />
        <Card data-testid="card">Body</Card>
      </div>
    )
    expect(token(screen.getByTestId('dark'))).toBe('0.5rem')
    expect(all('d')).toEqual(['16px', '14px', '12px', '8px'])
    expect(r('card')).toBe('16px')
  })

  it('the advice for that case works: repeating the override on `.dark` makes the direct var(--radius) read it too', () => {
    consumerCss(':root { --radius: 1rem; } .dark { --radius: 1rem; }')
    render(
      <div className="dark" data-testid="dark">
        <Samples prefix="d" />
      </div>
    )
    expect(token(screen.getByTestId('dark'))).toBe('1rem')
    expect(all('d')).toEqual(['16px', '14px', '12px', '16px'])
  })

  it('dark on <html> AND on a nested element, `:root` override only: same as the nested case', () => {
    consumerCss(':root { --radius: 1rem; }')
    root.classList.add('dark')
    render(
      <div className="dark">
        <Samples prefix="d" />
      </div>
    )
    expect(all('d')).toEqual(['16px', '14px', '12px', '8px'])
  })
})
