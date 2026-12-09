import { act, fireEvent, render, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import { useState, type ReactElement } from 'react'
import { DatePicker } from '../components/date-picker/DatePicker'
import { DateRangePicker, type DateRangeValue } from '../components/date-picker/DateRangePicker'
import { Combobox } from '../components/combobox'
import { FormControl, FormField } from '../components/form'
import { Modal } from '../components/modal/Modal'
import { Drawer } from '../components/drawer'
import { AnimatedDrawer, AnimatedModal } from '../components/motion'
import { ConfirmDialog, DeleteConfirmDialog } from '../components/confirm-dialog'
import { LocaleProvider, zhTW } from '../locale'

// popup-name-portal-ssr Verify (round-01): the scenarios behind the AC-08 and
// AC-24 baseline constants. The same module rendered `e58f2fc` (v0.26.0, the
// spec's baseline) to produce `popup-name-portal-ssr-e58f2fc.json`, and the
// acceptance tests render it again on the commit under test. Keep the
// scenarios and the JSON in step: changing a scenario needs a re-capture on
// `e58f2fc` (see 04-verify/round-01 for the procedure).

/** Fixed "now" so the calendar's today marker does not depend on the run date. */
export const NOW = new Date(2026, 11, 9, 12, 0, 0)
export const RANGE: DateRangeValue = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }

// ---------------------------------------------------------------------------
// Serialisation: attributes sorted, useId values renamed by first appearance
// (React 18 `:r5:`, React 19.0–19.1 `«r5»`, React 19.2+ `_r_5_`).

const USE_ID = /:r[0-9a-z]+:|«r[0-9a-z]+»|_r_[0-9a-z]+_/g

export interface SerializeOptions {
  /** Drop `style` attributes (framer-motion writes in-flight values there). */
  dropStyle?: boolean
  /** Elements to leave out entirely. */
  skip?: (el: Element) => boolean
  /** Attributes to leave out for one element. */
  dropAttrs?: (el: Element) => string[]
}

export function serialize(root: Node, options: SerializeOptions = {}): string {
  const raw = walk(root, options)
  const seen = new Map<string, string>()
  return raw.replace(USE_ID, (id) => {
    if (!seen.has(id)) seen.set(id, `:id${seen.size}:`)
    return seen.get(id)!
  })
}

function walk(node: Node, options: SerializeOptions): string {
  if (node.nodeType === 3)
    return (node.textContent ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
  if (node.nodeType !== 1) return ''
  const el = node as Element
  if (options.skip?.(el)) return ''
  const dropped = new Set(options.dropAttrs?.(el) ?? [])
  if (options.dropStyle) dropped.add('style')
  const attrs = [...el.attributes]
    .filter((a) => !dropped.has(a.name))
    .map((a) => `${a.name}="${a.value.replace(/"/g, '&quot;')}"`)
    .sort()
  const tag = el.tagName.toLowerCase()
  const children = [...el.childNodes].map((c) => walk(c, options)).join('')
  return `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}>${children}</${tag}>`
}

// ---------------------------------------------------------------------------
// AC-08: DateRangePicker / DatePicker / Combobox DOM

const zhOverride = { dateRangePicker: { selectRange: '挑選期間' } }

/** Whole-container snapshots. Calendar popups here have no field name source. */
export const rangeDomScenarios: Record<string, () => ReactElement> = {
  'calendar, no source, value, open': () => (
    <DateRangePicker variant="calendar" value={RANGE} defaultOpen />
  ),
  'calendar, no source, empty, open': () => <DateRangePicker variant="calendar" defaultOpen />,
  'calendar, id only, open': () => (
    <DateRangePicker variant="calendar" id="p" value={RANGE} defaultOpen />
  ),
  'calendar, FormField without label, open': () => (
    <FormField>
      <FormControl>
        <DateRangePicker variant="calendar" value={RANGE} defaultOpen />
      </FormControl>
    </FormField>
  ),
  'calendar, no source, zh-TW, open': () => (
    <LocaleProvider locale={zhTW}>
      <DateRangePicker variant="calendar" value={RANGE} defaultOpen />
    </LocaleProvider>
  ),
  'calendar, no source, selectRange override, open': () => (
    <LocaleProvider locale={zhOverride}>
      <DateRangePicker variant="calendar" defaultOpen />
    </LocaleProvider>
  ),
  'calendar, no source, error + describedby, open': () => (
    <>
      <p id="hint">hint</p>
      <DateRangePicker
        variant="calendar"
        value={RANGE}
        error
        errorMessage="bad"
        aria-describedby="hint"
        defaultOpen
      />
    </>
  ),
  'input, plain': () => <DateRangePicker value={RANGE} />,
  'input, open': () => <DateRangePicker value={RANGE} defaultOpen />,
  'input, id + aria-label, open': () => (
    <DateRangePicker id="r" aria-label="期間" value={RANGE} defaultOpen />
  ),
  'input, FormField label': () => (
    <FormField label="統計期間" required>
      <FormControl>
        <DateRangePicker value={RANGE} />
      </FormControl>
    </FormField>
  ),
  'DatePicker, aria-label, open': () => (
    <DatePicker aria-label="到期日" value={new Date(2026, 11, 9)} defaultOpen />
  ),
  'DatePicker, FormField label, open': () => (
    <FormField label="到期日" required>
      <FormControl>
        <DatePicker value={new Date(2026, 11, 9)} defaultOpen />
      </FormControl>
    </FormField>
  ),
  'Combobox, label for, open': () => (
    <>
      <label htmlFor="c">國家</label>
      <Combobox id="c" options={[{ value: 'tw', label: '台灣' }]} value="tw" defaultOpen />
    </>
  ),
  'Combobox, aria-label': () => (
    <Combobox aria-label="國家" options={[{ value: 'tw', label: '台灣' }]} value="tw" />
  ),
}

/**
 * Trigger-only snapshots of the calendar variant, for every naming source,
 * closed and open: the trigger's attributes must not depend on the popup
 * naming change.
 */
export const triggerScenarios: Record<string, (open: boolean) => ReactElement> = {
  '<label for>': (open) => (
    <>
      <label htmlFor="period">統計期間</label>
      <DateRangePicker variant="calendar" id="period" value={RANGE} defaultOpen={open} />
    </>
  ),
  'FormField label required + error': (open) => (
    <FormField label="統計期間" required errorMessage="必填">
      <FormControl>
        <DateRangePicker variant="calendar" value={RANGE} defaultOpen={open} />
      </FormControl>
    </FormField>
  ),
  'aria-labelledby': (open) => (
    <>
      <span id="ext">外部標籤</span>
      <DateRangePicker variant="calendar" aria-labelledby="ext" value={RANGE} defaultOpen={open} />
    </>
  ),
  'aria-label + describedby + invalid': (open) => (
    <>
      <p id="hint">hint</p>
      <DateRangePicker
        variant="calendar"
        aria-label="住宿"
        aria-describedby="hint"
        aria-invalid
        defaultOpen={open}
      />
    </>
  ),
  'id only': (open) => (
    <DateRangePicker variant="calendar" id="p" value={RANGE} defaultOpen={open} />
  ),
  none: (open) => <DateRangePicker variant="calendar" defaultOpen={open} />,
}

export function renderSnapshot(el: ReactElement): string {
  const { container } = render(el)
  return serialize(container)
}

export function triggerSnapshot(el: ReactElement): string {
  const { container } = render(el)
  return serialize(container.querySelector('[data-testid="calendar-trigger"]')!)
}

// ---------------------------------------------------------------------------
// AC-08: calendar behaviour trace (selection, callbacks, clear, today, months,
// outside click). With a field name source the popup's own naming (its
// aria-label / aria-labelledby and the two hidden name spans) is the intended
// change, so it is left out of the trace; without one nothing is left out.

const fmt = (d: Date | null | undefined) =>
  d ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : String(d)

const isNameSpan = (el: Element) =>
  el.tagName === 'SPAN' &&
  el.hasAttribute('hidden') &&
  el.hasAttribute('title') &&
  el.parentElement?.getAttribute('data-testid') === 'calendar-popover'

export async function calendarBehaviourTrace(withLabel: boolean): Promise<string[]> {
  const log: string[] = []
  function Harness() {
    const [value, setValue] = useState<DateRangeValue>(RANGE)
    return (
      <div>
        <button type="button" data-testid="outside">
          outside
        </button>
        {withLabel && <label htmlFor="period">統計期間</label>}
        <DateRangePicker
          variant="calendar"
          id={withLabel ? 'period' : undefined}
          value={value}
          onChange={(r) => {
            log.push(`onChange ${fmt(r.start)} ${fmt(r.end)}`)
            setValue(r)
          }}
          onStartChange={(d) => log.push(`onStartChange ${fmt(d)}`)}
          onEndChange={(d) => log.push(`onEndChange ${fmt(d)}`)}
          onOpenChange={(o) => log.push(`onOpenChange ${o}`)}
          onClear={() => log.push('onClear')}
        />
      </div>
    )
  }
  const { container } = render(<Harness />)
  const options: SerializeOptions = withLabel
    ? {
        skip: isNameSpan,
        dropAttrs: (el) =>
          el.getAttribute('data-testid') === 'calendar-popover'
            ? ['aria-label', 'aria-labelledby']
            : [],
      }
    : {}
  const snap = (step: string) => log.push(`${step}: ${serialize(container, options)}`)
  const trigger = () => screen.getByTestId('calendar-trigger')
  const popover = () => screen.getByTestId('calendar-popover')

  snap('initial')
  fireEvent.click(trigger())
  snap('opened')
  fireEvent.click(within(popover()).getByRole('button', { name: 'Previous month' }))
  snap('previous month')
  fireEvent.click(within(popover()).getByRole('button', { name: 'Next month' }))
  fireEvent.click(within(popover()).getByRole('button', { name: 'Next month' }))
  snap('next month x2')
  const days = () => within(popover()).getAllByRole('button', { name: '3' })
  fireEvent.click(days()[0])
  snap('start picked')
  fireEvent.mouseEnter(within(popover()).getAllByRole('button', { name: '10' })[0])
  snap('hover end')
  fireEvent.click(within(popover()).getAllByRole('button', { name: '12' })[0])
  snap('end picked (closes)')
  fireEvent.click(trigger())
  fireEvent.click(within(popover()).getByRole('button', { name: 'Clear dates' }))
  snap('cleared')
  fireEvent.click(within(popover()).getByRole('button', { name: 'Today' }))
  snap('today as start')
  fireEvent.mouseDown(screen.getByTestId('outside'))
  snap('outside click')
  fireEvent.click(trigger())
  fireEvent.click(trigger())
  snap('toggled open and closed')
  await act(async () => {})
  return log
}

// ---------------------------------------------------------------------------
// AC-24: dialog family, open, client-rendered

const body = (
  <>
    <input aria-label="first-field" />
    <button type="button">inner</button>
  </>
)

export const dialogScenarios: Record<string, () => ReactElement> = {
  Modal: () => (
    <Modal
      open
      onClose={() => {}}
      title="Title"
      description="Desc"
      footer={<button type="button">OK</button>}
    >
      {body}
    </Modal>
  ),
  'Modal, keepMounted': () => (
    <Modal open onClose={() => {}} title="Title" keepMounted>
      {body}
    </Modal>
  ),
  Drawer: () => (
    <Drawer
      open
      onClose={() => {}}
      title="Title"
      description="Desc"
      footer={<button type="button">OK</button>}
    >
      {body}
    </Drawer>
  ),
  AnimatedModal: () => (
    <AnimatedModal
      open
      onClose={() => {}}
      title="Title"
      description="Desc"
      footer={<button type="button">OK</button>}
    >
      {body}
    </AnimatedModal>
  ),
  'AnimatedModal, keepMounted': () => (
    <AnimatedModal open onClose={() => {}} title="Title" keepMounted>
      {body}
    </AnimatedModal>
  ),
  AnimatedDrawer: () => (
    <AnimatedDrawer
      open
      onClose={() => {}}
      title="Title"
      description="Desc"
      footer={<button type="button">OK</button>}
    >
      {body}
    </AnimatedDrawer>
  ),
  'AnimatedDrawer, keepMounted': () => (
    <AnimatedDrawer open onClose={() => {}} title="Title" keepMounted>
      {body}
    </AnimatedDrawer>
  ),
  ConfirmDialog: () => (
    <ConfirmDialog
      open
      onClose={() => {}}
      onConfirm={() => {}}
      title="Sure?"
      description="Really"
    />
  ),
  DeleteConfirmDialog: () => (
    <DeleteConfirmDialog open onClose={() => {}} onConfirm={() => {}} itemName="this user" />
  ),
}

/** The portalled dialog(s): `document.body` minus the RTL container, after effects and two frames. */
export async function dialogSnapshot(el: ReactElement): Promise<string> {
  const { container } = render(el)
  await act(async () => {
    await new Promise((r) => setTimeout(r, 60))
  })
  const wrapper = document.createElement('div')
  for (const child of document.body.children) {
    if (child !== container) wrapper.appendChild(child.cloneNode(true))
  }
  return serialize(wrapper, { dropStyle: true })
}

// ---------------------------------------------------------------------------
// AC-20 / AC-21: the dialog family x open x keepMounted x content space

export type DialogKind =
  | 'Modal'
  | 'Drawer'
  | 'AnimatedModal'
  | 'AnimatedDrawer'
  | 'ConfirmDialog'
  | 'DeleteConfirmDialog'

export interface DialogCombo {
  kind: DialogKind
  open: boolean
  /** `undefined` = prop not given; the ConfirmDialog family has no keepMounted. */
  keepMounted: boolean | undefined
  title: boolean
  description: boolean
  footer: boolean
}

export const CONFIRM_KINDS: DialogKind[] = ['ConfirmDialog', 'DeleteConfirmDialog']

export const dialogComboArb: fc.Arbitrary<DialogCombo> = fc
  .record({
    kind: fc.constantFrom<DialogKind>(
      'Modal',
      'Drawer',
      'AnimatedModal',
      'AnimatedDrawer',
      'ConfirmDialog',
      'DeleteConfirmDialog'
    ),
    open: fc.boolean(),
    keepMounted: fc.constantFrom(true, false, undefined),
    title: fc.boolean(),
    description: fc.boolean(),
    footer: fc.boolean(),
  })
  .map((c) =>
    CONFIRM_KINDS.includes(c.kind) ? { ...c, keepMounted: undefined, footer: false } : c
  )

/** Every combination with full content, for enumerated (named) cases. */
export function allDialogCombos(): DialogCombo[] {
  const all: DialogCombo[] = []
  for (const kind of ['Modal', 'Drawer', 'AnimatedModal', 'AnimatedDrawer'] as DialogKind[])
    for (const open of [true, false])
      for (const keepMounted of [true, false, undefined])
        all.push({ kind, open, keepMounted, title: true, description: true, footer: true })
  for (const kind of CONFIRM_KINDS)
    for (const open of [true, false])
      all.push({
        kind,
        open,
        keepMounted: undefined,
        title: true,
        description: true,
        footer: false,
      })
  return all
}

export const BODY_MARKER = 'DIALOG-BODY-CONTENT'
export const TITLE = 'Dialog title'
/** ConfirmDialog requires a title; used when the combination has none. */
export const CONFIRM_FALLBACK_TITLE = 'Confirm'

export const dialogRole = (kind: DialogKind) =>
  CONFIRM_KINDS.includes(kind) ? 'alertdialog' : 'dialog'

/** Expected accessible name when open: the title (DeleteConfirmDialog: its preset). */
export function expectedDialogName(c: DialogCombo, deleteTitle: string): string | undefined {
  if (c.kind === 'ConfirmDialog') return c.title ? TITLE : CONFIRM_FALLBACK_TITLE
  if (c.kind === 'DeleteConfirmDialog') return c.title ? TITLE : deleteTitle
  return c.title ? TITLE : undefined
}

export function dialogElement(
  c: DialogCombo,
  handlers: { onClose?: () => void } = {}
): ReactElement {
  const onClose = handlers.onClose ?? (() => {})
  const content = <input aria-label="body-field" defaultValue={BODY_MARKER} />
  const common = {
    open: c.open,
    onClose,
    title: c.title ? TITLE : undefined,
    description: c.description ? 'Dialog description' : undefined,
  }
  const footer = c.footer ? <button type="button">Footer action</button> : undefined
  const km = c.keepMounted === undefined ? {} : { keepMounted: c.keepMounted }
  switch (c.kind) {
    case 'Modal':
      return (
        <Modal {...common} {...km} footer={footer}>
          {content}
        </Modal>
      )
    case 'Drawer':
      return (
        <Drawer {...common} {...km} footer={footer}>
          {content}
        </Drawer>
      )
    case 'AnimatedModal':
      return (
        <AnimatedModal {...common} {...km} footer={footer}>
          {content}
        </AnimatedModal>
      )
    case 'AnimatedDrawer':
      return (
        <AnimatedDrawer {...common} {...km} footer={footer}>
          {content}
        </AnimatedDrawer>
      )
    case 'ConfirmDialog':
      return (
        <ConfirmDialog
          open={c.open}
          onClose={onClose}
          onConfirm={() => {}}
          title={c.title ? TITLE : CONFIRM_FALLBACK_TITLE}
          description={common.description}
        />
      )
    case 'DeleteConfirmDialog':
      return (
        <DeleteConfirmDialog
          open={c.open}
          onClose={onClose}
          onConfirm={() => {}}
          title={c.title ? TITLE : undefined}
          description={common.description}
        />
      )
  }
}
