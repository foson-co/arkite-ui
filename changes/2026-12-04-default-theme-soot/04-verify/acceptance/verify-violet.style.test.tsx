/**
 * Independent acceptance tests (verifier, round 01) — default stylesheet
 * followed by themes/violet.css, real Chromium. AC-10 and AC-21, plus the
 * `.dark { --radius }` side effect of violet.css.
 *
 * See ./README.md for how to run (copied to src/__verify__/ with the
 * published 0.23.1 stylesheet as `baseline-index-0.23.1.css`).
 */
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Button } from '../components/button'
import { Card } from '../components/card'
import { Checkbox } from '../components/checkbox'
import { InlineCode } from '../components/inline-code'
import { Input } from '../components/input'
import { Kbd } from '../components/kbd'
import { SegmentedControl } from '../components/segmented-control'
import { Select } from '../components/select'
// Lands after the main stylesheet (test-setup.style.ts) — the documented order.
import '../styles/themes/violet.css'
import baselineCss from './baseline-index-0.23.1.css?raw'

const root = document.documentElement

afterEach(() => {
  root.style.removeProperty('--radius')
  document.getElementById('consumer-override')?.remove()
})

/** Custom properties of a top-level block of the 0.23.1 stylesheet. */
function baselineVars(selector: ':root' | '.dark'): Record<string, string> {
  const css = baselineCss.replace(/\/\*[\s\S]*?\*\//g, '')
  const at = css.search(new RegExp(`(^|\\n)${selector.replace('.', '\\.')}\\s*\\{`))
  if (at < 0) throw new Error(`no ${selector} block in the 0.23.1 stylesheet`)
  const body = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at))
  const vars: Record<string, string> = {}
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim()
  return vars
}

const THEME_TOKEN_COUNT = 36
/** ThemeTokens keys = everything on :root at 0.23.1 except chart and presence colours. */
const tokenNames = Object.keys(baselineVars(':root')).filter(
  (n) => !n.startsWith('--chart-') && !n.startsWith('--status-')
)

const read = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim()

function corners(el: Element): string[] {
  const s = getComputedStyle(el)
  return [
    s.borderTopLeftRadius,
    s.borderTopRightRadius,
    s.borderBottomRightRadius,
    s.borderBottomLeftRadius,
  ]
}

describe('AC-21: styles.css then themes/violet.css resolves the 0.23.1 defaults', () => {
  it('on :root — every ThemeTokens variable, --chart-1 and --chart-3', () => {
    expect(tokenNames).toHaveLength(THEME_TOKEN_COUNT)
    const b = baselineVars(':root')
    for (const name of [...tokenNames, '--chart-1', '--chart-3']) {
      expect(read(root, name), name).toBe(b[name])
    }
    // The remaining chart / presence colours were never changed.
    for (const name of Object.keys(b)) expect(read(root, name), name).toBe(b[name])
  })

  it('under .dark — every variable equals what 0.23.1 resolved there', () => {
    render(<div className="dark" data-testid="dark" />)
    const dark = screen.getByTestId('dark')
    const b = { ...baselineVars(':root'), ...baselineVars('.dark') }
    for (const name of Object.keys(b)) {
      expect(read(dark, name), name).toBe(b[name])
    }
    expect(read(dark, '--primary')).toBe('250 100% 67%')
    expect(read(dark, '--radius')).toBe('0.5rem')
  })

  it('paints the 0.23.1 primary button colour', () => {
    render(<Button>Save</Button>)
    // hsl(250 100% 65%)
    expect(getComputedStyle(screen.getByRole('button', { name: 'Save' })).backgroundColor).toBe(
      'rgb(106, 77, 255)'
    )
  })
})

describe('AC-10: with violet.css the AC-08 list has its 0.23.1 corners', () => {
  it('Button sm/md/icon 6px, lg 8px, Input 6px, Select 6px, Card 8px, Checkbox 4px, SegmentedControl option 4px, Kbd 4px, InlineCode 4px', () => {
    render(
      <>
        <Button size="sm">B-sm</Button>
        <Button size="md">B-md</Button>
        <Button size="lg">B-lg</Button>
        <Button size="icon" aria-label="B-icon">
          x
        </Button>
        <Input aria-label="Name" />
        <Select aria-label="Pick" options={[{ value: 'a', label: 'A' }]} />
        <Card data-testid="card">Body</Card>
        <Checkbox id="agree" />
        <SegmentedControl
          defaultValue="day"
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
          ]}
        />
        <Kbd data-testid="kbd">K</Kbd>
        <InlineCode data-testid="code">id</InlineCode>
      </>
    )
    // 0.23.1: rounded-lg = 8px, rounded-md = 8px - 2px, rounded-sm = 8px - 4px,
    // bare `rounded` = 0.25rem (classes read from the v0.23.1 component source).
    const expected: [string, Element, number][] = [
      ['Button sm (rounded-md)', screen.getByRole('button', { name: 'B-sm' }), 6],
      ['Button md (rounded-md)', screen.getByRole('button', { name: 'B-md' }), 6],
      ['Button lg (rounded-lg)', screen.getByRole('button', { name: 'B-lg' }), 8],
      ['Button icon (rounded-md)', screen.getByRole('button', { name: 'B-icon' }), 6],
      ['Input (rounded-md)', screen.getByRole('textbox', { name: 'Name' }), 6],
      ['Select (rounded-md)', screen.getByRole('combobox', { name: 'Pick' }), 6],
      ['Card (rounded-lg)', screen.getByTestId('card'), 8],
      ['Checkbox box (rounded)', document.querySelector('label[for="agree"]')!, 4],
      ['SegmentedControl option (rounded-sm)', screen.getByRole('radio', { name: 'Day' }), 4],
      ['Kbd (rounded)', screen.getByTestId('kbd'), 4],
      ['InlineCode (rounded)', screen.getByTestId('code'), 4],
    ]
    for (const [name, el, px] of expected) {
      expect(corners(el), name).toEqual(Array(4).fill(`${px}px`))
    }
  })
})

describe('violet.css `.dark { --radius: 0.5rem }` (Design 3.2 / AC-22) — side effect', () => {
  function overrideRootRadius(value: string) {
    const style = document.createElement('style')
    style.id = 'consumer-override'
    style.textContent = `:root { --radius: ${value}; }`
    document.head.appendChild(style) // after violet.css
  }

  it('dark class on <html>: a :root-only --radius override placed after violet.css still wins', () => {
    overrideRootRadius('1rem')
    root.classList.add('dark')
    try {
      // `:root` and `.dark` match the same element with equal specificity; the
      // later rule (the consumer's) wins.
      expect(read(root, '--radius')).toBe('1rem')
    } finally {
      root.classList.remove('dark')
    }
  })

  it('dark class on a descendant: --radius reads 0.5rem there, but rounded-lg/md do NOT move', () => {
    overrideRootRadius('1rem')
    render(
      <>
        <div className="rounded-lg" data-testid="light-lg" />
        <div className="dark" data-testid="dark">
          <div className="rounded-lg" data-testid="dark-lg" />
          <div className="rounded-md" data-testid="dark-md" />
          <div style={{ borderRadius: 'var(--radius)' }} data-testid="dark-raw" />
        </div>
      </>
    )
    expect(corners(screen.getByTestId('light-lg'))[0]).toBe('16px')
    expect(read(screen.getByTestId('dark'), '--radius')).toBe('0.5rem')
    // The header of violet.css, ThemeSystem.mdx and MIGRATION.md say rounded-lg
    // "goes back to 8px" here. It does not: --radius-lg is `var(--radius)`
    // resolved on :root and inherited, exactly like --radius-md / --radius-sm.
    expect(corners(screen.getByTestId('dark-lg'))[0]).toBe('16px')
    expect(corners(screen.getByTestId('dark-md'))[0]).toBe('14px')
    // Only a direct var(--radius) in consumer CSS sees violet.css's 0.5rem.
    expect(corners(screen.getByTestId('dark-raw'))[0]).toBe('8px')
  })

  it('overriding --radius on a nested element changes none of rounded-lg / md / sm', () => {
    render(
      <div style={{ ['--radius' as string]: '20px' }}>
        <div className="rounded-lg" data-testid="lg" />
        <div className="rounded-md" data-testid="md" />
        <div className="rounded-sm" data-testid="sm" />
      </div>
    )
    // Docs (DESIGN.md / ThemeSystem.mdx / MIGRATION.md) say "only rounded-lg changes".
    expect(corners(screen.getByTestId('lg'))[0]).toBe('8px')
    expect(corners(screen.getByTestId('md'))[0]).toBe('6px')
    expect(corners(screen.getByTestId('sm'))[0]).toBe('4px')
  })
})
