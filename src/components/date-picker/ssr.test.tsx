// @vitest-environment node
import { renderToString } from 'react-dom/server'
import type { ReactElement } from 'react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { Alert } from '../alert'
import { Combobox } from '../combobox'
import { CommandDialog } from '../command-palette'
import { FilterBarGroup } from '../filter-bar'
import { LoadingOverlay } from '../loading-overlay'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { TenantSwitcher } from '../tenant-switcher'
import { ToastContainer } from '../toast'
import { AnimatedToastContainer } from '../motion/AnimatedToast'
import { DatePicker } from './DatePicker'
import { DateRangePicker } from './DateRangePicker'

// Server rendering of the components the a11y-remaining change touched
// (round-01 observation 1). React prints "useLayoutEffect does nothing on the
// server" through console.error for every instance that calls it directly;
// these must use the isomorphic helper instead, so the log stays clean.

afterEach(() => {
  vi.restoreAllMocks()
})

const cases: [string, ReactElement][] = [
  ['DatePicker', <DatePicker key="dp" aria-label="Due" />],
  ['DatePicker, open', <DatePicker key="dpo" aria-label="Due" defaultOpen />],
  ['DateRangePicker', <DateRangePicker key="drp" />],
  ['DateRangePicker calendar', <DateRangePicker key="drpc" variant="calendar" />],
  ['Alert', <Alert key="a" title="Saved" dismissible />],
  ['ToastContainer', <ToastContainer key="t" />],
  ['AnimatedToastContainer', <AnimatedToastContainer key="at" />],
  [
    'CommandDialog',
    <CommandDialog key="cd" open>
      x
    </CommandDialog>,
  ],
  ['TenantSwitcher', <TenantSwitcher key="ts" tenants={[{ id: '1', name: 'Acme' }]} />],
  // api-extensions round-01 F1 / F2: Combobox, and the id-only trigger naming.
  [
    'TenantSwitcher, id',
    <TenantSwitcher key="tsi" id="ts" tenants={[{ id: '1', name: 'Acme' }]} />,
  ],
  ['DateRangePicker calendar, id', <DateRangePicker key="drpi" variant="calendar" id="p" />],
  // popup-name-portal-ssr AC-07: the open calendar popup's name on the server.
  [
    'DateRangePicker calendar, aria-label, open',
    <DateRangePicker key="drpao" variant="calendar" aria-label="住宿" defaultOpen />,
  ],
  [
    'DateRangePicker calendar, <label for>, open',
    <div key="drplo">
      <label htmlFor="p">統計期間</label>
      <DateRangePicker variant="calendar" id="p" defaultOpen />
    </div>,
  ],
  ['Combobox', <Combobox key="cb" options={[{ value: 'tw', label: '台灣' }]} value="tw" />],
  [
    'Combobox, id, open',
    <Combobox key="cbo" id="c" options={[{ value: 'tw', label: '台灣' }]} defaultOpen />,
  ],
  ['LoadingOverlay', <LoadingOverlay key="lo" open />],
  [
    'FilterBarGroup',
    <FilterBarGroup key="fg" label="Period">
      x
    </FilterBarGroup>,
  ],
  [
    'Popover',
    <Popover key="p">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>Body</PopoverContent>
    </Popover>,
  ],
]

describe('server rendering (a11y-remaining round-01 observation 1)', () => {
  it('runs without a DOM', () => {
    expect(typeof window).toBe('undefined')
  })

  it.each(cases)('%s renders to a string with no console.error', (_, element) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    renderToString(element)
    expect(error).not.toHaveBeenCalled()
  })
})
