import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { __resetWarnings } from '../../utils/deprecate'
import { ConfirmDialog } from '../confirm-dialog/ConfirmDialog'
import { Card, CardContent, CardHeader, CardLink } from './Card'

// 0.27-structure S1 (Design 3.1): CardLink and the Card's click forwarding.
// Chromium's role/name and real Tab order are in CardLink.keyboard.test.tsx;
// the computed frame, cursor and hover lift in Card.style.test.tsx.

beforeEach(() => {
  __resetWarnings()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  window.getSelection()?.removeAllRanges()
})

/** Counts clicks that reach the primary action element, whatever renders it. */
function countClicks(element: Element) {
  const listener = vi.fn()
  element.addEventListener('click', (e) => {
    // jsdom would navigate on an `<a href>` click; nothing here should leave the page.
    e.preventDefault()
    listener()
  })
  return listener
}

function LinkCard({ link, extra }: { link: ReactNode; extra?: ReactNode }) {
  return (
    <Card data-testid="card">
      <CardHeader title={link} description="Batch description" actions={extra} />
      <CardContent>
        <p>Body text</p>
      </CardContent>
    </Card>
  )
}

describe('CardLink output', () => {
  it('href: an <a> with the stable class; the Card has no role or tabindex (AC-01)', () => {
    render(<LinkCard link={<CardLink href="/batches/12">Batch 12</CardLink>} />)
    const link = screen.getByRole('link', { name: 'Batch 12' })
    expect(link).toHaveAttribute('href', '/batches/12')
    expect(link).toHaveClass('arkite-card-link', 'outline-none')
    expect(link.closest('h3')).not.toBeNull()
    const card = screen.getByTestId('card')
    expect(card).not.toHaveAttribute('role')
    expect(card).not.toHaveAttribute('tabindex')
  })

  it('onClick alone: a type="button" button', () => {
    render(<LinkCard link={<CardLink onClick={() => {}}>Open</CardLink>} />)
    const button = screen.getByRole('button', { name: 'Open' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('arkite-card-link')
  })

  it('renderLink gets { href, children, className } without `active` (AC-10)', () => {
    const renderLink = vi.fn(
      ({
        href,
        children,
        className,
      }: {
        href: string
        children: ReactNode
        className?: string
      }) => (
        <a href={`/app${href}`} className={className}>
          {children}
        </a>
      )
    )
    render(
      <LinkCard
        link={
          <CardLink href="/x" renderLink={renderLink} className="font-bold">
            X
          </CardLink>
        }
      />
    )
    expect(renderLink).toHaveBeenCalledTimes(1)
    const props = renderLink.mock.calls[0][0]
    expect(Object.keys(props).sort()).toEqual(['children', 'className', 'href'])
    expect(props.className?.split(' ')).toEqual(
      expect.arrayContaining(['arkite-card-link', 'font-bold'])
    )
    expect(screen.getByRole('link', { name: 'X' })).toHaveAttribute('href', '/app/x')
  })

  it('neither href nor onClick: the children as they are, and a dev warning (AC-12)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(<LinkCard link={<CardLink>Plain</CardLink>} />)
    expect(screen.getByRole('heading', { name: 'Plain' }).innerHTML).toBe('Plain')
    expect(container.querySelector('.arkite-card-link')).toBeNull()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toMatch(/CardLink: has neither `href` nor `onClick`/)
  })

  it('outside a Card: its own focus frame, and a dev warning once (AC-11)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(<CardLink href="/x">X</CardLink>)
    const link = screen.getByRole('link', { name: 'X' })
    expect(link).toHaveClass('arkite-card-link', 'focus-visible:outline-2')
    expect(link).not.toHaveClass('outline-none')
    rerender(<CardLink href="/y">X</CardLink>)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toMatch(/CardLink: rendered outside a Card/)
  })

  it('no warnings in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <>
        <CardLink href="/x">X</CardLink>
        <Card>
          <CardLink>Plain</CardLink>
        </Card>
      </>
    )
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('Card click forwarding', () => {
  it('a click on the body text clicks the <a> once (AC-02)', async () => {
    render(<LinkCard link={<CardLink href="/batches/12">Batch 12</CardLink>} />)
    const clicks = countClicks(screen.getByRole('link'))
    await userEvent.click(screen.getByText('Body text'))
    expect(clicks).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByText('Batch description'))
    expect(clicks).toHaveBeenCalledTimes(2)
  })

  it('onClick alone: the button handler runs once', async () => {
    const onClick = vi.fn()
    render(<LinkCard link={<CardLink onClick={onClick}>Open</CardLink>} />)
    await userEvent.click(screen.getByText('Body text'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("renderLink: the consumer link's onClick runs once", async () => {
    const navigate = vi.fn()
    render(
      <LinkCard
        link={
          <CardLink
            href="/x"
            renderLink={({ href, children, className }) => (
              <a
                href={href}
                className={className}
                onClick={(e) => {
                  e.preventDefault()
                  navigate(href)
                }}
              >
                {children}
              </a>
            )}
          >
            X
          </CardLink>
        }
      />
    )
    await userEvent.click(screen.getByText('Body text'))
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(navigate).toHaveBeenCalledWith('/x')
  })

  it('a click on the link itself is its own click only (AC-03)', async () => {
    const onClick = vi.fn()
    render(<LinkCard link={<CardLink onClick={onClick}>Open</CardLink>} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('other controls and portals keep their clicks (AC-04)', async () => {
    const onPrimary = vi.fn()
    const onAction = vi.fn()
    const onConfirm = vi.fn()
    function Demo() {
      const [open, setOpen] = useState(false)
      return (
        <Card>
          <CardHeader
            title={<CardLink onClick={onPrimary}>Batch</CardLink>}
            actions={
              <>
                <button type="button" onClick={onAction}>
                  Conflicts
                </button>
                <button type="button" onClick={() => setOpen(true)}>
                  Remove
                </button>
              </>
            }
          />
          <CardContent>
            <a href="#deep" onClick={(e) => e.preventDefault()}>
              Deep link
            </a>
            <ConfirmDialog
              open={open}
              onClose={() => setOpen(false)}
              onConfirm={() => {
                onConfirm()
                setOpen(false)
              }}
              title="Remove batch?"
              description="Dialog text"
            />
          </CardContent>
        </Card>
      )
    }
    render(<Demo />)
    await userEvent.click(screen.getByRole('button', { name: 'Conflicts' }))
    await userEvent.click(screen.getByRole('link', { name: 'Deep link' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await userEvent.click(screen.getByText('Dialog text'))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onPrimary).not.toHaveBeenCalled()
  })

  it.each([
    ['ctrlKey', { ctrlKey: true }],
    ['metaKey', { metaKey: true }],
    ['shiftKey', { shiftKey: true }],
    ['altKey', { altKey: true }],
    ['a non-primary button', { button: 1 }],
  ])('not a plain click (%s): nothing forwarded, nothing prevented (AC-05)', (_, init) => {
    render(<LinkCard link={<CardLink href="/x">X</CardLink>} />)
    const clicks = countClicks(screen.getByRole('link'))
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init })
    fireEvent(screen.getByText('Body text'), event)
    expect(clicks).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('text selected at click time: nothing forwarded (AC-05)', () => {
    render(<LinkCard link={<CardLink href="/x">X</CardLink>} />)
    const clicks = countClicks(screen.getByRole('link'))
    const body = screen.getByText('Body text')
    const range = document.createRange()
    range.selectNodeContents(body)
    window.getSelection()?.addRange(range)
    fireEvent.click(body)
    expect(clicks).not.toHaveBeenCalled()
    window.getSelection()?.removeAllRanges()
    fireEvent.click(body)
    expect(clicks).toHaveBeenCalledTimes(1)
  })

  it('a renderLink element without the class: no forwarding, no error', () => {
    render(
      <LinkCard
        link={
          <CardLink href="/x" renderLink={({ href, children }) => <a href={href}>{children}</a>}>
            X
          </CardLink>
        }
      />
    )
    const clicks = countClicks(screen.getByRole('link'))
    fireEvent.click(screen.getByText('Body text'))
    expect(clicks).not.toHaveBeenCalled()
  })

  it('a renderLink element that is not interactive is clicked once, not again on the bubble', () => {
    render(
      <LinkCard
        link={
          <CardLink
            href="/x"
            renderLink={({ children, className }) => <span className={className}>{children}</span>}
          >
            X
          </CardLink>
        }
      />
    )
    const clicks = countClicks(screen.getByText('X'))
    fireEvent.click(screen.getByText('Body text'))
    expect(clicks).toHaveBeenCalledTimes(1)
  })

  it('a Card without CardLink and without onClick forwards nothing (AC-15)', () => {
    render(
      <Card data-testid="card">
        <CardContent>Body text</CardContent>
      </Card>
    )
    const card = screen.getByTestId('card')
    expect(card).not.toHaveAttribute('role')
    expect(card).not.toHaveAttribute('tabindex')
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    fireEvent(screen.getByText('Body text'), event)
    expect(event.defaultPrevented).toBe(false)
  })
})

describe('Card onClick with controls inside (AC-14)', () => {
  it('warns once on the first click, keeps the onClick path, does not forward', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onCard = vi.fn()
    const onPrimary = vi.fn()
    render(
      <Card onClick={onCard} data-testid="card">
        <CardHeader title={<CardLink onClick={onPrimary}>Batch</CardLink>} />
        <CardContent>Body text</CardContent>
      </Card>
    )
    expect(warn).not.toHaveBeenCalled()
    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('role', 'button')
    await userEvent.click(screen.getByText('Body text'))
    await userEvent.click(screen.getByText('Body text'))
    expect(onCard).toHaveBeenCalledTimes(2)
    expect(onPrimary).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toMatch(/Card: .*CardLink/)
    await userEvent.click(screen.getByRole('button', { name: 'Batch' }))
    expect(onPrimary).toHaveBeenCalledTimes(1)
    expect(onCard).toHaveBeenCalledTimes(2)
  })

  it('does not warn without controls inside, or in production', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { unmount } = render(<Card onClick={() => {}}>Plain card</Card>)
    fireEvent.click(screen.getByText('Plain card'))
    expect(warn).not.toHaveBeenCalled()
    unmount()
    vi.stubEnv('NODE_ENV', 'production')
    render(
      <Card onClick={() => {}}>
        <button type="button">Inner</button>
        Text
      </Card>
    )
    fireEvent.click(screen.getByText('Text'))
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('server rendering (AC-16)', () => {
  it('renders the link and no card role on the server, and hydrates without errors', async () => {
    const ui = <LinkCard link={<CardLink href="/batches/12">Batch 12</CardLink>} />
    const html = renderToString(ui)
    expect(html).toMatch(/<a [^>]*class="[^"]*\barkite-card-link\b[^"]*"[^>]*>Batch 12<\/a>/)
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    expect(container.firstElementChild).not.toHaveAttribute('role')
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const recoverable = vi.fn()
    let root: ReturnType<typeof hydrateRoot> | undefined
    await act(async () => {
      root = hydrateRoot(container, ui, { onRecoverableError: recoverable })
    })
    expect(error).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
    act(() => root?.unmount())
    container.remove()
  })
})
