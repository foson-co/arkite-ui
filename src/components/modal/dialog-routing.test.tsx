import { render, screen } from '@testing-library/react'
import { createRef, type ComponentType, type ReactNode, type Ref } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'
import { Drawer } from '../drawer/Drawer'
import { AnimatedModal } from '../motion/AnimatedModal'
import { AnimatedDrawer } from '../motion/AnimatedDrawer'
import { ConfirmDialog } from '../confirm-dialog/ConfirmDialog'
import { SheetSelect } from '../sheet-select/SheetSelect'

// Smoke coverage for the dialog attribute routing (a11y-naming-click S1).
// The acceptance suite for AC-01..AC-18 is written separately.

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

describe.each(family)('%s attribute routing', (_, Dialog) => {
  it('puts aria-label and role on the dialog element, not the panel', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Dialog ref={ref} open onClose={() => {}} aria-label="Settings" role="alertdialog">
        body
      </Dialog>
    )
    const dialog = screen.getByRole('alertdialog', { name: 'Settings' })
    expect(ref.current).not.toBe(dialog)
    expect(ref.current).not.toHaveAttribute('aria-label')
    expect(ref.current).not.toHaveAttribute('role')
  })

  it('lets a consumer aria-label suppress the title id', () => {
    render(
      <Dialog open onClose={() => {}} title="Title" aria-label="Settings">
        body
      </Dialog>
    )
    const dialog = screen.getByRole('dialog', { name: 'Settings' })
    expect(dialog).not.toHaveAttribute('aria-labelledby')
  })

  it('merges a consumer aria-describedby ahead of the description id', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <>
        <p id="hint">Hint</p>
        <Dialog
          ref={ref}
          open
          onClose={() => {}}
          title="Title"
          description="Details"
          aria-describedby="hint"
        >
          body
        </Dialog>
      </>
    )
    const dialog = screen.getByRole('dialog', { name: 'Title' })
    const tokens = dialog.getAttribute('aria-describedby')!.split(' ')
    expect(tokens[0]).toBe('hint')
    expect(tokens).toHaveLength(2)
    expect(document.getElementById(tokens[1])).toHaveTextContent('Details')
    expect(ref.current).not.toHaveAttribute('aria-describedby')
  })

  it('shows a description given without title or close button', () => {
    render(
      <Dialog open onClose={() => {}} description="Only details" showCloseButton={false}>
        body
      </Dialog>
    )
    const dialog = screen.getByRole('dialog')
    expect(screen.getByText('Only details')).toBeInTheDocument()
    expect(dialog).toHaveAccessibleDescription('Only details')
  })

  it('keeps other props on the panel', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Dialog ref={ref} open onClose={() => {}} title="Title" id="panel" data-testid="panel">
        body
      </Dialog>
    )
    expect(screen.getByTestId('panel')).toBe(ref.current)
    expect(ref.current).toHaveAttribute('id', 'panel')
  })
})

describe('ConfirmDialog naming', () => {
  it('is an alertdialog named by its title and described by its description', () => {
    render(
      <ConfirmDialog
        open
        onClose={() => {}}
        onConfirm={() => {}}
        title="Delete this row?"
        description="This cannot be undone"
      />
    )
    const dialog = screen.getByRole('alertdialog', { name: 'Delete this row?' })
    expect(dialog).toHaveAccessibleDescription('This cannot be undone')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('has no aria-describedby without a description', () => {
    render(<ConfirmDialog open onClose={() => {}} onConfirm={() => {}} title="Sure?" />)
    expect(screen.getByRole('alertdialog', { name: 'Sure?' })).not.toHaveAttribute(
      'aria-describedby'
    )
  })
})

describe('SheetSelect naming', () => {
  const options = [{ value: 'a', label: 'Apple' }]

  it('names the sheet and listbox by a ReactNode title', () => {
    render(
      <SheetSelect
        options={options}
        defaultOpen
        title={
          <span>
            Pick <b>fruit</b>
          </span>
        }
      />
    )
    expect(screen.getByRole('dialog', { name: 'Pick fruit' })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name: 'Pick fruit' })).toBeInTheDocument()
  })

  it('falls back to the trigger aria-label, then the placeholder', () => {
    const { unmount } = render(
      <SheetSelect options={options} defaultOpen aria-label="Fruit" placeholder="Choose" />
    )
    expect(screen.getByRole('dialog', { name: 'Fruit' })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name: 'Fruit' })).toBeInTheDocument()
    unmount()

    render(<SheetSelect options={options} defaultOpen placeholder="Choose" />)
    expect(screen.getByRole('dialog', { name: 'Choose' })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name: 'Choose' })).toBeInTheDocument()
  })
})
