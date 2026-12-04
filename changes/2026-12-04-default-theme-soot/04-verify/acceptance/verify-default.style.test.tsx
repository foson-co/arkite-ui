/**
 * Independent acceptance tests (verifier, round 01) — default theme, real
 * Chromium, real stylesheet. AC-07, 08, 09, 12, 13, 14, 15, 16, plus the
 * dark-mode half of AC-01.
 *
 * Not part of the product test suite. To run, see ./README.md: this file is
 * copied to src/__verify__/ (the `style-browser` project only picks up
 * `src/**\/*.style.test.tsx`) together with the published 0.23.1 stylesheet
 * as `baseline-index-0.23.1.css`, run, and removed again.
 *
 * "Baseline" values are computed by the browser from the text of the 0.23.1
 * stylesheet taken from the npm tarball — not from the repo's fixtures.
 */
import { createRef } from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { afterEach, describe, expect, it } from 'vitest'
import { Avatar } from '../components/avatar'
import { Button } from '../components/button'
import { Card } from '../components/card'
import { Checkbox } from '../components/checkbox'
import { Combobox } from '../components/combobox'
import { CommandDialog, CommandInput, CommandList } from '../components/command-palette'
import { DatePicker } from '../components/date-picker'
import { Drawer } from '../components/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu'
import { InlineCode } from '../components/inline-code'
import { Input } from '../components/input'
import { Kbd } from '../components/kbd'
import { Modal } from '../components/modal'
import { Popover, PopoverContent, PopoverTrigger } from '../components/popover'
import { SegmentedControl } from '../components/segmented-control'
import { Select } from '../components/select'
import { SheetSelect } from '../components/sheet-select'
import { StatCard } from '../components/stat'
import { StatusDot } from '../components/status-dot'
import { Tabs, TabsList, TabsTrigger } from '../components/tabs'
import { Toast } from '../components/toast'
import { Toggle } from '../components/toggle'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/tooltip'
import { ViewToggle } from '../components/view-toggle'
import baselineCss from './baseline-index-0.23.1.css?raw'

const root = document.documentElement

afterEach(() => {
  root.style.removeProperty('--radius')
})

function corners(el: Element): string[] {
  const s = getComputedStyle(el)
  return [
    s.borderTopLeftRadius,
    s.borderTopRightRadius,
    s.borderBottomRightRadius,
    s.borderBottomLeftRadius,
  ]
}

/** The shadow a 0.23.1 `--shadow-*` definition computes to, via an inline style. */
function baselineShadow(token: string): string {
  const m = baselineCss.match(new RegExp(`--shadow-${token}:\\s*([^;]+);`))
  if (!m) throw new Error(`0.23.1 stylesheet has no --shadow-${token}`)
  const probe = document.createElement('div')
  probe.style.boxShadow = m[1].replace(/\s+/g, ' ').trim()
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).boxShadow
  probe.remove()
  if (computed === 'none') throw new Error(`--shadow-${token} computed to none`)
  return computed
}

/** Computed box-shadow without Tailwind's transparent zero-size filler layers. */
function painted(el: Element | null): string {
  if (!el) throw new Error('element not found')
  const value = getComputedStyle(el).boxShadow
  if (value === 'none') return 'none'
  const layers = value
    .split(/,\s*(?![^(]*\))/)
    .map((l) => l.trim())
    .filter((l) => !/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px( inset)?$/.test(l))
  return layers.length ? layers.join(', ') : 'none'
}

describe('AC-01 (dark half): --radius under .dark', () => {
  it('resolves to 0.125rem in both modes, and .dark does not re-declare it', () => {
    render(<div className="dark" data-testid="dark" />)
    const read = (el: Element) => getComputedStyle(el).getPropertyValue('--radius').trim()
    expect(read(root)).toBe('0.125rem')
    expect(read(screen.getByTestId('dark'))).toBe('0.125rem')
    // A consumer overriding --radius on :root keeps it under a nested .dark.
    root.style.setProperty('--radius', '1rem')
    expect(read(screen.getByTestId('dark'))).toBe('1rem')
  })
})

describe('AC-07 [property]: radius scale for any --radius in 0..32px', () => {
  it('lg = r, md = max(r-2, min(r,2)), sm = max(r-4, min(r,2)); ordered; old formula from 6px', () => {
    render(
      <>
        <div data-testid="lg" className="rounded-lg" />
        <div data-testid="md" className="rounded-md" />
        <div data-testid="sm" className="rounded-sm" />
      </>
    )
    const px = (id: string) => {
      const c = corners(screen.getByTestId(id))
      expect(new Set(c).size).toBe(1)
      return parseFloat(c[0])
    }
    const arb = fc.oneof(
      fc.integer({ min: 0, max: 3200 }).map((h) => ({ css: `${h / 100}px`, r: h / 100 })),
      fc.integer({ min: 0, max: 2000 }).map((m) => ({ css: `${m / 1000}rem`, r: (m / 1000) * 16 })),
      fc.constantFrom(0, 1, 1.99, 2, 2.01, 3.99, 4, 4.01, 5.99, 6, 6.01, 8, 32).map((r) => ({
        css: `${r}px`,
        r,
      }))
    )
    fc.assert(
      fc.property(arb, ({ css, r }) => {
        root.style.setProperty('--radius', css)
        const lg = px('lg')
        const md = px('md')
        const sm = px('sm')
        expect(lg).toBeCloseTo(r, 2)
        expect(md).toBeCloseTo(Math.max(r - 2, Math.min(r, 2)), 2)
        expect(sm).toBeCloseTo(Math.max(r - 4, Math.min(r, 2)), 2)
        expect(sm).toBeGreaterThanOrEqual(0)
        expect(sm).toBeLessThanOrEqual(md + 1e-6)
        expect(md).toBeLessThanOrEqual(lg + 1e-6)
        if (r >= 6) {
          expect(md).toBeCloseTo(r - 2, 2)
          expect(sm).toBeCloseTo(r - 4, 2)
        }
      }),
      { numRuns: 600 }
    )
  })
})

describe('AC-08: every listed element has four 2px corners in the default theme', () => {
  it('Button sm/md/lg/icon, Input, Select, Card, Checkbox box, SegmentedControl option, Kbd, InlineCode', () => {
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
    const els: Record<string, Element> = {
      'Button sm': screen.getByRole('button', { name: 'B-sm' }),
      'Button md': screen.getByRole('button', { name: 'B-md' }),
      'Button lg': screen.getByRole('button', { name: 'B-lg' }),
      'Button icon': screen.getByRole('button', { name: 'B-icon' }),
      Input: screen.getByRole('textbox', { name: 'Name' }),
      Select: screen.getByRole('combobox', { name: 'Pick' }),
      Card: screen.getByTestId('card'),
      'Checkbox box': document.querySelector('label[for="agree"]')!,
      'SegmentedControl selected': screen.getByRole('radio', { name: 'Day' }),
      'SegmentedControl unselected': screen.getByRole('radio', { name: 'Week' }),
      Kbd: screen.getByTestId('kbd'),
      InlineCode: screen.getByTestId('code'),
    }
    for (const [name, el] of Object.entries(els)) {
      expect(corners(el), name).toEqual(['2px', '2px', '2px', '2px'])
    }
  })
})

describe('AC-09: shapes that do not follow --radius', () => {
  it('Avatar circle, Toggle track and thumb, pills trigger, StatusDot stay fully round', () => {
    render(
      <>
        <Avatar variant="circle" fallback="Ada Byron" />
        <Toggle aria-label="Notify" />
        <Tabs defaultValue="a" variant="pills">
          <TabsList>
            <TabsTrigger value="a">One</TabsTrigger>
            <TabsTrigger value="b">Two</TabsTrigger>
          </TabsList>
        </Tabs>
        <StatusDot status="online" data-testid="dot" />
      </>
    )
    const sw = screen.getByRole('switch')
    const els: Record<string, Element> = {
      Avatar: screen.getByText('AB').parentElement!,
      'Toggle track': sw.closest('label')!,
      'Toggle thumb': sw.nextElementSibling!,
      'pills trigger': screen.getByRole('tab', { name: 'One' }),
      StatusDot: screen.getByTestId('dot'),
    }
    for (const [name, el] of Object.entries(els)) {
      const box = el.getBoundingClientRect()
      for (const c of corners(el)) {
        // Fully round: the radius is at least half the shorter side.
        expect(parseFloat(c), name).toBeGreaterThanOrEqual(Math.min(box.width, box.height) / 2)
        expect(parseFloat(c), name).toBeGreaterThan(1000)
      }
    }
  })

  it('SheetSelect bottom panel keeps 16px top corners', async () => {
    render(
      <SheetSelect
        aria-label="Sheet"
        defaultOpen
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ]}
      />
    )
    const listbox = await screen.findByRole('listbox')
    const found: string[][] = []
    for (let el = listbox.parentElement; el && el !== document.body; el = el.parentElement) {
      found.push(corners(el))
    }
    expect(found).toContainEqual(['16px', '16px', '0px', '0px'])
  })
})

describe('AC-12 / AC-13 / AC-14: Card', () => {
  it('AC-12: no shadow, 1px solid border in --border on all four sides', () => {
    render(<Card data-testid="card">Body</Card>)
    const s = getComputedStyle(screen.getByTestId('card'))
    expect(s.boxShadow).toBe('none')
    const probe = document.createElement('div')
    probe.style.color = `hsl(${getComputedStyle(root).getPropertyValue('--border')})`
    document.body.appendChild(probe)
    const border = getComputedStyle(probe).color
    probe.remove()
    expect(border).toBe('rgb(225, 222, 219)') // hsl(35 10% 87%), Appendix A
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      expect(s[`border${side}Width`], side).toBe('1px')
      expect(s[`border${side}Style`], side).toBe('solid')
      expect(s[`border${side}Color`], side).toBe(border)
    }
  })

  it('AC-12 in dark mode (dark class on <html>): border follows the dark --border', () => {
    root.classList.add('dark')
    try {
      render(<Card data-testid="card">Body</Card>)
      const s = getComputedStyle(screen.getByTestId('card'))
      expect(s.boxShadow).toBe('none')
      expect(s.borderTopColor).toBe('rgb(55, 50, 47)') // hsl(24 7% 20%)
      expect(s.borderTopWidth).toBe('1px')
      expect(s.backgroundColor).toBe('rgb(30, 28, 26)') // --card: hsl(24 7% 11%)
    } finally {
      root.classList.remove('dark')
    }
  })

  it.each(['sm', 'md', 'lg'] as const)('AC-13: shadow="%s" equals the 0.23.1 shadow', (shadow) => {
    render(
      <Card shadow={shadow} data-testid="card">
        Body
      </Card>
    )
    expect(painted(screen.getByTestId('card'))).toBe(baselineShadow(shadow))
  })

  it('AC-13: shadow="none" is none; bordered={false} has no border', () => {
    render(
      <>
        <Card shadow="none" data-testid="none">
          Body
        </Card>
        <Card bordered={false} data-testid="plain">
          Body
        </Card>
      </>
    )
    expect(getComputedStyle(screen.getByTestId('none')).boxShadow).toBe('none')
    const s = getComputedStyle(screen.getByTestId('plain'))
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      expect(s[`border${side}Width`], side).toBe('0px')
    }
  })

  it('AC-14: onClick / hoverable cards carry the hover shadow-md rule, and it really applies on hover', async () => {
    render(
      <>
        <Card hoverable data-testid="hoverable">
          Body
        </Card>
        <Card onClick={() => {}} data-testid="clickable">
          Body
        </Card>
        <Card data-testid="static">Body</Card>
      </>
    )
    for (const id of ['hoverable', 'clickable']) {
      expect(screen.getByTestId(id).className.split(/\s+/), id).toContain('hover:shadow-md')
    }
    expect(screen.getByTestId('static').className).not.toMatch(/shadow/)
    // The compiled stylesheet has a :hover rule for that class with the md shadow.
    const rules: string[] = []
    const walk = (list: CSSRuleList) => {
      for (const rule of Array.from(list)) {
        if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules?.length) {
          walk((rule as CSSGroupingRule).cssRules)
        }
        if (rule instanceof CSSStyleRule && rule.selectorText.includes('hover\\:shadow-md')) {
          rules.push(rule.cssText)
        }
      }
    }
    for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules)
    expect(rules.join('\n')).toMatch(/:hover/)
    expect(rules.join('\n')).toMatch(/--tw-shadow:/)
  })
})

describe('AC-15: floating surfaces keep the 0.23.1 shadow', () => {
  it('Popover (lg)', () => {
    render(
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="surface">Body</PopoverContent>
      </Popover>
    )
    expect(painted(screen.getByTestId('surface'))).toBe(baselineShadow('lg'))
  })
  it('DropdownMenu (lg)', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="surface">
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    expect(painted(screen.getByTestId('surface'))).toBe(baselineShadow('lg'))
  })
  it('Combobox menu (lg)', async () => {
    const user = userEvent.setup()
    render(<Combobox options={[{ value: 'apple', label: 'Apple' }]} />)
    await user.click(screen.getByRole('combobox'))
    const option = await screen.findByText('Apple')
    // Whichever ancestor is the floating surface, exactly the lg shadow is on the path.
    const shadows: string[] = []
    for (let el: Element | null = option; el && el !== document.body; el = el.parentElement) {
      const p = painted(el)
      if (p !== 'none') shadows.push(p)
    }
    expect(shadows).toEqual([baselineShadow('lg')])
  })
  it('DatePicker panel (lg)', async () => {
    const user = userEvent.setup()
    render(<DatePicker />)
    await user.click(screen.getAllByRole('button')[0])
    expect(painted(await screen.findByRole('dialog'))).toBe(baselineShadow('lg'))
  })
  it('Modal (xl)', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Modal ref={ref} open onClose={() => {}} title="Title">
        Body
      </Modal>
    )
    expect(painted(ref.current)).toBe(baselineShadow('xl'))
  })
  it('Drawer (xl)', async () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Drawer ref={ref} open onClose={() => {}}>
        Body
      </Drawer>
    )
    await waitFor(() => expect(ref.current).not.toBeNull())
    expect(painted(ref.current)).toBe(baselineShadow('xl'))
  })
  it('Toast (lg)', () => {
    render(<Toast id="t" title="Saved" duration={0} onClose={() => {}} />)
    expect(painted(screen.getByRole('alert'))).toBe(baselineShadow('lg'))
  })
  it('Tooltip (md)', () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Hover</TooltipTrigger>
          <TooltipContent data-testid="surface">Hint</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
    expect(painted(screen.getByTestId('surface'))).toBe(baselineShadow('md'))
  })
  it('CommandPalette (2xl)', () => {
    render(
      <CommandDialog open onClose={() => {}}>
        <CommandInput placeholder="Search" />
        <CommandList />
      </CommandDialog>
    )
    const shadows = Array.from(screen.getByRole('dialog').querySelectorAll('*'))
      .concat(screen.getByRole('dialog'))
      .map((el) => painted(el))
      .filter((p) => p !== 'none')
    expect(shadows).toContain(baselineShadow('2xl'))
  })
})

describe('AC-16: shadows outside Card are unchanged', () => {
  it('consumer shadow-xs / shadow-sm', () => {
    render(
      <>
        <div className="shadow-xs" data-testid="xs" />
        <div className="shadow-sm" data-testid="sm" />
      </>
    )
    expect(painted(screen.getByTestId('xs'))).toBe(baselineShadow('xs'))
    expect(painted(screen.getByTestId('sm'))).toBe(baselineShadow('sm'))
  })
  it('Button primary / destructive, Tabs default, SegmentedControl, ViewToggle, Toggle thumb, Kbd', () => {
    render(
      <>
        <Button variant="primary">Save</Button>
        <Button variant="destructive">Delete</Button>
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">First</TabsTrigger>
            <TabsTrigger value="b">Second</TabsTrigger>
          </TabsList>
        </Tabs>
        <SegmentedControl
          defaultValue="day"
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
          ]}
        />
        <div data-testid="view-toggle">
          <ViewToggle value="table" onChange={() => {}} />
        </div>
        <Toggle aria-label="Notify" />
        <Kbd data-testid="kbd">K</Kbd>
      </>
    )
    const sm = baselineShadow('sm')
    expect(painted(screen.getByRole('button', { name: 'Save' }))).toBe(sm)
    expect(painted(screen.getByRole('button', { name: 'Delete' }))).toBe(sm)
    expect(painted(screen.getByRole('tab', { name: 'First' }))).toBe(sm)
    expect(painted(screen.getByRole('tab', { name: 'Second' }))).toBe('none')
    expect(painted(screen.getByRole('radio', { name: 'Day' }))).toBe(sm)
    expect(painted(screen.getByRole('radio', { name: 'Week' }))).toBe('none')
    const view = within(screen.getByTestId('view-toggle'))
    expect(painted(view.getByRole('radio', { checked: true }))).toBe(sm)
    expect(painted(view.getAllByRole('radio', { checked: false })[0])).toBe('none')
    expect(painted(screen.getByRole('switch').nextElementSibling)).toBe(sm)
    expect(painted(screen.getByTestId('kbd'))).toBe(baselineShadow('xs'))
  })
  it.each(['default', 'bordered', 'filled'] as const)('StatCard %s has no shadow', (variant) => {
    render(<StatCard variant={variant} label="Revenue" value="1,204" data-testid="stat" />)
    expect(getComputedStyle(screen.getByTestId('stat')).boxShadow).toBe('none')
  })
})
