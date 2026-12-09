import { createRef } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { Button } from '../components/button'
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
import { Kbd } from '../components/kbd'
import { Modal } from '../components/modal'
import { Popover, PopoverContent, PopoverTrigger } from '../components/popover'
import { SegmentedControl } from '../components/segmented-control'
import { StatCard } from '../components/stat'
import { Tabs, TabsList, TabsTrigger } from '../components/tabs'
import { Toast } from '../components/toast'
import { Toggle } from '../components/toggle'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/tooltip'
import { ViewToggle } from '../components/view-toggle'
import { baselineShadow, paintedShadow, type ShadowToken } from './__fixtures__/computed-shadow'

// The default theme layers cards with a border instead of a shadow. That is a
// change to one default prop on Card — the shadow tokens themselves, the
// floating surfaces, and the controls that use a shadow to mark the selected
// option are all meant to look exactly as they did in v0.23.1. This file is
// the guard against the easy mistake: "fixing" card shadows by editing
// `--shadow-sm`, which would also flatten everything below.
//
// Expected values are computed by the browser from the v0.23.1 definitions in
// the frozen fixture, never from the current stylesheet.

function expectShadow(element: Element | null, token: ShadowToken) {
  expect(element).not.toBeNull()
  const expected = baselineShadow(token)
  expect(expected).not.toBe('none')
  expect(paintedShadow(element as Element)).toBe(expected)
}

describe('floating surfaces keep their shadow', () => {
  it('Popover', () => {
    render(
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="surface">Body</PopoverContent>
      </Popover>
    )
    expectShadow(screen.getByTestId('surface'), 'lg')
  })

  it('DropdownMenu', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="surface">
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    expectShadow(screen.getByTestId('surface'), 'lg')
  })

  it('Combobox menu', async () => {
    const user = userEvent.setup()
    render(<Combobox options={[{ value: 'apple', label: 'Apple' }]} />)
    await user.click(screen.getByRole('combobox'))
    const option = await screen.findByText('Apple')
    expectShadow(option.closest('[data-radix-popper-content-wrapper] > *'), 'lg')
  })

  it('DatePicker panel', async () => {
    const user = userEvent.setup()
    render(<DatePicker />)
    await user.click(screen.getAllByRole('button')[0])
    expectShadow(await screen.findByRole('dialog'), 'lg')
  })

  it('Modal', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Modal ref={ref} open onClose={() => {}} title="Title">
        Body
      </Modal>
    )
    expectShadow(ref.current, 'xl')
  })

  it('Drawer', async () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Drawer ref={ref} open onClose={() => {}}>
        Body
      </Drawer>
    )
    // The drawer mounts one effect after `open` turns true.
    await waitFor(() => expect(ref.current).not.toBeNull())
    expectShadow(ref.current, 'xl')
  })

  it('Toast', () => {
    render(<Toast id="t" title="Saved" duration={0} onClose={() => {}} />)
    expectShadow(screen.getByRole('status'), 'lg')
  })

  it('Tooltip', () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Hover</TooltipTrigger>
          <TooltipContent data-testid="surface">Hint</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
    expectShadow(screen.getByTestId('surface'), 'md')
  })

  it('CommandPalette', () => {
    render(
      <CommandDialog open onClose={() => {}}>
        <CommandInput placeholder="Search" />
        <CommandList />
      </CommandDialog>
    )
    expectShadow(screen.getByRole('dialog').querySelector('[cmdk-root]'), '2xl')
  })
})

describe('shadows outside Card are unchanged', () => {
  it('shadow-xs and shadow-sm written by a consumer', () => {
    render(
      <>
        <div className="shadow-xs" data-testid="xs" />
        <div className="shadow-sm" data-testid="sm" />
      </>
    )
    expectShadow(screen.getByTestId('xs'), 'xs')
    expectShadow(screen.getByTestId('sm'), 'sm')
  })

  it.each(['primary', 'destructive'] as const)('Button %s', (variant) => {
    render(<Button variant={variant}>Save</Button>)
    expectShadow(screen.getByRole('button', { name: 'Save' }), 'sm')
  })

  it('Tabs default variant: the selected trigger', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">First</TabsTrigger>
          <TabsTrigger value="b">Second</TabsTrigger>
        </TabsList>
      </Tabs>
    )
    expectShadow(screen.getByRole('tab', { name: 'First' }), 'sm')
    expect(paintedShadow(screen.getByRole('tab', { name: 'Second' }))).toBe('none')
  })

  it('SegmentedControl: the selected option', () => {
    render(
      <SegmentedControl
        defaultValue="day"
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
        ]}
      />
    )
    expectShadow(screen.getByRole('radio', { name: 'Day' }), 'sm')
    expect(paintedShadow(screen.getByRole('radio', { name: 'Week' }))).toBe('none')
  })

  it('ViewToggle: the selected option', () => {
    render(<ViewToggle value="table" onChange={() => {}} />)
    expectShadow(screen.getByRole('radio', { checked: true }), 'sm')
    expect(paintedShadow(screen.getByRole('radio', { checked: false }))).toBe('none')
  })

  it('Toggle: the thumb', () => {
    render(<Toggle aria-label="Notifications" />)
    expectShadow(screen.getByRole('switch').nextElementSibling, 'sm')
  })

  it('Kbd', () => {
    render(<Kbd data-testid="kbd">K</Kbd>)
    expectShadow(screen.getByTestId('kbd'), 'xs')
  })

  it.each(['default', 'bordered', 'filled'] as const)(
    'StatCard %s never had a shadow',
    (variant) => {
      render(<StatCard variant={variant} label="Revenue" value="1,204" data-testid="stat" />)
      expect(getComputedStyle(screen.getByTestId('stat')).boxShadow).toBe('none')
    }
  )
})
