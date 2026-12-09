import { act, render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { CommandDialog, CommandInput, CommandList, CommandItem } from './CommandPalette'
import { LocaleProvider, zhTW } from '../../locale'

// Acceptance suite for a11y-remaining S2 / CommandDialog (AC-20 to AC-23),
// written by the verifier from the Proposal ACs and Design I-5 / I-6.
// Runs in `unit` (jsdom + user-event) and `keyboard-browser` (Chromium); the
// real-key cases use Playwright's keyboard and only run in the browser.

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  }
  if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = vi.fn()
})

const realBrowser = !navigator.userAgent.includes('jsdom')

async function realKeys(keys: string) {
  const { userEvent: browserUser } = await import('vitest/browser')
  await browserUser.keyboard(keys)
}

function Harness({
  extraButtons = false,
  closeOnEscape,
  onCloseSpy,
}: {
  extraButtons?: boolean
  closeOnEscape?: boolean
  onCloseSpy?: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Opener
      </button>
      <button type="button">Elsewhere</button>
      <CommandDialog
        open={open}
        closeOnEscape={closeOnEscape}
        onClose={() => {
          onCloseSpy?.()
          setOpen(false)
        }}
      >
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandItem>Alpha</CommandItem>
        </CommandList>
        {extraButtons && (
          <>
            <button type="button">First action</button>
            <button type="button">Last action</button>
          </>
        )}
      </CommandDialog>
    </div>
  )
}

describe('CommandDialog modal semantics (AC-20)', () => {
  it('AC-20: role=dialog with aria-modal="true", named by the en locale', () => {
    render(
      <CommandDialog open onClose={() => {}}>
        <CommandInput />
      </CommandDialog>
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleName('Command palette')
  })

  it('AC-20: name follows zh-TW', () => {
    render(
      <LocaleProvider locale={zhTW}>
        <CommandDialog open onClose={() => {}}>
          <CommandInput />
        </CommandDialog>
      </LocaleProvider>
    )
    expect(screen.getByRole('dialog')).toHaveAccessibleName(zhTW.commandPalette.label)
  })
})

describe('CommandDialog focus containment (AC-21)', () => {
  it('AC-21 (user-event): only the search box is focusable -> Tab and Shift+Tab stay on it', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Opener' }))
    const input = screen.getByPlaceholderText('Search...')
    expect(input).toHaveFocus()
    await user.tab()
    expect(input).toHaveFocus()
    await user.tab({ shift: true })
    expect(input).toHaveFocus()
  })

  it('AC-21 (user-event): Tab on the last wraps to the first, Shift+Tab on the first wraps to the last', async () => {
    const user = userEvent.setup()
    render(<Harness extraButtons />)
    await user.click(screen.getByRole('button', { name: 'Opener' }))
    const input = screen.getByPlaceholderText('Search...')
    const first = screen.getByRole('button', { name: 'First action' })
    const last = screen.getByRole('button', { name: 'Last action' })
    await user.tab()
    expect(first).toHaveFocus()
    await user.tab()
    expect(last).toHaveFocus()
    await user.tab()
    expect(input).toHaveFocus()
    await user.tab({ shift: true })
    expect(last).toHaveFocus()
    const dialog = screen.getByRole('dialog')
    for (let i = 0; i < 7; i++) {
      await user.tab({ shift: i % 2 === 0 })
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
  })

  it.skipIf(!realBrowser)(
    'AC-21 (real keys): focus never leaves the dialog, with one or several focusables',
    async () => {
      const { unmount } = render(<Harness />)
      fireEvent.click(screen.getByRole('button', { name: 'Opener' }))
      const input = screen.getByPlaceholderText('Search...')
      expect(input).toHaveFocus()
      await realKeys('{Tab}')
      expect(input).toHaveFocus()
      await realKeys('{Shift>}{Tab}{/Shift}')
      expect(input).toHaveFocus()
      unmount()

      render(<Harness extraButtons />)
      fireEvent.click(screen.getByRole('button', { name: 'Opener' }))
      const dialog = screen.getByRole('dialog')
      const input2 = screen.getByPlaceholderText('Search...')
      const last = screen.getByRole('button', { name: 'Last action' })
      await realKeys('{Shift>}{Tab}{/Shift}')
      expect(last).toHaveFocus()
      await realKeys('{Tab}')
      expect(input2).toHaveFocus()
      for (let i = 0; i < 8; i++) {
        await realKeys(i % 3 === 0 ? '{Shift>}{Tab}{/Shift}' : '{Tab}')
        expect(dialog.contains(document.activeElement)).toBe(true)
      }
    }
  )
})

describe('CommandDialog focus restore (AC-22, AC-23)', () => {
  it('AC-22: Escape closes and returns focus to the opener', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Opener' })
    await user.click(opener)
    expect(screen.getByPlaceholderText('Search...')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(opener).toHaveFocus()
  })

  it.skipIf(!realBrowser)('AC-22 (real keys): Escape returns focus to the opener', async () => {
    render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Opener' })
    opener.focus()
    fireEvent.click(opener)
    await realKeys('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(opener).toHaveFocus()
  })

  it('AC-22: clicking the backdrop returns focus to the opener', async () => {
    const user = userEvent.setup()
    const { container } = render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Opener' })
    await user.click(opener)
    const dialog = screen.getByRole('dialog')
    // The backdrop is the dialog's sibling inside the fixed wrapper
    const backdrop = Array.from(dialog.parentElement!.children).find((el) => el !== dialog)!
    expect(container.contains(backdrop)).toBe(true)
    await user.click(backdrop)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(opener).toHaveFocus()
  })

  it('AC-22: the consumer setting open={false} returns focus to whatever had it before opening', () => {
    function Controlled({ open }: { open: boolean }) {
      return (
        <>
          <input aria-label="Before" />
          <CommandDialog open={open} onClose={() => {}}>
            <CommandInput />
          </CommandDialog>
        </>
      )
    }
    const { rerender } = render(<Controlled open={false} />)
    const before = screen.getByRole('textbox', { name: 'Before' })
    before.focus()
    rerender(<Controlled open />)
    expect(document.activeElement).not.toBe(before)
    rerender(<Controlled open={false} />)
    expect(before).toHaveFocus()
  })

  it('AC-22: an opener removed while open -> closing neither throws nor moves focus to it', () => {
    function Removable({ open, withOpener }: { open: boolean; withOpener: boolean }) {
      return (
        <>
          {withOpener && <button type="button">Gone</button>}
          <CommandDialog open={open} onClose={() => {}}>
            <CommandInput />
          </CommandDialog>
        </>
      )
    }
    const { rerender } = render(<Removable open={false} withOpener />)
    const gone = screen.getByRole('button', { name: 'Gone' })
    gone.focus()
    rerender(<Removable open withOpener />)
    rerender(<Removable open withOpener={false} />)
    expect(() => rerender(<Removable open={false} withOpener={false} />)).not.toThrow()
    expect(gone.isConnected).toBe(false)
    expect(document.activeElement).not.toBe(gone)
  })

  it('AC-22: unmounting while open (never closed) also restores focus without throwing', () => {
    function Host({ show }: { show: boolean }) {
      return (
        <>
          <button type="button">Keep</button>
          {show && (
            <CommandDialog open onClose={() => {}}>
              <CommandInput />
            </CommandDialog>
          )}
        </>
      )
    }
    const { rerender } = render(<Host show={false} />)
    const keep = screen.getByRole('button', { name: 'Keep' })
    keep.focus()
    rerender(<Host show />)
    expect(keep).not.toHaveFocus()
    expect(() => act(() => rerender(<Host show={false} />))).not.toThrow()
    expect(keep).toHaveFocus()
  })

  it('AC-23: closeOnEscape={false} keeps it open; the dialog is not portaled', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    const { container } = render(<Harness closeOnEscape={false} onCloseSpy={spy} />)
    await user.click(screen.getByRole('button', { name: 'Opener' }))
    await user.keyboard('{Escape}')
    expect(spy).not.toHaveBeenCalled()
    expect(container.contains(screen.getByRole('dialog'))).toBe(true)
    expect(screen.getByPlaceholderText('Search...')).toHaveFocus()
  })
})
