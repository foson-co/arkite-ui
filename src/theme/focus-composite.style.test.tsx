import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Alert } from '../components/alert/Alert'
import { Calendar } from '../components/calendar/Calendar'
import { DataTable } from '../components/data-table/DataTable'
import { DatePicker } from '../components/date-picker/DatePicker'
import { DateRangePicker } from '../components/date-picker/DateRangePicker'
import { Drawer } from '../components/drawer/Drawer'
import { FileUploadButton } from '../components/file-upload/FileUpload'
import { Modal } from '../components/modal/Modal'
import { AnimatedDrawer } from '../components/motion/AnimatedDrawer'
import { AnimatedModal } from '../components/motion/AnimatedModal'
import { PageHeader } from '../components/page-header/PageHeader'
import { Pagination } from '../components/pagination/Pagination'
import { SegmentedControl } from '../components/segmented-control/SegmentedControl'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/tabs/Tabs'
import { TenantSwitcher } from '../components/tenant-switcher/TenantSwitcher'
import { Tree } from '../components/tree/Tree'
import { channelDistance, resolveColor, tokenColor, type Rgb } from './__fixtures__/browser-color'
import {
  clickAndPark,
  parkPointer,
  readOutline,
  settle,
  tabTo,
  withForcedColors,
} from './__fixtures__/interaction'
import { PRESET_CASES, SurfaceBlock, resetTheme } from './__fixtures__/theme-matrix'

// The focus indicator of the composite components that share `utils/focus.ts`:
// tabs and segmented options, the close buttons of overlays, table and tree
// checkboxes, calendar days, the date pickers. Companion to
// focus.style.test.tsx, which covers buttons and form controls and holds the
// contrast matrix — the frame here is the same color and structure, so the
// matrix is not repeated.
//
// Every reading follows a real Tab key and is taken at once. Each frame is
// also checked against the boxes that could clip it: several of these sit
// inside a scroll container or a popup with `overflow: hidden`.

const DEFAULT_LIGHT = PRESET_CASES.find((themed) => themed.id === 'default light')!.tokens
const RING = tokenColor(DEFAULT_LIGHT.ring)
const RING_IN_SHADOW = RING.join(', ')
const noop = () => {}

const JAN_15 = new Date(2026, 0, 15)
const JAN = new Date(2026, 0, 1)
const ROWS = [
  { id: 1, name: 'Alpha', total: '120' },
  { id: 2, name: 'Beta', total: '80' },
]
const COLUMNS = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'total', header: 'Total' },
]
const NODES = [
  { key: 'docs', label: 'Docs', children: [{ key: 'guide', label: 'Guide' }] },
  { key: 'src', label: 'Source' },
]
const TENANTS = [
  { id: 'a', name: 'Acme' },
  { id: 'b', name: 'Globex' },
]
const SEGMENTS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]

const borderColor = (element: Element): Rgb =>
  resolveColor(getComputedStyle(element).borderTopColor).rgb

const dayButton = (day: number, within: ParentNode = document) =>
  Array.from(within.querySelectorAll<HTMLButtonElement>('button')).find(
    (button) => button.textContent === String(day)
  )!

/**
 * The nearest box that would cut into the frame drawn around `indicator`, or
 * null when the whole frame — offset plus width on every side — is painted.
 * A box clips when its `overflow` is not `visible`; the viewport always does.
 *
 * This is geometry, not pixels: it reads where the frame lies, it does not
 * sample a screenshot.
 */
function clippedBy(indicator: Element): Element | 'viewport' | null {
  const { width, offset } = readOutline(indicator)
  const reach = width + offset
  const rect = indicator.getBoundingClientRect()
  const frame = {
    left: rect.left - reach,
    top: rect.top - reach,
    right: rect.right + reach,
    bottom: rect.bottom + reach,
  }
  const slack = 0.5
  for (
    let box = indicator.parentElement;
    box && box !== document.body && box !== document.documentElement;
    box = box.parentElement
  ) {
    const style = getComputedStyle(box)
    const clipsX = style.overflowX !== 'visible'
    const clipsY = style.overflowY !== 'visible'
    if (!clipsX && !clipsY) continue
    const outer = box.getBoundingClientRect()
    const left = outer.left + box.clientLeft
    const top = outer.top + box.clientTop
    if (clipsX && (frame.left < left - slack || frame.right > left + box.clientWidth + slack)) {
      return box
    }
    if (clipsY && (frame.top < top - slack || frame.bottom > top + box.clientHeight + slack)) {
      return box
    }
  }
  const inViewport =
    frame.left >= -slack &&
    frame.top >= -slack &&
    frame.right <= window.innerWidth + slack &&
    frame.bottom <= window.innerHeight + slack
  return inViewport ? null : 'viewport'
}

/**
 * Resolve once `element` has stopped moving: an overlay slides or scales in,
 * and where its close button ends up is what the clipping check is about.
 * This waits for the panel, not for the frame — the frame is still read in
 * the same tick as the Tab that draws it.
 */
async function untilStill(element: Element): Promise<void> {
  const position = () => {
    const { left, top, width, height } = element.getBoundingClientRect()
    return [left, top, width, height].map((value) => value.toFixed(2)).join(' ')
  }
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))
  let last = position()
  let stillFrames = 0
  for (let frames = 0; frames < 240 && stillFrames < 6; frames++) {
    await nextFrame()
    const now = position()
    stillFrames = now === last ? stillFrames + 1 : 0
    last = now
  }
  if (stillFrames < 6) throw new Error('The element did not come to rest')
}

function expectFocusFrame(indicator: Element, offset: 0 | 2) {
  const outline = readOutline(indicator)
  expect(outline).toMatchObject({ style: 'solid', width: 2, offset, alpha: 1 })
  expect(outline.color).toEqual(RING)
  // Drawn as an outline, not as a ring-colored shadow that forced-colors drops.
  expect(getComputedStyle(indicator).boxShadow).not.toContain(RING_IN_SHADOW)
  expect(clippedBy(indicator)).toBeNull()
}

function expectNoFocusFrame(indicator: Element) {
  expect(readOutline(indicator).style).toBe('none')
  expect(getComputedStyle(indicator).boxShadow).not.toContain(RING_IN_SHADOW)
}

const tabs = (variant: 'default' | 'pills' | 'underline') => (
  <Tabs defaultValue="a" variant={variant}>
    <TabsList>
      <TabsTrigger value="a">Overview</TabsTrigger>
      <TabsTrigger value="b">Activity</TabsTrigger>
    </TabsList>
    <TabsContent value="a">Overview panel</TabsContent>
    <TabsContent value="b">Activity panel</TabsContent>
  </Tabs>
)

afterEach(() => {
  resetTheme()
})

describe('focus frame: structure, geometry and clipping', () => {
  interface Case {
    name: string
    ui: ReactElement
    /** The element Tab lands on; it draws its own frame. */
    focused: () => HTMLElement
    /** `outline-offset` in px: 2 stands clear of the element, 0 sits on its edge. */
    offset: 0 | 2
  }

  const cases: Case[] = [
    {
      name: 'TabsTrigger (default)',
      ui: tabs('default'),
      focused: () => screen.getByRole('tab', { name: 'Overview' }),
      offset: 0,
    },
    {
      name: 'TabsTrigger (pills)',
      ui: tabs('pills'),
      focused: () => screen.getByRole('tab', { name: 'Overview' }),
      offset: 0,
    },
    {
      name: 'TabsTrigger (underline)',
      ui: tabs('underline'),
      focused: () => screen.getByRole('tab', { name: 'Overview' }),
      offset: 0,
    },
    {
      name: 'TabsContent',
      ui: tabs('default'),
      focused: () => screen.getByRole('tabpanel'),
      offset: 0,
    },
    {
      name: 'SegmentedControl option',
      ui: <SegmentedControl defaultValue="week" options={SEGMENTS} />,
      focused: () => screen.getByRole('radio', { name: 'Day' }),
      offset: 0,
    },
    {
      name: 'PageHeader back button',
      ui: <PageHeader title="Orders" onBack={noop} />,
      focused: () => screen.getAllByRole('button')[0],
      offset: 2,
    },
    {
      name: 'Alert close button',
      ui: (
        <Alert title="Saved" dismissible onClose={noop}>
          Changes are live.
        </Alert>
      ),
      focused: () => screen.getByRole('button'),
      offset: 2,
    },
    {
      name: 'Pagination page size',
      ui: (
        <Pagination
          currentPage={2}
          totalPages={5}
          onPageChange={noop}
          showPageSize
          pageSize={10}
          onPageSizeChange={noop}
        />
      ),
      focused: () => screen.getByRole('combobox'),
      offset: 0,
    },
    {
      name: 'DataTable page size',
      ui: <DataTable data={ROWS} columns={COLUMNS} getRowKey={(row) => row.id} pagination />,
      focused: () => screen.getByRole('combobox'),
      offset: 0,
    },
    {
      name: 'DataTable header checkbox',
      ui: <DataTable data={ROWS} columns={COLUMNS} getRowKey={(row) => row.id} selectable />,
      focused: () => screen.getAllByRole('checkbox')[0],
      offset: 2,
    },
    {
      name: 'DataTable row checkbox',
      ui: <DataTable data={ROWS} columns={COLUMNS} getRowKey={(row) => row.id} selectable />,
      focused: () => screen.getAllByRole('checkbox')[1],
      offset: 2,
    },
    {
      // Since 0.27 the check box is visual only; the checkable tree item is
      // the Tab stop and draws the frame (0.27-structure AC-40).
      name: 'Tree item (checkable)',
      ui: <Tree data={NODES} checkable defaultExpandedKeys={['docs']} />,
      focused: () => screen.getAllByRole('treeitem')[0],
      offset: 0,
    },
    {
      name: 'Calendar day',
      ui: <Calendar value={JAN_15} month={JAN} />,
      focused: () => dayButton(15),
      offset: 0,
    },
    {
      name: 'DatePicker input',
      ui: <DatePicker aria-label="Due" open={false} />,
      focused: () => screen.getByRole('textbox'),
      offset: 0,
    },
    {
      name: 'DatePicker clear button',
      ui: <DatePicker aria-label="Due" defaultValue={JAN_15} open={false} />,
      focused: () => screen.getByRole('button', { name: /clear/i }),
      offset: 0,
    },
    {
      name: 'DateRangePicker calendar trigger',
      ui: <DateRangePicker variant="calendar" />,
      focused: () => screen.getByTestId('calendar-trigger'),
      offset: 0,
    },
    {
      name: 'FileUploadButton',
      ui: <FileUploadButton />,
      focused: () => screen.getByRole('button'),
      offset: 2,
    },
  ]

  it.each(cases)(
    '$name: 2px solid opaque ring-colored outline, at once, unclipped',
    async ({ ui, focused, offset }) => {
      render(<SurfaceBlock surface="background">{ui}</SurfaceBlock>)
      const target = focused()
      expect(readOutline(target).style).toBe('none')

      await tabTo(target, { limit: 45 })
      expectFocusFrame(target, offset)
    }
  )

  it('Alert close button is fully opaque while focused', async () => {
    // `opacity` applies to the outline too: at the resting 70% the frame would
    // be painted translucent whatever `outline-color` says.
    render(
      <Alert title="Saved" dismissible onClose={noop}>
        Changes are live.
      </Alert>
    )
    const close = screen.getByRole('button')
    expect(getComputedStyle(close).opacity).toBe('0.7')
    await tabTo(close)
    expect(getComputedStyle(close).opacity).toBe('1')
  })

  it('a tab reached with an arrow key is framed at once', async () => {
    render(<SurfaceBlock surface="background">{tabs('default')}</SurfaceBlock>)
    await tabTo(screen.getByRole('tab', { name: 'Overview' }))
    await userEvent.keyboard('{ArrowRight}')
    const next = screen.getByRole('tab', { name: 'Activity' })
    expect(document.activeElement).toBe(next)
    expectFocusFrame(next, 0)
    expectNoFocusFrame(screen.getByRole('tab', { name: 'Overview' }))
  })
})

describe('focus frame: inside overlays', () => {
  // The close button sits in the corner of a panel; the day cells and the
  // tenant search sit inside a popup. None of the boxes around them may cut
  // the frame.
  const overlays: { name: string; ui: ReactElement }[] = [
    {
      name: 'Modal',
      ui: (
        <Modal open onClose={noop} title="Edit order">
          <button type="button">Inside</button>
        </Modal>
      ),
    },
    {
      name: 'Drawer',
      ui: (
        <Drawer open onClose={noop} title="Edit order">
          <button type="button">Inside</button>
        </Drawer>
      ),
    },
    {
      name: 'AnimatedModal',
      ui: (
        <AnimatedModal open onClose={noop} title="Edit order">
          <button type="button">Inside</button>
        </AnimatedModal>
      ),
    },
    {
      name: 'AnimatedDrawer',
      ui: (
        <AnimatedDrawer open onClose={noop} title="Edit order">
          <button type="button">Inside</button>
        </AnimatedDrawer>
      ),
    },
  ]

  it.each(overlays)('$name close button', async ({ ui }) => {
    render(ui)
    const dialog = await screen.findByRole('dialog')
    const close = Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent !== 'Inside'
    )!
    await untilStill(close)
    await tabTo(close)
    expectFocusFrame(close, 2)
  })

  it('DatePicker day inside the popup', async () => {
    render(
      <SurfaceBlock surface="background">
        <DatePicker aria-label="Due" defaultValue={JAN_15} defaultOpen />
      </SurfaceBlock>
    )
    const day = dayButton(15, screen.getByRole('dialog'))
    await tabTo(day, { limit: 45 })
    expectFocusFrame(day, 0)
  })

  it('DateRangePicker day inside the popup', async () => {
    render(
      <SurfaceBlock surface="background">
        <DateRangePicker defaultValue={{ start: JAN_15, end: null }} />
      </SurfaceBlock>
    )
    const [start] = screen.getAllByRole('textbox')
    await tabTo(start)
    const day = dayButton(15)
    await tabTo(day, { limit: 45 })
    expectFocusFrame(day, 0)
  })

  it('TenantSwitcher search inside the popup', async () => {
    render(
      <SurfaceBlock surface="background">
        <TenantSwitcher tenants={TENANTS} value={TENANTS[0]} onChange={noop} />
      </SurfaceBlock>
    )
    await tabTo(screen.getAllByRole('button')[0])
    await userEvent.keyboard('{Enter}')
    const search = await screen.findByRole('textbox')
    if (document.activeElement !== search) await tabTo(search)
    expect(search.matches(':focus-visible')).toBe(true)
    expectFocusFrame(search, 0)
  })
})

describe('focus frame: only for keyboard focus', () => {
  // Split by group: one test clicking every control serially ran 4–21 s
  // depending on the CI runner and timed out on a slow one (MR !25).
  const expectPointerClicksDrawNoFrame = async (controls: Element[]) => {
    for (const control of controls) {
      await clickAndPark(control)
      expect(document.activeElement).toBe(control)
      expectNoFocusFrame(control)
    }
  }

  it('a pointer click on a button-like control draws no frame', async () => {
    render(
      <SurfaceBlock surface="background">
        <PageHeader title="Orders" onBack={noop} />
        <Alert title="Saved" dismissible onClose={noop} />
        <SegmentedControl defaultValue="week" options={SEGMENTS} />
        {tabs('default')}
        <Calendar value={JAN_15} month={JAN} />
      </SurfaceBlock>
    )
    await expectPointerClicksDrawNoFrame([
      screen.getByRole('button', { name: /back/i }),
      screen.getByRole('button', { name: 'Dismiss' }),
      // Each of the next three becomes the selected one when clicked; selected
      // is a fill, not a frame.
      screen.getByRole('radio', { name: 'Day' }),
      screen.getByRole('tab', { name: 'Activity' }),
      dayButton(20),
    ])
  })

  it('a pointer click on a DataTable checkbox draws no frame', async () => {
    render(
      <SurfaceBlock surface="background">
        <DataTable data={ROWS} columns={COLUMNS} getRowKey={(row) => row.id} selectable />
      </SurfaceBlock>
    )
    await expectPointerClicksDrawNoFrame(screen.getAllByRole('checkbox'))
  })

  it('a pointer click on a Tree check box draws no frame on its tree item', async () => {
    render(
      <SurfaceBlock surface="background">
        <Tree data={NODES} checkable />
      </SurfaceBlock>
    )
    // The check box is a visual-only span (0.27-structure D9): the click
    // focuses the tree item around it, which must not draw the keyboard frame.
    for (const item of screen.getAllByRole('treeitem')) {
      await clickAndPark(item.children[1])
      expect(document.activeElement).toBe(item)
      expectNoFocusFrame(item)
    }
  })

  it('a pointer click on an overlay close button draws no frame', async () => {
    render(
      <Modal open onClose={noop} title="Edit order">
        Body
      </Modal>
    )
    const close = screen.getByRole('dialog').querySelector('button')!
    // The backdrop takes every pointer event outside the panel, so the pointer
    // cannot be parked until the modal is gone: move it onto the title instead.
    await userEvent.click(close)
    await userEvent.hover(screen.getByRole('heading'))
    expect(document.activeElement).toBe(close)
    expectNoFocusFrame(close)
    cleanup()
    await parkPointer()
  })

  it('a pointer click on a date picker day draws no frame', async () => {
    render(
      <SurfaceBlock surface="background">
        <DatePicker aria-label="Due" defaultValue={JAN_15} open onOpenChange={noop} />
      </SurfaceBlock>
    )
    const day = dayButton(20, screen.getByRole('dialog'))
    await clickAndPark(day)
    expectNoFocusFrame(dayButton(20, screen.getByRole('dialog')))
  })

  it('a pointer click on a date field draws the same frame as Tab', async () => {
    render(
      <SurfaceBlock surface="background">
        <DatePicker aria-label="Due" open={false} />
      </SurfaceBlock>
    )
    const field = screen.getByRole('textbox')
    await clickAndPark(field)
    expectFocusFrame(field, 0)
  })

  // A native <select> is a text-input-like control here: Chromium matches
  // :focus-visible after a pointer click on it, so it is framed (Proposal
  // AC-04, appendix A.6). The rule is "framed if and only if :focus-visible".
  it.each([
    {
      name: 'Pagination page size',
      ui: (
        <Pagination
          currentPage={2}
          totalPages={5}
          onPageChange={noop}
          showPageSize
          pageSize={10}
          onPageSizeChange={noop}
        />
      ),
    },
    {
      name: 'DataTable page size',
      ui: <DataTable data={ROWS} columns={COLUMNS} getRowKey={(row) => row.id} pagination />,
    },
  ])('a pointer click on the $name <select> frames it as :focus-visible', async ({ ui }) => {
    render(<SurfaceBlock surface="background">{ui}</SurfaceBlock>)
    const select = screen.getByRole('combobox')
    await clickAndPark(select)
    // Close the native list; focus stays on the select.
    await userEvent.keyboard('{Escape}')
    expect(document.activeElement).toBe(select)
    expect(select.matches(':focus-visible')).toBe(true)
    expectFocusFrame(select, 0)
  })
})

describe('focus frame: error state of the date fields', () => {
  // The frame stays in the ring color; the error is the destructive border.
  // The frame is read at once; the border only after the field's color
  // transition has settled, since straight after focus it still shows the
  // destructive border of the field at rest.
  const expectErrorFrame = async (field: Element) => {
    const outline = readOutline(field)
    expect(outline).toMatchObject({ style: 'solid', width: 2, offset: 0, alpha: 1 })
    expect(outline.color).toEqual(RING)
    await settle(field)
    expect(borderColor(field)).toEqual(tokenColor(DEFAULT_LIGHT.destructive))
    expect(getComputedStyle(field).boxShadow).toBe('none')
  }

  it('DatePicker', async () => {
    render(
      <SurfaceBlock surface="background">
        <DatePicker aria-label="Due" error open={false} />
      </SurfaceBlock>
    )
    const field = screen.getByRole('textbox')
    await tabTo(field)
    await expectErrorFrame(field)
  })

  it('DateRangePicker, both fields', async () => {
    render(
      <SurfaceBlock surface="background">
        <DateRangePicker error />
      </SurfaceBlock>
    )
    const [start, end] = screen.getAllByRole('textbox')
    await tabTo(start)
    await expectErrorFrame(start)
    await userEvent.keyboard('{Escape}')
    end.focus()
    await expectErrorFrame(end)
  })

  it('DateRangePicker calendar trigger', async () => {
    render(
      <SurfaceBlock surface="background">
        <DateRangePicker variant="calendar" error />
      </SurfaceBlock>
    )
    const trigger = screen.getByTestId('calendar-trigger')
    await tabTo(trigger)
    await expectErrorFrame(trigger)
  })
})

describe('DateRangePicker: the field being edited', () => {
  it('keeps the frame on the active field while focus is in the calendar', async () => {
    render(
      <SurfaceBlock surface="background">
        <DateRangePicker defaultValue={{ start: JAN_15, end: null }} />
      </SurfaceBlock>
    )
    const [start, end] = screen.getAllByRole('textbox')
    expectNoFocusFrame(start)
    expectNoFocusFrame(end)

    await tabTo(start)
    expectFocusFrame(start, 0)
    expectNoFocusFrame(end)

    // Tab order runs through the end field before it reaches the calendar, so
    // by the time focus is on a day the end field is the one being edited.
    await tabTo(end)
    await tabTo(dayButton(15), { limit: 45 })
    expect(document.activeElement).not.toBe(end)
    // Same structure as the focus frame of a text field, held by state.
    expectFocusFrame(end, 0)
    expectNoFocusFrame(start)
  })

  it('frames the calendar trigger while its calendar is open', async () => {
    render(
      <SurfaceBlock surface="background">
        <DateRangePicker variant="calendar" />
      </SurfaceBlock>
    )
    const trigger = screen.getByTestId('calendar-trigger')
    expectNoFocusFrame(trigger)
    await clickAndPark(trigger)
    expectFocusFrame(trigger, 0)
    await clickAndPark(trigger)
    // Closed again; the click itself is not keyboard focus.
    expectNoFocusFrame(trigger)
  })
})

describe('focus frame: forced colors', () => {
  it('keeps a solid 2px outline when the system repaints colors', async () => {
    render(
      <SurfaceBlock surface="background">
        {tabs('default')}
        <SegmentedControl defaultValue="week" options={SEGMENTS} />
        <Alert title="Saved" dismissible onClose={noop} />
        <Calendar value={JAN_15} month={JAN} />
        <DataTable data={ROWS} columns={COLUMNS} getRowKey={(row) => row.id} selectable />
        <DatePicker aria-label="Due" defaultValue={JAN_15} open={false} />
      </SurfaceBlock>
    )
    const targets = [
      screen.getByRole('tab', { name: 'Overview' }),
      screen.getByRole('radio', { name: 'Day' }),
      screen.getByRole('button', { name: 'Dismiss' }),
      dayButton(15),
      screen.getAllByRole('checkbox')[0],
      screen.getByRole('textbox'),
      screen.getByRole('button', { name: /clear/i }),
    ]
    await withForcedColors(async () => {
      for (const target of targets) {
        await tabTo(target, { limit: 60 })
        const outline = readOutline(target)
        expect(outline.style).toBe('solid')
        expect(outline.width).toBeGreaterThanOrEqual(2)
      }
    })
  })

  it('keeps the frame on an overlay close button and on the active range field', async () => {
    render(
      <>
        <DateRangePicker variant="calendar" open onOpenChange={noop} />
        <Modal open onClose={noop} title="Edit order">
          <button type="button">Inside</button>
        </Modal>
      </>
    )
    const close = Array.from(
      screen.getByRole('dialog', { name: 'Edit order' }).querySelectorAll('button')
    ).find((button) => button.textContent !== 'Inside')!
    await withForcedColors(async () => {
      await tabTo(close)
      for (const framed of [close, screen.getByTestId('calendar-trigger')]) {
        const outline = readOutline(framed)
        expect(outline.style).toBe('solid')
        expect(outline.width).toBeGreaterThanOrEqual(2)
      }
    })
  })
})

describe('elements once left on the browser default outline', () => {
  // 0.24.0 left these on the browser outline (interaction-signals D7); since
  // 0.25.0 they draw the library frame (contrast-focus #15).
  it('Tree row and DataTable sort button', async () => {
    render(
      <SurfaceBlock surface="background">
        <Tree data={NODES} />
        <DataTable data={ROWS} columns={COLUMNS} getRowKey={(row) => row.id} />
      </SurfaceBlock>
    )
    const row = screen.getAllByRole('treeitem')[0]
    const sort = screen.getByRole('button', { name: /name/i })
    for (const target of [row, sort]) {
      await tabTo(target)
      const outline = readOutline(target)
      expect(outline).toMatchObject({ style: 'solid', width: 2, alpha: 1 })
      expect(channelDistance(outline.color, RING)).toBeLessThanOrEqual(1)
    }
  })
})
