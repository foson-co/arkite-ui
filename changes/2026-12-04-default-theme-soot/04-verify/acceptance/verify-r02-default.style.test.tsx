/**
 * Independent acceptance tests (verifier, round 02) — default theme, real
 * Chromium. Re-verifies F-1 of round 01: what DESIGN.md, MIGRATION.md and
 * ThemeSystem.mdx now say about overriding `--radius` on a nested element.
 *
 * Run through ./run-browser-acceptance.sh (copied to src/__verify__/).
 */
import { cleanup, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import { afterEach, describe, expect, it } from 'vitest'
import { Button } from '../components/button'
import { Card } from '../components/card'
import { Input } from '../components/input'

const root = document.documentElement

afterEach(() => {
  root.style.removeProperty('--radius')
})

const px = (el: Element) => parseFloat(getComputedStyle(el).borderTopLeftRadius)

describe('F-1 (round 02): a nested --radius override, default stylesheet', () => {
  it('[property] rounded-lg / md / sm inside the override equal the ones outside it; only a direct var(--radius) follows', () => {
    const arb = fc.record({
      rootPx: fc.integer({ min: 0, max: 3200 }).map((h) => h / 100),
      nestedPx: fc.integer({ min: 0, max: 4800 }).map((h) => h / 100),
    })
    fc.assert(
      fc.property(arb, ({ rootPx, nestedPx }) => {
        cleanup()
        root.style.setProperty('--radius', `${rootPx}px`)
        render(
          <>
            <div data-testid="o-lg" className="rounded-lg" />
            <div data-testid="o-md" className="rounded-md" />
            <div data-testid="o-sm" className="rounded-sm" />
            <div data-testid="scope" style={{ ['--radius' as string]: `${nestedPx}px` }}>
              <div data-testid="i-lg" className="rounded-lg" />
              <div data-testid="i-md" className="rounded-md" />
              <div data-testid="i-sm" className="rounded-sm" />
              <div data-testid="i-raw" style={{ borderRadius: 'var(--radius)' }} />
            </div>
          </>
        )
        const g = (id: string) => px(screen.getByTestId(id))
        // Outside the override: the documented scale, from the AC-07 formula.
        expect(g('o-lg')).toBeCloseTo(rootPx, 2)
        expect(g('o-md')).toBeCloseTo(Math.max(rootPx - 2, Math.min(rootPx, 2)), 2)
        expect(g('o-sm')).toBeCloseTo(Math.max(rootPx - 4, Math.min(rootPx, 2)), 2)
        // Inside: unchanged ("changes none of rounded-lg / rounded-md / rounded-sm").
        expect(g('i-lg')).toBe(g('o-lg'))
        expect(g('i-md')).toBe(g('o-md'))
        expect(g('i-sm')).toBe(g('o-sm'))
        // "only CSS that reads var(--radius) directly sees the nested value".
        expect(g('i-raw')).toBeCloseTo(nestedPx, 2)
      }),
      { numRuns: 300 }
    )
  })

  it('real components inside a nested override keep the :root corners (Button, Input, Card)', () => {
    render(
      <div style={{ ['--radius' as string]: '20px' }}>
        <Button>Go</Button>
        <Button size="lg">Big</Button>
        <Input aria-label="Name" />
        <Card data-testid="card">Body</Card>
      </div>
    )
    expect(px(screen.getByRole('button', { name: 'Go' }))).toBe(2)
    expect(px(screen.getByRole('button', { name: 'Big' }))).toBe(2)
    expect(px(screen.getByRole('textbox', { name: 'Name' }))).toBe(2)
    expect(px(screen.getByTestId('card'))).toBe(2)
  })

  it('"set --radius on :root (the <html> element)" does retheme all three', () => {
    root.style.setProperty('--radius', '12px')
    render(
      <>
        <div data-testid="lg" className="rounded-lg" />
        <div data-testid="md" className="rounded-md" />
        <div data-testid="sm" className="rounded-sm" />
      </>
    )
    expect(['lg', 'md', 'sm'].map((id) => px(screen.getByTestId(id)))).toEqual([12, 10, 8])
  })

  it('default stylesheet: a nested .dark does not change --radius (index.css has no .dark --radius)', () => {
    render(<div className="dark" data-testid="dark" />)
    expect(getComputedStyle(screen.getByTestId('dark')).getPropertyValue('--radius').trim()).toBe(
      '0.125rem'
    )
  })
})
