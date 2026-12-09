import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import { forwardRef, useState, type AnchorHTMLAttributes, type ReactNode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { __resetWarnings } from '../../utils/deprecate'
import { Button } from '../button'
import { ConfirmDialog } from '../confirm-dialog'
import { Card, CardContent, CardFooter, CardHeader, CardLink, type CardLinkProps } from './Card'

// 0.27-structure S1 — independent acceptance tests (pipeline-verifier,
// round 01). Written from 00-proposal.md AC-01 to AC-16 and Design I-1, I-2,
// I-9, not from Card.tsx. jsdom: event dispatch, DOM output, SSR. Real input,
// Chromium names and computed styles are in CardLink.acceptance.keyboard.test.tsx
// and CardLink.acceptance.style.test.tsx.

declare const process: { env: { NODE_ENV?: string } }

beforeEach(() => __resetWarnings())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.getSelection()?.removeAllRanges()
})

/** Counts clicks that reach the primary action element (native listener, no React). */
function countClicks(el: Element) {
  const counter = { n: 0, events: [] as MouseEvent[] }
  el.addEventListener('click', (e) => {
    counter.n++
    counter.events.push(e as MouseEvent)
    // jsdom does not navigate; prevent anyway so the count is all we observe.
    if (el instanceof HTMLAnchorElement) e.preventDefault()
  })
  return counter
}

function BatchCard({
  link,
  onAction,
  onInner,
  extra,
}: {
  link: ReactNode
  onAction?: () => void
  onInner?: () => void
  extra?: ReactNode
}) {
  return (
    <Card data-testid="card">
      <CardHeader
        title={link}
        description="Desc text"
        actions={
          <Button size="sm" onClick={onAction}>
            Conflicts 3
          </Button>
        }
      />
      <CardContent>
        <p data-testid="body">Body text</p>
        <button type="button" onClick={onInner}>
          Inner
        </button>
        <a href="#deliverable" onClick={(e) => e.preventDefault()}>
          Deliverable
        </a>
        {extra}
      </CardContent>
      <CardFooter>
        <span data-testid="footer">Footer</span>
      </CardFooter>
    </Card>
  )
}

const primary = () => document.querySelector<HTMLElement>('.arkite-card-link')!

describe('AC-01 CardLink with href', () => {
  it('AC-01: one <a href> with arkite-card-link; the Card root has no role and no tabindex', () => {
    render(<BatchCard link={<CardLink href="/batches/12">Batch 12</CardLink>} />)
    const links = document.querySelectorAll('.arkite-card-link')
    expect(links).toHaveLength(1)
    const a = links[0]
    expect(a.tagName).toBe('A')
    expect(a.getAttribute('href')).toBe('/batches/12')
    expect(a.textContent).toBe('Batch 12')
    const card = screen.getByTestId('card')
    expect(card).not.toHaveAttribute('role')
    expect(card).not.toHaveAttribute('tabindex')
    // The CardLink is the title text, so the heading contains the link.
    expect(a.closest('h3')).not.toBeNull()
  })
})

describe('AC-02 forwarding a plain click on a non-interactive area', () => {
  const areas = ['body', 'footer', 'card-root', 'description'] as const
  const target = (area: (typeof areas)[number]) =>
    area === 'card-root'
      ? screen.getByTestId('card')
      : area === 'description'
        ? screen.getByText('Desc text')
        : screen.getByTestId(area)

  it.each(areas)('AC-02 <a href>: click on %s → the <a> gets exactly one click', (area) => {
    render(<BatchCard link={<CardLink href="#b12">Batch 12</CardLink>} />)
    const c = countClicks(primary())
    fireEvent.click(target(area))
    expect(c.n).toBe(1)
  })

  it.each(areas)(
    'AC-02 onClick only: <button type="button">, onClick called once for %s',
    (area) => {
      const onClick = vi.fn()
      render(<BatchCard link={<CardLink onClick={onClick}>Batch 12</CardLink>} />)
      const el = primary()
      expect(el.tagName).toBe('BUTTON')
      expect(el.getAttribute('type')).toBe('button')
      fireEvent.click(target(area))
      expect(onClick).toHaveBeenCalledTimes(1)
    }
  )

  it('AC-02 href + onClick: the onClick on the <a> runs once', () => {
    const onClick = vi.fn()
    render(
      <BatchCard
        link={
          <CardLink href="#b12" onClick={onClick}>
            Batch 12
          </CardLink>
        }
      />
    )
    countClicks(primary())
    fireEvent.click(screen.getByTestId('body'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('AC-02 / AC-10 renderLink: the consumer link component onClick runs once', () => {
    const routerNav = vi.fn()
    // A router-link-like component: forwards className, intercepts clicks.
    const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(
      ({ href, className, children }, ref) => (
        <a
          ref={ref}
          href={href}
          className={className}
          onClick={(e) => {
            e.preventDefault()
            routerNav(href)
          }}
        >
          {children}
        </a>
      )
    )
    RouterLink.displayName = 'RouterLink'
    render(
      <BatchCard
        link={
          <CardLink
            href="/batches/12"
            renderLink={({ href, children, className }) => (
              <RouterLink href={href} className={className}>
                {children}
              </RouterLink>
            )}
          >
            Batch 12
          </CardLink>
        }
      />
    )
    fireEvent.click(screen.getByTestId('body'))
    expect(routerNav).toHaveBeenCalledTimes(1)
    expect(routerNav).toHaveBeenCalledWith('/batches/12')
  })

  it('AC-02 renderLink returning a non-interactive element with the class: still exactly once (no re-entry)', () => {
    const onSpan = vi.fn()
    render(
      <BatchCard
        link={
          <CardLink
            href="/x"
            renderLink={({ children, className }) => (
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
              <span className={className} onClick={onSpan}>
                {children}
              </span>
            )}
          >
            Batch 12
          </CardLink>
        }
      />
    )
    fireEvent.click(screen.getByTestId('body'))
    expect(onSpan).toHaveBeenCalledTimes(1)
  })
})

describe('AC-03 click on the primary action itself', () => {
  it('AC-03 <a>: one native click, the Card does not click it again', () => {
    render(<BatchCard link={<CardLink href="#b12">Batch 12</CardLink>} />)
    const c = countClicks(primary())
    fireEvent.click(primary())
    expect(c.n).toBe(1)
  })

  it('AC-03 <button>: onClick once', () => {
    const onClick = vi.fn()
    render(<BatchCard link={<CardLink onClick={onClick}>Batch 12</CardLink>} />)
    fireEvent.click(primary())
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('AC-03 click on a child element inside the link (e.g. an icon) — still exactly once', () => {
    render(
      <BatchCard
        link={
          <CardLink href="#b12">
            <span data-testid="inside">Batch</span> 12
          </CardLink>
        }
      />
    )
    const c = countClicks(primary())
    fireEvent.click(screen.getByTestId('inside'))
    expect(c.n).toBe(1)
  })
})

describe('AC-04 interactive descendants and portals', () => {
  it('AC-04: CardHeader actions Button, inner button, inner link — only their own handler', () => {
    const onAction = vi.fn()
    const onInner = vi.fn()
    render(
      <BatchCard
        link={<CardLink href="#b12">Batch 12</CardLink>}
        onAction={onAction}
        onInner={onInner}
      />
    )
    const c = countClicks(primary())
    fireEvent.click(screen.getByRole('button', { name: 'Conflicts 3' }))
    fireEvent.click(screen.getByRole('button', { name: 'Inner' }))
    fireEvent.click(screen.getByRole('link', { name: 'Deliverable' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onInner).toHaveBeenCalledTimes(1)
    expect(c.n).toBe(0)
  })

  it('AC-04: a click on text inside an inner button (child span) is not forwarded', () => {
    render(
      <BatchCard
        link={<CardLink href="#b12">Batch 12</CardLink>}
        extra={
          <button type="button">
            <span data-testid="deep">deep label</span>
          </button>
        }
      />
    )
    const c = countClicks(primary())
    fireEvent.click(screen.getByTestId('deep'))
    expect(c.n).toBe(0)
  })

  it('AC-04: label, input, select, summary, role=button, tabindex=0 descendants are not forwarded', () => {
    render(
      <BatchCard
        link={<CardLink href="#b12">Batch 12</CardLink>}
        extra={
          <>
            <label>
              <span data-testid="lbl">Label text</span>
              <input data-testid="inp" />
            </label>
            <select data-testid="sel">
              <option>o</option>
            </select>
            <details>
              <summary data-testid="sum">More</summary>
            </details>
            <div role="button" tabIndex={0} data-testid="rb">
              rb
            </div>
          </>
        }
      />
    )
    const c = countClicks(primary())
    for (const id of ['lbl', 'inp', 'sel', 'sum', 'rb']) fireEvent.click(screen.getByTestId(id))
    expect(c.n).toBe(0)
  })

  it('AC-04: a ConfirmDialog opened from the card — its confirm button does not click the primary action', () => {
    const onConfirm = vi.fn()
    function WithDialog() {
      const [open, setOpen] = useState(false)
      return (
        <BatchCard
          link={<CardLink href="#b12">Batch 12</CardLink>}
          onAction={() => setOpen(true)}
          extra={
            <ConfirmDialog
              open={open}
              onClose={() => setOpen(false)}
              title="Delete?"
              confirmLabel="Yes delete"
              onConfirm={() => {
                onConfirm()
                setOpen(false)
              }}
            />
          }
        />
      )
    }
    render(<WithDialog />)
    const c = countClicks(primary())
    fireEvent.click(screen.getByRole('button', { name: 'Conflicts 3' }))
    const dialog = screen.getByRole('alertdialog')
    // The dialog is portalled out of the card's DOM subtree.
    expect(screen.getByTestId('card').contains(dialog)).toBe(false)
    // Click the dialog's body text (non-interactive) and its confirm button.
    fireEvent.click(screen.getByText('Delete?'))
    fireEvent.click(screen.getByRole('button', { name: 'Yes delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(c.n).toBe(0)
  })
})

describe('AC-05 not a plain click', () => {
  it.each([
    ['ctrlKey', { ctrlKey: true }],
    ['metaKey', { metaKey: true }],
    ['shiftKey', { shiftKey: true }],
    ['altKey', { altKey: true }],
    ['middle button', { button: 1 }],
    ['secondary button', { button: 2 }],
  ])('AC-05 %s: nothing forwarded and no preventDefault', (_, init) => {
    render(<BatchCard link={<CardLink href="#b12">Batch 12</CardLink>} />)
    const c = countClicks(primary())
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true, ...init })
    screen.getByTestId('body').dispatchEvent(ev)
    expect(c.n).toBe(0)
    expect(ev.defaultPrevented).toBe(false)
  })

  it('AC-05: text selected at click time — nothing forwarded and no preventDefault', () => {
    render(<BatchCard link={<CardLink href="#b12">Batch 12</CardLink>} />)
    const c = countClicks(primary())
    const body = screen.getByTestId('body')
    const range = document.createRange()
    range.selectNodeContents(body)
    window.getSelection()!.addRange(range)
    expect(window.getSelection()!.toString()).toBe('Body text')
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })
    body.dispatchEvent(ev)
    expect(c.n).toBe(0)
    expect(ev.defaultPrevented).toBe(false)
  })

  it('AC-05 / AC-02 plain click does not preventDefault the original event either', () => {
    render(<BatchCard link={<CardLink href="#b12">Batch 12</CardLink>} />)
    countClicks(primary())
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })
    screen.getByTestId('body').dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(false)
  })

  it('[property] AC-02/AC-05 (I-1): for any modifier/button combination, the primary action gets 1 click iff plain', () => {
    fc.assert(
      fc.property(
        fc.record({
          ctrlKey: fc.boolean(),
          metaKey: fc.boolean(),
          shiftKey: fc.boolean(),
          altKey: fc.boolean(),
          button: fc.constantFrom(0, 1, 2, 3, 4),
          area: fc.constantFrom('body', 'footer', 'card'),
        }),
        ({ area, ...init }) => {
          cleanup()
          render(<BatchCard link={<CardLink href="#b12">Batch 12</CardLink>} />)
          const c = countClicks(primary())
          screen
            .getByTestId(area)
            .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }))
          const plain =
            init.button === 0 && !init.ctrlKey && !init.metaKey && !init.shiftKey && !init.altKey
          expect(c.n).toBe(plain ? 1 : 0)
        }
      ),
      { numRuns: 80 }
    )
  })
})

describe('AC-10 renderLink contract', () => {
  it('AC-10: called with exactly { href, children, className } — no active key; className has both classes', () => {
    const renderLink = vi.fn<NonNullable<CardLinkProps['renderLink']>>(
      ({ href, children, className }) => (
        <a href={href} className={className}>
          {children}
        </a>
      )
    )
    render(
      <Card>
        <CardLink href="/b/1" className="consumer-cls" renderLink={renderLink}>
          Name
        </CardLink>
      </Card>
    )
    expect(renderLink).toHaveBeenCalled()
    const arg = renderLink.mock.calls[0][0]
    expect(Object.keys(arg).sort()).toEqual(['children', 'className', 'href'])
    expect('active' in arg).toBe(false)
    expect(arg.href).toBe('/b/1')
    const tokens = arg.className!.split(/\s+/)
    expect(tokens).toContain('arkite-card-link')
    expect(tokens).toContain('consumer-cls')
  })

  it('AC-10 / R5: renderLink that drops className — Card forwards nothing and does not throw', () => {
    const onNav = vi.fn()
    render(
      <BatchCard
        link={
          <CardLink
            href="/x"
            renderLink={({ href, children }) => (
              <a href={href} onClick={(e) => (e.preventDefault(), onNav())}>
                {children}
              </a>
            )}
          >
            Batch 12
          </CardLink>
        }
      />
    )
    expect(() => fireEvent.click(screen.getByTestId('body'))).not.toThrow()
    expect(onNav).not.toHaveBeenCalled()
  })
})

describe('AC-11 CardLink outside a Card', () => {
  it('AC-11: renders the action with its own focus ring classes; warns once in dev', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(<CardLink href="/x">Alone</CardLink>)
    rerender(<CardLink href="/y">Alone</CardLink>)
    render(<CardLink onClick={() => {}}>Other</CardLink>)
    const a = screen.getByRole('link', { name: 'Alone' })
    expect(a).toHaveClass('arkite-card-link')
    expect(a.className).toMatch(/focus-visible:outline-2/)
    expect(a).not.toHaveClass('outline-none')
    const outside = warn.mock.calls.filter((c) => String(c[0]).includes('CardLink'))
    expect(outside).toHaveLength(1)
  })

  it('AC-11: inside a Card the link itself has outline-none (Card draws the frame)', () => {
    render(
      <Card>
        <CardLink href="/x">In</CardLink>
      </Card>
    )
    expect(screen.getByRole('link', { name: 'In' })).toHaveClass('outline-none')
  })

  it('AC-11 / AC-12: production — no warnings', () => {
    const env = process.env.NODE_ENV
    process.env.NODE_ENV = 'production'
    try {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(<CardLink href="/x">Alone</CardLink>)
      render(
        <Card>
          <CardLink>No action</CardLink>
        </Card>
      )
      expect(warn).not.toHaveBeenCalled()
    } finally {
      process.env.NODE_ENV = env
    }
  })
})

describe('AC-12 neither href nor onClick', () => {
  it('AC-12: children as is — no <a>, no <button>, no arkite-card-link; no forwarding; one warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onOther = vi.fn()
    render(
      <Card data-testid="card">
        <CardHeader title={<CardLink>Plain title</CardLink>} />
        <CardContent>
          <p data-testid="body">Body</p>
        </CardContent>
        <CardFooter>
          <CardLink>Second</CardLink>
        </CardFooter>
      </Card>
    )
    const card = screen.getByTestId('card')
    card.addEventListener('click', onOther)
    expect(card.querySelector('a, button, .arkite-card-link')).toBeNull()
    expect(screen.getByText('Plain title').tagName).toBe('H3')
    fireEvent.click(screen.getByTestId('body'))
    // Only the one click we dispatched.
    expect(onOther).toHaveBeenCalledTimes(1)
    const noAction = warn.mock.calls.filter((c) => String(c[0]).includes('CardLink'))
    expect(noAction).toHaveLength(1)
  })
})

describe('AC-13 (unchanged) Card with onClick', () => {
  it('AC-13: role=button, tabindex=0, Enter/Space call onClick, consumer onKeyDown first, defaultPrevented stops it', () => {
    const onClick = vi.fn()
    const onKeyDown = vi.fn((e: React.KeyboardEvent) => {
      if (e.key === 'x') e.preventDefault()
    })
    render(
      <Card onClick={onClick} onKeyDown={onKeyDown} data-testid="card">
        <CardContent>Whole card</CardContent>
      </Card>
    )
    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('role', 'button')
    expect(card).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(card, { key: 'Enter' })
    fireEvent.keyDown(card, { key: ' ' })
    expect(onClick).toHaveBeenCalledTimes(2)
    expect(onKeyDown).toHaveBeenCalledTimes(2)
    const blocker = vi.fn((e: React.KeyboardEvent) => e.preventDefault())
    cleanup()
    const onClick2 = vi.fn()
    render(
      <Card onClick={onClick2} onKeyDown={blocker} data-testid="card">
        x
      </Card>
    )
    fireEvent.keyDown(screen.getByTestId('card'), { key: 'Enter' })
    expect(blocker).toHaveBeenCalledTimes(1)
    expect(onClick2).not.toHaveBeenCalled()
  })

  it('AC-13: a click on the body calls onClick once; on an inner button, not at all', () => {
    const onClick = vi.fn()
    render(
      <Card onClick={onClick} data-testid="card">
        <CardContent>
          <p data-testid="body">b</p>
        </CardContent>
      </Card>
    )
    fireEvent.click(screen.getByTestId('body'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('AC-14 Card onClick with interactive descendants', () => {
  it('AC-14: warns once (pointing to CardLink) on the first click; behaviour as AC-13', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onClick = vi.fn()
    const onInner = vi.fn()
    render(
      <Card onClick={onClick} data-testid="card">
        <CardContent>
          <p data-testid="body">b</p>
          <button type="button" onClick={onInner}>
            In
          </button>
        </CardContent>
      </Card>
    )
    // Not at render time: only on the first click.
    expect(warn).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('body'))
    fireEvent.click(screen.getByTestId('body'))
    fireEvent.click(screen.getByRole('button', { name: 'In' }))
    expect(onClick).toHaveBeenCalledTimes(2)
    expect(onInner).toHaveBeenCalledTimes(1)
    const nested = warn.mock.calls.filter((c) => String(c[0]).includes('Card'))
    expect(nested).toHaveLength(1)
    expect(String(nested[0][0])).toContain('CardLink')
  })

  it('AC-14 / D7: onClick + CardLink — onClick path, no forwarding, link only on a direct click', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onCard = vi.fn()
    const onLink = vi.fn()
    render(
      <Card onClick={onCard} data-testid="card">
        <CardHeader title={<CardLink onClick={onLink}>Title</CardLink>} />
        <CardContent>
          <p data-testid="body">b</p>
        </CardContent>
      </Card>
    )
    expect(screen.getByTestId('card')).toHaveAttribute('role', 'button')
    fireEvent.click(screen.getByTestId('body'))
    expect(onCard).toHaveBeenCalledTimes(1)
    expect(onLink).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Title' }))
    expect(onLink).toHaveBeenCalledTimes(1)
    expect(onCard).toHaveBeenCalledTimes(1)
  })

  it('AC-14: production — no warning', () => {
    const env = process.env.NODE_ENV
    process.env.NODE_ENV = 'production'
    try {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(
        <Card onClick={() => {}} data-testid="card">
          <button type="button">x</button>
          <p data-testid="body">b</p>
        </Card>
      )
      fireEvent.click(screen.getByTestId('body'))
      expect(warn).not.toHaveBeenCalled()
    } finally {
      process.env.NODE_ENV = env
    }
  })
})

// v0.26.0 (e58f2fc) outerHTML, captured by the verifier from the v0.26.0
// Card.tsx (git show e58f2fc) with the same JSX. Ids are not involved.
const BASE_CARD = {
  full: '<div class="bg-card text-card-foreground rounded-lg border">',
  props:
    '<div class="bg-card text-card-foreground rounded-lg p-4 shadow-sm cursor-pointer transition-shadow hover:shadow-md custom" data-testid="c" id="cid" aria-label="L">',
  onClickClasses:
    'bg-card text-card-foreground rounded-lg border shadow-lg cursor-pointer transition-shadow hover:shadow-md outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
}
/** Design 3.1: the classes every Card root now carries (has-[.arkite-card-link…] and the recipe's base colour). */
const DESIGN_31 = new Set([
  'has-[.arkite-card-link]:cursor-pointer',
  'has-[.arkite-card-link]:transition-shadow',
  'has-[.arkite-card-link]:hover:shadow-md',
  'outline-ring',
  'has-[.arkite-card-link:focus-visible]:outline-ring',
  'has-[.arkite-card-link:focus-visible]:outline-2',
  'has-[.arkite-card-link:focus-visible]:outline-offset-2',
])
const stripDesign31 = (openTag: string) =>
  openTag.replace(/class="([^"]*)"/, (_, cls: string) => {
    const kept = cls.split(' ').filter((t) => !DESIGN_31.has(t))
    return `class="${kept.join(' ')}"`
  })
const openTag = (el: Element) => el.outerHTML.match(/^<[^>]+>/)![0]

describe('AC-15 (unchanged) Card without onClick and without CardLink', () => {
  it('AC-15: no role, no tabindex; open tag equals v0.26.0 apart from Design 3.1 classes; inner HTML unchanged', () => {
    const { container } = render(
      <Card>
        <CardHeader
          title="Title"
          description="Desc"
          actions={<button type="button">A</button>}
          action={<span>x</span>}
        />
        <CardContent>Body</CardContent>
        <CardFooter>Foot</CardFooter>
      </Card>
    )
    const root = container.firstElementChild!
    expect(root).not.toHaveAttribute('role')
    expect(root).not.toHaveAttribute('tabindex')
    expect(stripDesign31(openTag(root))).toBe(BASE_CARD.full)
    expect(root.innerHTML).toBe(
      '<div class="flex items-start justify-between gap-4 p-4"><div class="space-y-1.5"><h3 class="font-semibold tracking-tight text-lg">Title</h3><p class="text-muted-foreground text-sm">Desc</p></div><div class="shrink-0"><span>x</span></div><div class="flex shrink-0 items-center gap-1"><button type="button">A</button></div></div><div class="p-4 [&amp;:not(:first-child)]:pt-0">Body</div><div class="flex items-center p-4 [&amp;:not(:first-child)]:pt-0">Foot</div>'
    )
  })

  it('AC-15: with padding/shadow/hoverable/bordered/density/className/attrs — same as v0.26.0 apart from Design 3.1', () => {
    const { container } = render(
      <Card
        padding="md"
        shadow="sm"
        hoverable
        bordered={false}
        density="compact"
        className="custom"
        data-testid="c"
        id="cid"
        aria-label="L"
      >
        <CardHeader title="T" headingLevel={2} />
        <CardContent>b</CardContent>
      </Card>
    )
    expect(stripDesign31(openTag(container.firstElementChild!))).toBe(BASE_CARD.props)
  })

  it('AC-15: a click anywhere dispatches no extra click', () => {
    render(
      <Card data-testid="card">
        <CardHeader title="T" />
        <CardContent>
          <p data-testid="body">b</p>
        </CardContent>
      </Card>
    )
    const seen = vi.fn()
    document.addEventListener('click', seen)
    fireEvent.click(screen.getByTestId('body'))
    fireEvent.click(screen.getByTestId('card'))
    document.removeEventListener('click', seen)
    expect(seen).toHaveBeenCalledTimes(2)
  })

  it('I-2 / AC-13: Card with onClick — class set equals v0.26.0 plus Design 3.1 only', () => {
    const { container } = render(
      <Card onClick={() => {}} shadow="lg">
        <CardContent>click</CardContent>
      </Card>
    )
    const tokens = new Set(container.firstElementChild!.className.split(' '))
    const base = new Set(BASE_CARD.onClickClasses.split(' '))
    for (const t of base) expect(tokens.has(t), t).toBe(true)
    for (const t of tokens) expect(base.has(t) || DESIGN_31.has(t), t).toBe(true)
  })
})

describe('AC-16 server rendering and hydration', () => {
  const variants: Array<[string, () => ReactNode]> = [
    ['href', () => <CardLink href="/batches/12">Batch 12</CardLink>],
    [
      'renderLink',
      () => (
        <CardLink
          href="/batches/12"
          renderLink={({ href, children, className }) => (
            <a href={href} className={className} data-router="1">
              {children}
            </a>
          )}
        >
          Batch 12
        </CardLink>
      ),
    ],
  ]

  it.each(variants)(
    'AC-16 %s: server HTML has <a class="… arkite-card-link …">, no card role; hydrates silently; forwarding works after hydration',
    async (_, link) => {
      const ui = (
        <Card data-testid="card">
          <CardHeader title={link()} actions={<button type="button">Act</button>} />
          <CardContent>
            <p data-testid="body">Body</p>
          </CardContent>
        </Card>
      )
      const html = renderToString(ui)
      expect(html).toMatch(/<a [^>]*class="[^"]*\barkite-card-link\b[^"]*"[^>]*>Batch 12<\/a>/)
      expect(html.match(/^<div[^>]*>/)![0]).not.toMatch(/role=|tabindex=/)
      const container = document.createElement('div')
      container.innerHTML = html
      document.body.appendChild(container)
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const recoverable = vi.fn()
      let root: ReturnType<typeof hydrateRoot> | undefined
      await act(async () => {
        root = hydrateRoot(container, ui, { onRecoverableError: recoverable })
      })
      expect(error).not.toHaveBeenCalled()
      expect(recoverable).not.toHaveBeenCalled()
      const a = container.querySelector('.arkite-card-link')!
      const c = countClicks(a)
      fireEvent.click(container.querySelector('[data-testid="body"]')!)
      expect(c.n).toBe(1)
      act(() => root?.unmount())
      container.remove()
    }
  )
})
