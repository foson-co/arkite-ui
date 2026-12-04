import { render, screen } from '@testing-library/react'
import fc from 'fast-check'
import { afterEach, describe, it, expect } from 'vitest'
import { Avatar } from '../components/avatar'
import { Button } from '../components/button'
import { Card } from '../components/card'
import { Checkbox } from '../components/checkbox'
import { InlineCode } from '../components/inline-code'
import { Input } from '../components/input'
import { Kbd } from '../components/kbd'
import { Skeleton } from '../components/skeleton'

// The radius scale as the browser resolves it. A class name cannot show this:
// `rounded-md` is whatever `--radius-md` computes to, and before the floor was
// added a 2px `--radius` computed to 0 for md and sm.
//
// `--radius` is always set on :root here. `--radius-lg` / `--radius-md` /
// `--radius-sm` are declared there, so their `var(--radius)` is resolved there
// and descendants inherit the result — overriding `--radius` further down
// moves none of the three utilities (see "a nested --radius override" below).

const root = document.documentElement

afterEach(() => {
  root.style.removeProperty('--radius')
})

/** Computed top-left radius in px. The four corners are asserted equal first. */
function radiusOf(element: Element): number {
  const style = getComputedStyle(element)
  const corners = [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ]
  expect(new Set(corners).size).toBe(1)
  // Chromium serialises `rounded-full` as `3.35544e+07px`.
  expect(corners[0]).toMatch(/^[\d.]+(e\+\d+)?px$/)
  return parseFloat(corners[0])
}

function renderScale() {
  render(
    <>
      <div data-testid="lg" className="rounded-lg" />
      <div data-testid="md" className="rounded-md" />
      <div data-testid="sm" className="rounded-sm" />
    </>
  )
  return () => ({
    lg: radiusOf(screen.getByTestId('lg')),
    md: radiusOf(screen.getByTestId('md')),
    sm: radiusOf(screen.getByTestId('sm')),
  })
}

describe('radius scale', () => {
  it.each([
    // [--radius, lg, md, sm]
    ['0px', 0, 0, 0],
    ['1px', 1, 1, 1],
    ['0.125rem', 2, 2, 2], // default theme
    ['4px', 4, 2, 2],
    ['0.375rem', 6, 4, 2], // neutral
    ['0.5rem', 8, 6, 4], // violet, ocean, forest
    ['12px', 12, 10, 8],
  ])('--radius: %s gives lg %ipx, md %ipx, sm %ipx', (radius, lg, md, sm) => {
    root.style.setProperty('--radius', radius)
    expect(renderScale()()).toEqual({ lg, md, sm })
  })

  it('never inverts, never goes negative, and matches the old formula from 6px up', () => {
    const read = renderScale()
    fc.assert(
      // Hundredths of a pixel, 0–32px.
      fc.property(fc.integer({ min: 0, max: 3200 }), (hundredths) => {
        const r = hundredths / 100
        root.style.setProperty('--radius', `${r}px`)
        const { lg, md, sm } = read()

        expect(lg).toBeCloseTo(r, 2)
        expect(md).toBeCloseTo(Math.max(r - 2, Math.min(r, 2)), 2)
        expect(sm).toBeCloseTo(Math.max(r - 4, Math.min(r, 2)), 2)
        expect(sm).toBeGreaterThanOrEqual(0)
        expect(sm).toBeLessThanOrEqual(md)
        expect(md).toBeLessThanOrEqual(lg)
        if (r >= 6) {
          expect(md).toBeCloseTo(r - 2, 2)
          expect(sm).toBeCloseTo(r - 4, 2)
        }
      }),
      { numRuns: 300 }
    )
  })
})

// DESIGN.md, MIGRATION.md and ThemeSystem.mdx tell consumers that `--radius`
// only rethemes from :root. This pins that statement to the browser: if a
// nested override ever starts moving one of the utilities, the docs are wrong
// again and this goes red.
describe('a nested --radius override', () => {
  function renderNested() {
    render(
      <div data-testid="scope" style={{ ['--radius' as string]: '20px' }}>
        <div data-testid="lg" className="rounded-lg" />
        <div data-testid="md" className="rounded-md" />
        <div data-testid="sm" className="rounded-sm" />
        <div data-testid="raw" style={{ borderRadius: 'var(--radius)' }} />
      </div>
    )
    return {
      scope: screen.getByTestId('scope'),
      lg: radiusOf(screen.getByTestId('lg')),
      md: radiusOf(screen.getByTestId('md')),
      sm: radiusOf(screen.getByTestId('sm')),
      raw: radiusOf(screen.getByTestId('raw')),
    }
  }

  it.each([
    // [--radius on :root, lg, md, sm]
    ['0.125rem', 2, 2, 2], // default theme
    ['0.5rem', 8, 6, 4], // violet, ocean, forest
  ])(
    'on a parent leaves rounded-lg / md / sm at the :root scale (%s)',
    (rootRadius, lg, md, sm) => {
      root.style.setProperty('--radius', rootRadius)
      const nested = renderNested()

      // The override is really in effect on the subtree …
      expect(getComputedStyle(nested.scope).getPropertyValue('--radius').trim()).toBe('20px')
      expect(nested.raw).toBe(20)
      // … and none of the three utilities follows it.
      expect({ lg: nested.lg, md: nested.md, sm: nested.sm }).toEqual({ lg, md, sm })
    }
  )
})

function renderSamples() {
  render(
    <>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Input aria-label="Name" />
      <Card data-testid="card">Body</Card>
      <Checkbox id="agree" />
      <Kbd data-testid="kbd">K</Kbd>
      <InlineCode data-testid="code">id-1</InlineCode>
      <Skeleton data-testid="text-skeleton" variant="text" />
    </>
  )
  return {
    buttonMd: screen.getByRole('button', { name: 'Medium' }),
    buttonLg: screen.getByRole('button', { name: 'Large' }),
    input: screen.getByRole('textbox', { name: 'Name' }),
    card: screen.getByTestId('card'),
    // The visible box is the label that sits next to the sr-only input.
    checkboxBox: document.querySelector('label[for="agree"]')!,
    kbd: screen.getByTestId('kbd'),
    code: screen.getByTestId('code'),
    textSkeleton: screen.getByTestId('text-skeleton'),
  }
}

describe('component corners', () => {
  it('are 2px across the board in the default theme', () => {
    const samples = renderSamples()
    for (const [name, element] of Object.entries(samples)) {
      expect(radiusOf(element), name).toBe(2)
    }
  })

  it('keep the 0.23.1 sizes when --radius is 0.5rem', () => {
    root.style.setProperty('--radius', '0.5rem')
    const samples = renderSamples()
    expect(radiusOf(samples.buttonMd)).toBe(6)
    expect(radiusOf(samples.buttonLg)).toBe(8)
    expect(radiusOf(samples.input)).toBe(6)
    expect(radiusOf(samples.card)).toBe(8)
    // These four used a bare `rounded` (a fixed 0.25rem); `rounded-sm` at 8px
    // lands on the same 4px.
    expect(radiusOf(samples.checkboxBox)).toBe(4)
    expect(radiusOf(samples.kbd)).toBe(4)
    expect(radiusOf(samples.code)).toBe(4)
    expect(radiusOf(samples.textSkeleton)).toBe(4)
  })

  it('leave fully round shapes alone', () => {
    render(<Avatar fallback="Ada Byron" />)
    // `rounded-full` does not read --radius at all.
    expect(radiusOf(screen.getByText('AB').parentElement!)).toBeGreaterThan(1000)
  })
})
