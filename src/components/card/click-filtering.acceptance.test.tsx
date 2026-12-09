import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Card } from './Card'
import { ConfirmDialog } from '../confirm-dialog/ConfirmDialog'
import { Tree } from '../tree/Tree'
import { FileUpload } from '../file-upload/FileUpload'

// a11y-naming-click S3 acceptance (AC-30..AC-37), written by the verifier
// from the Proposal ACs.

describe('Card (AC-30..AC-32)', () => {
  it.each([
    ['button', () => <button type="button">act</button>],
    ['link', () => <a href="#x">act</a>],
    ['checkbox', () => <input type="checkbox" aria-label="act" />],
  ])('AC-30: clicking an inner %s (or its child) does not call Card onClick', async (_, El) => {
    const onCard = vi.fn()
    const own = vi.fn()
    render(
      <Card onClick={onCard}>
        <span>text</span>
        <div onClickCapture={own}>
          <El />
        </div>
      </Card>
    )
    const el = screen.getByRole(_ === 'link' ? 'link' : _ === 'button' ? 'button' : 'checkbox', {
      name: 'act',
    })
    await userEvent.click(el)
    expect(own).toHaveBeenCalledTimes(1)
    expect(onCard).not.toHaveBeenCalled()
  })

  it('AC-30: clicking an svg inside an inner button calls the button once, not the card', async () => {
    const onCard = vi.fn()
    const onBtn = vi.fn()
    render(
      <Card onClick={onCard}>
        <button type="button" onClick={onBtn}>
          <svg data-testid="icon">
            <path d="M0 0" />
          </svg>
          go
        </button>
      </Card>
    )
    await userEvent.click(screen.getByTestId('icon'))
    expect(onBtn).toHaveBeenCalledTimes(1)
    expect(onCard).not.toHaveBeenCalled()
  })

  it("AC-31: a ConfirmDialog opened from a card button: confirm and dialog text don't call Card onClick", async () => {
    const onCard = vi.fn()
    const onConfirm = vi.fn()
    function Demo() {
      const [open, setOpen] = useState(false)
      return (
        <Card onClick={onCard}>
          <button type="button" onClick={() => setOpen(true)}>
            remove
          </button>
          <ConfirmDialog
            open={open}
            onClose={() => setOpen(false)}
            onConfirm={() => {
              onConfirm()
              setOpen(false)
            }}
            title="Remove card?"
            description="desc text"
          />
        </Card>
      )
    }
    render(<Demo />)
    await userEvent.click(screen.getByText('remove'))
    const dialog = screen.getByRole('alertdialog', { name: 'Remove card?' })
    await userEvent.click(within(dialog).getByText('desc text'))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirm' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCard).not.toHaveBeenCalled()
  })

  it('AC-32 (unchanged): non-interactive click calls onClick once with the click event', async () => {
    const onCard = vi.fn()
    render(
      <Card onClick={onCard}>
        <p>body text</p>
      </Card>
    )
    await userEvent.click(screen.getByText('body text'))
    expect(onCard).toHaveBeenCalledTimes(1)
    const evt = onCard.mock.calls[0][0]
    expect(evt.type).toBe('click')
    expect(evt.currentTarget === undefined || evt.target).toBeTruthy()
    expect(evt.target).toBe(screen.getByText('body text'))
  })

  it('AC-32 (unchanged): role/tabindex, Enter/Space on the card, consumer onKeyDown first and defaultPrevented', async () => {
    const user = userEvent.setup()
    const onCard = vi.fn()
    const order: string[] = []
    const onKeyDown = vi.fn((e) => {
      order.push('consumer')
      if (e.key === 'x') e.preventDefault()
    })
    render(
      <Card onClick={(e) => (order.push('card'), onCard(e))} onKeyDown={onKeyDown}>
        body
      </Card>
    )
    const card = screen.getByRole('button')
    expect(card).toHaveAttribute('tabindex', '0')
    card.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onCard).toHaveBeenCalledTimes(2)
    expect(order.slice(0, 2)).toEqual(['consumer', 'card'])
  })

  it('AC-32 (unchanged): defaultPrevented consumer onKeyDown suppresses activation; no onClick -> plain div', () => {
    const onCard = vi.fn()
    const { unmount } = render(
      <Card onClick={onCard} onKeyDown={(e) => e.preventDefault()}>
        body
      </Card>
    )
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' })
    expect(onCard).not.toHaveBeenCalled()
    unmount()
    const { container } = render(<Card>plain</Card>)
    expect(container.firstElementChild).not.toHaveAttribute('role')
    expect(container.firstElementChild).not.toHaveAttribute('tabindex')
  })
})

describe('Tree (AC-33..AC-35)', () => {
  // 0.27-structure (D9, D10, D12): the check box and the chevron are visual
  // only (aria-hidden spans, still clickable); the tree item carries
  // aria-checked; in checkable mode Space on the item checks, Enter selects.
  const checkboxOf = (treeItem: Element) => treeItem.children[1] as HTMLElement
  const expanderOf = (treeItem: Element) => treeItem.children[0] as HTMLElement
  const data = [
    {
      key: 'p',
      label: 'Parent',
      children: [{ key: 'c', label: 'Child' }],
    },
    { key: 'd', label: 'Disabled', disabled: true },
  ]

  it('AC-33 (0.27 AC-26): Enter on a focused checkable treeitem selects it; no check', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree
        data={[{ key: 'a', label: 'Node A' }]}
        checkable
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
      />
    )
    const item = screen.getByRole('treeitem', { name: 'Node A' })
    item.focus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('a', expect.objectContaining({ key: 'a' }))
    expect(onSelectionChange).not.toHaveBeenCalled()
    expect(item).toHaveAttribute('aria-checked', 'false')
    expect(item).toHaveAttribute('aria-selected', 'true')
  })

  it('AC-33 (0.27 AC-27): Space on a focused checkable treeitem toggles its check; no onSelect; not selected', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree
        data={[{ key: 'a', label: 'Node A' }]}
        checkable
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
      />
    )
    const item = screen.getByRole('treeitem', { name: 'Node A' })
    item.focus()
    await user.keyboard(' ')
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a'])
    expect(item).toHaveAttribute('aria-checked', 'true')
    await user.keyboard(' ')
    expect(onSelectionChange).toHaveBeenLastCalledWith([])
    expect(onSelect).not.toHaveBeenCalled()
    expect(item).not.toHaveAttribute('aria-selected')
  })

  it('AC-34: link/button inside label: click and Enter reach the control, not onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onLink = vi.fn((e) => e.preventDefault())
    const onBtn = vi.fn()
    render(
      <Tree
        data={[
          {
            key: 'a',
            label: (
              <span>
                Node{' '}
                <a href="#doc" onClick={onLink}>
                  doc
                </a>{' '}
                <button type="button" onClick={onBtn}>
                  edit
                </button>
              </span>
            ),
          },
        ]}
        onSelect={onSelect}
      />
    )
    await user.click(screen.getByRole('link', { name: 'doc' }))
    await user.click(screen.getByRole('button', { name: 'edit' }))
    expect(onLink).toHaveBeenCalledTimes(1)
    expect(onBtn).toHaveBeenCalledTimes(1)
    screen.getByRole('button', { name: 'edit' }).focus()
    await user.keyboard('{Enter}')
    expect(onBtn).toHaveBeenCalledTimes(2)
    screen.getByRole('link', { name: 'doc' }).focus()
    await user.keyboard('{Enter}')
    expect(onLink).toHaveBeenCalledTimes(2)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('AC-35: text click selects, item Enter selects and Space checks (checkable), disabled not, checkbox/expander only themselves', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onExpandChange = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree
        data={data}
        checkable
        onSelect={onSelect}
        onExpandChange={onExpandChange}
        onSelectionChange={onSelectionChange}
      />
    )
    await user.click(screen.getByText('Parent'))
    expect(onSelect).toHaveBeenCalledTimes(1)
    const items = screen.getAllByRole('treeitem')
    // blank area of the item itself
    fireEvent.click(items[0])
    expect(onSelect).toHaveBeenCalledTimes(2)
    items[0].focus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(3)
    // Checkable mode: Space on the item checks it (0.27 AC-27).
    await user.keyboard(' ')
    expect(onSelect).toHaveBeenCalledTimes(3)
    expect(onSelectionChange).toHaveBeenCalledTimes(1)
    await user.click(screen.getByText('Disabled'))
    expect(onSelect).toHaveBeenCalledTimes(3)
    await user.click(checkboxOf(items[0]))
    expect(onSelectionChange).toHaveBeenCalledTimes(2)
    await user.click(expanderOf(items[0]))
    expect(onExpandChange).toHaveBeenCalled()
    expect(onSelect).toHaveBeenCalledTimes(3)
  })
})

describe('FileUpload (AC-36, AC-37)', () => {
  const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click')
  afterEach(() => clickSpy.mockClear())
  const fileInputClicks = () =>
    clickSpy.mock.contexts.filter((el) => (el as HTMLInputElement).type === 'file').length

  it('AC-36: clicking a button or link in children does not open the picker; they handle their own click', async () => {
    const onBtn = vi.fn()
    const onLink = vi.fn((e) => e.preventDefault())
    render(
      <FileUpload>
        <p>Drop here</p>
        <button type="button" onClick={onBtn}>
          <span>help</span>
        </button>
        <a href="#terms" onClick={onLink}>
          terms
        </a>
      </FileUpload>
    )
    await userEvent.click(screen.getByText('help'))
    await userEvent.click(screen.getByRole('link', { name: 'terms' }))
    expect(onBtn).toHaveBeenCalledTimes(1)
    expect(onLink).toHaveBeenCalledTimes(1)
    expect(fileInputClicks()).toBe(0)
  })

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])(
    'AC-36: %s on a focused inner button clicks it once and does not open the picker',
    async (_, key) => {
      const user = userEvent.setup()
      const onBtn = vi.fn()
      render(
        <FileUpload>
          <button type="button" onClick={onBtn}>
            help
          </button>
        </FileUpload>
      )
      screen.getByRole('button', { name: 'help' }).focus()
      await user.keyboard(key)
      expect(onBtn).toHaveBeenCalledTimes(1)
      expect(fileInputClicks()).toBe(0)
    }
  )

  it('AC-37 (unchanged): non-interactive click and focused-zone Enter/Space open the picker exactly once each', async () => {
    const user = userEvent.setup()
    render(
      <FileUpload>
        <p>Drop here</p>
      </FileUpload>
    )
    await user.click(screen.getByText('Drop here'))
    expect(fileInputClicks()).toBe(1)
    const zone = screen.getByRole('button', { name: 'Upload files' })
    zone.focus()
    await user.keyboard('{Enter}')
    expect(fileInputClicks()).toBe(2)
    await user.keyboard(' ')
    expect(fileInputClicks()).toBe(3)
  })

  it('AC-37 (unchanged): disabled zone never opens the picker and is not a Tab stop', () => {
    render(<FileUpload disabled />)
    const zone = screen.getByRole('button', { name: 'Upload files' })
    expect(zone).toHaveAttribute('tabindex', '-1')
    fireEvent.click(zone)
    fireEvent.keyDown(zone, { key: 'Enter' })
    expect(fileInputClicks()).toBe(0)
  })
})
