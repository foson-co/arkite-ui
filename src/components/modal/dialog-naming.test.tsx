import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { composeStories } from '@storybook/react-vite'
import fc from 'fast-check'
import { createRef, type ComponentType, type ReactNode, type Ref } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'
import { Drawer } from '../drawer/Drawer'
import { AnimatedModal } from '../motion/AnimatedModal'
import { AnimatedDrawer } from '../motion/AnimatedDrawer'
import { ConfirmDialog, DeleteConfirmDialog } from '../confirm-dialog/ConfirmDialog'
import { SheetSelect } from '../sheet-select/SheetSelect'
import { LocaleProvider, enUS, zhTW } from '../../locale'
import * as ModalStories from '../../stories/feedback/Modal.stories'
import * as DrawerStories from '../../stories/feedback/Drawer.stories'
import * as AnimatedModalStories from '../../stories/feedback/AnimatedModal.stories'
import * as AnimatedDrawerStories from '../../stories/feedback/AnimatedDrawer.stories'
import * as ConfirmDialogStories from '../../stories/feedback/ConfirmDialog.stories'
import * as SheetSelectStories from '../../stories/form/SheetSelect.stories'

// Acceptance suite for a11y-naming-click S1 (AC-01..AC-18), written by the
// verifier from the Proposal ACs, not from the implementation.

beforeAll(() => {
  // AnimatedModal / AnimatedDrawer read prefers-reduced-motion
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
})

type DialogProps = {
  open: boolean
  onClose: () => void
  ref?: Ref<HTMLDivElement>
  children?: ReactNode
  [key: string]: unknown
}

const family = [
  ['Modal', Modal],
  ['Drawer', Drawer],
  ['AnimatedModal', AnimatedModal],
  ['AnimatedDrawer', AnimatedDrawer],
] as unknown as [string, ComponentType<DialogProps>][]

// Property runs are slow under CI load; keep the run count modest, and stop
// fast-check well before the test timeout so an interrupted run can never
// leave DOM behind for the next test (each run also cleans up in `finally`).
const PROPERTY_TIMEOUT = 60_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 40_000, markInterruptAsFailure: true }

const SEMANTIC = ['aria-label', 'aria-labelledby', 'aria-describedby', 'role'] as const

/** The element with aria-modal="true" — the dialog element in Proposal 4 terms. */
function dialogElement(): HTMLElement {
  const all = document.querySelectorAll<HTMLElement>('[aria-modal="true"]')
  expect(all).toHaveLength(1)
  return all[0]
}

function tokens(el: Element, attr: string): string[] {
  return (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)
}

function expectAllIdrefsResolve(el: Element) {
  for (const attr of ['aria-labelledby', 'aria-describedby']) {
    for (const id of tokens(el, attr)) {
      expect(document.getElementById(id), `${attr} token "${id}"`).not.toBeNull()
    }
  }
}

describe('ConfirmDialog naming (AC-01..AC-05)', () => {
  it('AC-01: exactly one alertdialog, aria-modal, named by title; no role="dialog"', () => {
    render(<ConfirmDialog open onClose={() => {}} onConfirm={() => {}} title="刪除這筆資料？" />)
    const all = document.querySelectorAll('[role="alertdialog"]')
    expect(all).toHaveLength(1)
    expect(all[0]).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('alertdialog', { name: '刪除這筆資料？' })).toBe(all[0])
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('AC-02: description becomes the accessible description; none -> no aria-describedby', () => {
    const { unmount } = render(
      <ConfirmDialog
        open
        onClose={() => {}}
        onConfirm={() => {}}
        title="刪除這筆資料？"
        description="此動作無法復原"
      />
    )
    expect(screen.getByRole('alertdialog')).toHaveAccessibleDescription('此動作無法復原')
    unmount()
    render(<ConfirmDialog open onClose={() => {}} onConfirm={() => {}} title="刪除這筆資料？" />)
    expect(screen.getByRole('alertdialog')).not.toHaveAttribute('aria-describedby')
  })

  it('AC-03: ReactNode title/description yield their text content', () => {
    render(
      <ConfirmDialog
        open
        onClose={() => {}}
        onConfirm={() => {}}
        title={
          <>
            刪除 <strong>A</strong>？
          </>
        }
        description={
          <>
            此動作<em>無法</em>復原
          </>
        }
      />
    )
    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveAccessibleName('刪除 A？')
    expect(dialog).toHaveAccessibleDescription('此動作無法復原')
  })

  it.each([
    ['en', enUS],
    ['zh-TW', zhTW],
  ] as const)('AC-03: DeleteConfirmDialog name/description follow the %s locale', (_, locale) => {
    render(
      <LocaleProvider locale={locale}>
        <DeleteConfirmDialog open onClose={() => {}} onConfirm={() => {}} itemName="此使用者" />
      </LocaleProvider>
    )
    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveAccessibleName(locale.confirmDialog.deleteTitle('此使用者'))
    expect(dialog).toHaveAccessibleDescription(locale.confirmDialog.deleteDescription)
  })

  it(
    'AC-04 [property]: every variant/icon/description/loading/size is a named alertdialog with resolving IDREFs',
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom('default', 'destructive', 'warning' as const),
          fc.boolean(),
          fc.option(fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== '')),
          fc.boolean(),
          fc.constantFrom('sm', 'md', 'lg', 'xl', 'full' as const),
          fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== ''),
          (variant, withIcon, description, loading, size, title) => {
            try {
              render(
                <ConfirmDialog
                  open
                  onClose={() => {}}
                  onConfirm={() => {}}
                  variant={variant as 'default' | 'destructive' | 'warning'}
                  icon={withIcon ? <span>i</span> : undefined}
                  description={description ?? undefined}
                  loading={loading}
                  size={size as 'sm' | 'md' | 'lg' | 'xl' | 'full'}
                  title={title}
                />
              )
              const dialog = dialogElement()
              expect(dialog).toHaveAttribute('role', 'alertdialog')
              // accname collapses whitespace
              expect(dialog).toHaveAccessibleName(title.replace(/\s+/g, ' ').trim())
              expectAllIdrefsResolve(dialog)
              if (description == null) expect(dialog).not.toHaveAttribute('aria-describedby')
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 40, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it('AC-05 (unchanged): initial focus on cancel, className/ref on the panel', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <ConfirmDialog
        ref={ref}
        open
        onClose={() => {}}
        onConfirm={() => {}}
        title="T"
        className="my-panel"
      />
    )
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }))
    expect(ref.current).toHaveClass('my-panel')
    expect(ref.current).toHaveClass('bg-card')
    expect(ref.current).not.toBe(dialogElement())
    expect(dialogElement()).not.toHaveClass('my-panel')
  })

  it('AC-05 (unchanged): loading blocks Escape and backdrop close; confirm/cancel fire', async () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn()
    const { rerender } = render(
      <ConfirmDialog open onClose={onClose} onConfirm={onConfirm} title="T" loading />
    )
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(document.querySelector('[aria-hidden="true"].fixed')!)
    expect(onClose).not.toHaveBeenCalled()
    rerender(<ConfirmDialog open onClose={onClose} onConfirm={onConfirm} title="T" />)
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})

describe.each(family)('%s consumer naming attributes (AC-06..AC-13)', (_, Dialog) => {
  it('AC-06: aria-label without title lands on the dialog element only', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Dialog ref={ref} open onClose={() => {}} aria-label="設定">
        body
      </Dialog>
    )
    const dialog = dialogElement()
    expect(dialog).toHaveAttribute('aria-label', '設定')
    expect(dialog).toHaveAccessibleName('設定')
    expect(ref.current).not.toHaveAttribute('aria-label')
  })

  it.each([
    ['with title', { title: '標題' }],
    ['without title', {}],
  ])('AC-07: aria-labelledby="ext" replaces the internal id (%s)', (_label, extra) => {
    const ref = createRef<HTMLDivElement>()
    render(
      <>
        <span id="ext">外部名稱</span>
        <Dialog ref={ref} open onClose={() => {}} aria-labelledby="ext" {...extra}>
          body
        </Dialog>
      </>
    )
    const dialog = dialogElement()
    expect(dialog.getAttribute('aria-labelledby')).toBe('ext')
    expect(dialog).toHaveAccessibleName('外部名稱')
    expect(ref.current).not.toHaveAttribute('aria-labelledby')
  })

  it('AC-08: title + aria-label (no labelledby) -> aria-label wins, no aria-labelledby', () => {
    render(
      <Dialog open onClose={() => {}} title="標題" aria-label="設定">
        body
      </Dialog>
    )
    const dialog = dialogElement()
    expect(dialog).toHaveAttribute('aria-label', '設定')
    expect(dialog).not.toHaveAttribute('aria-labelledby')
    expect(dialog).toHaveAccessibleName('設定')
  })

  it('AC-09: aria-describedby merges as ["hint", <description id>]; without description ["hint"]', () => {
    const ref = createRef<HTMLDivElement>()
    const { unmount } = render(
      <>
        <p id="hint">提示</p>
        <Dialog
          ref={ref}
          open
          onClose={() => {}}
          title="T"
          description="說明"
          aria-describedby="hint"
        >
          body
        </Dialog>
      </>
    )
    const list = tokens(dialogElement(), 'aria-describedby')
    expect(list).toHaveLength(2)
    expect(list[0]).toBe('hint')
    expect(document.getElementById(list[1])).toHaveTextContent('說明')
    expect(ref.current).not.toHaveAttribute('aria-describedby')
    unmount()

    render(
      <>
        <p id="hint">提示</p>
        <Dialog open onClose={() => {}} title="T" aria-describedby="hint">
          body
        </Dialog>
      </>
    )
    expect(tokens(dialogElement(), 'aria-describedby')).toEqual(['hint'])
  })

  it('AC-09: a consumer token equal to nothing new is not duplicated', () => {
    render(
      <>
        <p id="hint">提示</p>
        <Dialog open onClose={() => {}} title="T" aria-describedby="hint hint">
          body
        </Dialog>
      </>
    )
    expect(tokens(dialogElement(), 'aria-describedby')).toEqual(['hint'])
  })

  it('AC-10: role override lands on the dialog element; default is dialog', () => {
    const ref = createRef<HTMLDivElement>()
    const { unmount } = render(
      <Dialog ref={ref} open onClose={() => {}} title="T" role="alertdialog">
        body
      </Dialog>
    )
    expect(dialogElement()).toHaveAttribute('role', 'alertdialog')
    expect(ref.current).not.toHaveAttribute('role')
    unmount()
    render(
      <Dialog open onClose={() => {}} title="T">
        body
      </Dialog>
    )
    expect(dialogElement()).toHaveAttribute('role', 'dialog')
  })

  it(
    'AC-11 [property]: IDREFs resolve, panel carries none of the four, named when a name source exists',
    () => {
      fc.assert(
        fc.property(
          fc.record({
            title: fc.boolean(),
            description: fc.boolean(),
            showCloseButton: fc.boolean(),
            ariaLabel: fc.boolean(),
            ariaLabelledBy: fc.boolean(),
            ariaDescribedBy: fc.boolean(),
            role: fc.option(fc.constantFrom('dialog', 'alertdialog')),
          }),
          (c) => {
            const ref = createRef<HTMLDivElement>()
            try {
              render(
                <>
                  <span id="ext-name">外部名稱</span>
                  <span id="ext-hint">外部提示</span>
                  <Dialog
                    ref={ref}
                    open
                    onClose={() => {}}
                    title={c.title ? '標題' : undefined}
                    description={c.description ? '說明' : undefined}
                    showCloseButton={c.showCloseButton}
                    aria-label={c.ariaLabel ? '設定' : undefined}
                    aria-labelledby={c.ariaLabelledBy ? 'ext-name' : undefined}
                    aria-describedby={c.ariaDescribedBy ? 'ext-hint' : undefined}
                    role={c.role ?? undefined}
                  >
                    body
                  </Dialog>
                </>
              )
              const dialog = dialogElement()
              // (1)
              expectAllIdrefsResolve(dialog)
              // (2)
              for (const attr of SEMANTIC) expect(ref.current).not.toHaveAttribute(attr)
              // (3)
              if (c.title || c.ariaLabel || c.ariaLabelledBy) {
                expect(dialog).toHaveAccessibleName(/\S/)
              }
              expect(dialog).toHaveAttribute('role', c.role ?? 'dialog')
              // description rendered => it is part of the description
              if (c.description) expect(dialog).toHaveAccessibleDescription(/說明/)
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 40, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it('AC-12: description only, no title, no close button -> visible in header and the description', () => {
    render(
      <Dialog open onClose={() => {}} description="說明" showCloseButton={false}>
        body
      </Dialog>
    )
    const text = screen.getByText('說明')
    // Not hidden by markup or CSS (framer-motion's opacity-0 start frame never
    // advances in jsdom, so opacity is not part of the check)
    for (let el: HTMLElement | null = text; el; el = el.parentElement) {
      expect(el).not.toHaveAttribute('hidden')
      expect(el).not.toHaveClass('sr-only')
      expect(getComputedStyle(el).display).not.toBe('none')
      expect(getComputedStyle(el).visibility).not.toBe('hidden')
    }
    expect(dialogElement()).toHaveAccessibleDescription('說明')
    // In the header, not the body: header is a sibling before the body region
    expect(text.closest('.border-b')).not.toBeNull()
  })

  it('AC-13 (unchanged): title -> labelledby points at the title; id/data-testid/style/onKeyDown/ref on the panel', () => {
    const ref = createRef<HTMLDivElement>()
    const onKeyDown = vi.fn()
    render(
      <Dialog
        ref={ref}
        open
        onClose={() => {}}
        title="標題"
        id="panel-id"
        data-testid="panel"
        style={{ outlineColor: 'red' }}
        onKeyDown={onKeyDown}
      >
        body
      </Dialog>
    )
    const dialog = dialogElement()
    const titleEl = document.getElementById(dialog.getAttribute('aria-labelledby')!)
    expect(titleEl).toHaveTextContent('標題')
    const panel = screen.getByTestId('panel')
    expect(panel).toBe(ref.current)
    expect(panel).toHaveAttribute('id', 'panel-id')
    expect(panel.style.outlineColor).toBe('red')
    expect(dialog).not.toHaveAttribute('data-testid')
    expect(dialog).not.toHaveAttribute('id', 'panel-id')
    fireEvent.keyDown(panel, { key: 'a' })
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })
})

describe('SheetSelect naming (AC-14..AC-16)', () => {
  const options = [
    { value: 'tp', label: '台北' },
    { value: 'tc', label: '台中' },
  ]

  it.each([
    ['string', '選擇 城市', '選擇 城市'],
    [
      'ReactNode',
      <span key="t">
        選擇 <b>城市</b>
      </span>,
      '選擇 城市',
    ],
  ] as const)(
    'AC-14: %s title names the sheet dialog and listbox via aria-labelledby',
    (_, title, name) => {
      render(<SheetSelect options={options} defaultOpen title={title} />)
      const dialog = screen.getByRole('dialog', { name })
      const listbox = screen.getByRole('listbox', { name })
      const headingId = dialog.getAttribute('aria-labelledby')!
      expect(headingId).toBeTruthy()
      expect(listbox.getAttribute('aria-labelledby')).toBe(headingId)
      expect(document.getElementById(headingId)).toHaveTextContent(name)
    }
  )

  it('AC-15 (1): no title, trigger aria-labelledby -> same ids', () => {
    render(
      <>
        <span id="lbl">城市</span>
        <SheetSelect options={options} defaultOpen aria-labelledby="lbl" aria-label="不該用" />
      </>
    )
    expect(screen.getByRole('dialog', { name: '城市' })).toHaveAttribute('aria-labelledby', 'lbl')
    expect(screen.getByRole('listbox', { name: '城市' })).toHaveAttribute('aria-labelledby', 'lbl')
  })

  it('AC-15 (2): no title, trigger aria-label -> same string', () => {
    render(<SheetSelect options={options} defaultOpen aria-label="城市" placeholder="不該用" />)
    expect(screen.getByRole('dialog', { name: '城市' })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name: '城市' })).toBeInTheDocument()
  })

  it('AC-15 (3): no title, no consumer name -> placeholder', () => {
    render(<SheetSelect options={options} defaultOpen placeholder="請選城市" />)
    expect(screen.getByRole('dialog', { name: '請選城市' })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name: '請選城市' })).toBeInTheDocument()
  })

  it.each([
    ['en', enUS],
    ['zh-TW', zhTW],
  ] as const)('AC-15 (4): nothing at all -> %s locale sheetSelect.placeholder', (_, locale) => {
    render(
      <LocaleProvider locale={locale}>
        <SheetSelect options={options} defaultOpen />
      </LocaleProvider>
    )
    const name = locale.sheetSelect.placeholder
    expect(name.trim()).not.toBe('')
    expect(screen.getByRole('dialog', { name })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name })).toBeInTheDocument()
  })

  // round-02: round-01 observation 3 — an empty placeholder (and an empty
  // consumer aria-label) must still fall through to a non-empty name.
  it.each([
    ['en', enUS],
    ['zh-TW', zhTW],
  ] as const)(
    'AC-15 (round-02): empty placeholder and empty aria-label -> %s locale placeholder',
    (_, locale) => {
      render(
        <LocaleProvider locale={locale}>
          <SheetSelect options={options} defaultOpen placeholder="" aria-label="" />
        </LocaleProvider>
      )
      const name = locale.sheetSelect.placeholder
      const dialog = screen.getByRole('dialog')
      const listbox = screen.getByRole('listbox')
      expect(dialog).toHaveAccessibleName(name)
      expect(listbox).toHaveAccessibleName(name)
      expect(dialog.getAttribute('aria-label')).not.toBe('')
    }
  )

  it('AC-16 (unchanged): trigger attributes, selection and classNames.sheet on the panel', async () => {
    const onChange = vi.fn()
    const onOpenChange = vi.fn()
    render(
      <>
        <p id="ext-help">help</p>
        <SheetSelect
          options={options}
          onChange={onChange}
          onOpenChange={onOpenChange}
          title="城市"
          error
          errorMessage="必填"
          aria-describedby="ext-help"
          classNames={{ sheet: 'my-sheet' }}
        />
      </>
    )
    const trigger = screen.getByRole('button', { name: /Select/ })
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(tokens(trigger, 'aria-describedby')[0]).toBe('ext-help')
    expect(tokens(trigger, 'aria-describedby')).toHaveLength(2)
    await userEvent.click(trigger)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    const sheet = document.querySelector('.my-sheet')!
    expect(sheet).not.toHaveAttribute('role')
    expect(sheet.closest('[role="dialog"]')).not.toBe(sheet)
    await userEvent.click(screen.getByRole('option', { name: '台中' }))
    expect(onChange).toHaveBeenCalledWith('tc')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })
})

describe('Dialog stories render closed and open only in play (AC-18)', () => {
  const stories = [
    ['Modal.Default', composeStories(ModalStories).Default],
    ['Drawer.Right', composeStories(DrawerStories).Right],
    ['AnimatedModal.Default', composeStories(AnimatedModalStories).Default],
    ['AnimatedDrawer.Default', composeStories(AnimatedDrawerStories).Default],
    ['ConfirmDialog.Default', composeStories(ConfirmDialogStories).Default],
    ['ConfirmDialog.Destructive', composeStories(ConfirmDialogStories).Destructive],
    ['SheetSelect.Default', composeStories(SheetSelectStories).Default],
  ] as const

  it.each(stories)('AC-18: %s starts closed, has a play, does not lock body scroll', (_, Story) => {
    expect(typeof Story.play).toBe('function')
    render(<Story />)
    expect(document.querySelector('[role="dialog"], [role="alertdialog"]')).toBeNull()
    expect(document.querySelector('[aria-modal="true"]')).toBeNull()
    expect(document.body.style.overflow).not.toBe('hidden')
  })
})
