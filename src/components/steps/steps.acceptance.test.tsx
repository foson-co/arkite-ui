import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { createRef, forwardRef, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { Steps, type StepItem, type StepsProps, type StepsStatus } from './Steps'
import { Timeline, type TimelineItem } from '../timeline'
import { LocaleProvider, enUS as en, zhTW, type PartialArkiteLocale } from '../../locale'
import { __resetWarnings } from '../../utils/deprecate'

// Acceptance suite for api-extensions S2 (AC-20 to AC-35), written by the
// verifier from the Proposal ACs and Design I-7 / I-8. jsdom names come from
// dom-accessibility-api; Chromium names are checked in
// steps.acceptance.keyboard.test.tsx through getAXName (CDP).

const PROPERTY_TIMEOUT = 40_000
const BUDGET = { interruptAfterTimeLimit: 8_000, markInterruptAsFailure: false }

const STATUSES: StepsStatus[] = ['complete', 'current', 'upcoming', 'warning', 'destructive']
const derive = (i: number, cur: number): StepsStatus =>
  i < cur ? 'complete' : i === cur ? 'current' : 'upcoming'
const CONNECTOR: Record<StepsStatus, string> = {
  complete: 'bg-primary',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  current: 'bg-muted-foreground/20',
  upcoming: 'bg-muted-foreground/20',
}
const CONNECTOR_CLASSES = ['bg-primary', 'bg-warning', 'bg-destructive', 'bg-muted-foreground/20']

const mk = (n: number, extra: (i: number) => Partial<StepItem> = () => ({})): StepItem[] =>
  Array.from({ length: n }, (_, i) => ({ label: `L${i}`, ...extra(i) }))

const items = (root: HTMLElement) => [...root.children] as HTMLLIElement[]
const dotOf = (li: HTMLElement) => li.querySelector(':scope > div > div') as HTMLElement
const connectorOf = (li: HTMLElement) =>
  li.querySelector(':scope > div > div:nth-child(2)') as HTMLElement | null
const labelP = (li: HTMLElement) => li.querySelector(':scope > div:nth-child(2) > p') as HTMLElement

beforeEach(() => __resetWarnings())
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe('Steps list semantics (AC-20)', () => {
  it.each([1, 3, 6])('AC-20: n=%i -> <ol> root with n direct <li>, ref is the <ol>', (n) => {
    const ref = createRef<HTMLOListElement>()
    render(<Steps ref={ref} steps={mk(n)} currentStep={0} className="extra" data-testid="s" />)
    const root = screen.getByTestId('s')
    expect(root.tagName).toBe('OL')
    expect(ref.current).toBe(root)
    expect(items(root)).toHaveLength(n)
    for (const li of items(root)) expect(li.tagName).toBe('LI')
    expect(screen.getAllByRole('listitem')).toHaveLength(n)
    expect(root).toHaveClass('flex', 'items-center', 'gap-0', 'extra')
  })

  it('AC-20: vertical keeps flex-col gap-0', () => {
    render(<Steps steps={mk(2)} currentStep={0} orientation="vertical" data-testid="s" />)
    expect(screen.getByTestId('s')).toHaveClass('flex', 'flex-col', 'gap-0')
  })
})

describe('Steps statuses (AC-21 to AC-26)', () => {
  it('AC-21: without status, dot/label/connector classes follow currentStep as in the baseline', () => {
    render(<Steps steps={mk(3)} currentStep={1} data-testid="s" />)
    const [a, b, c] = items(screen.getByTestId('s'))
    expect(dotOf(a)).toHaveClass('bg-primary', 'text-primary-foreground')
    expect(dotOf(a).querySelector('svg')).not.toBeNull()
    expect(dotOf(b)).toHaveClass('border-primary', 'text-link', 'bg-background', 'border-2')
    expect(dotOf(b)).toHaveTextContent('2')
    expect(dotOf(c)).toHaveClass('border-muted-foreground/30', 'text-muted-foreground')
    expect(dotOf(c)).toHaveTextContent('3')
    expect(connectorOf(a)).toHaveClass('bg-primary')
    expect(connectorOf(b)).toHaveClass('bg-muted-foreground/20')
    expect(connectorOf(c)).toBeNull()
    expect(labelP(c)).toHaveClass('text-muted-foreground')
    expect(labelP(a)).not.toHaveClass('text-muted-foreground')
  })

  it('AC-22: explicit status wins, others derive (complete, warning, complete)', () => {
    render(
      <Steps
        steps={mk(3, (i) =>
          i === 1 ? { status: 'warning' } : i === 2 ? { status: 'complete' } : {}
        )}
        currentStep={1}
        data-testid="s"
      />
    )
    const [a, b, c] = items(screen.getByTestId('s'))
    expect(dotOf(a)).toHaveClass('bg-primary')
    expect(dotOf(b)).toHaveClass('bg-warning', 'text-warning-foreground')
    expect(dotOf(c)).toHaveClass('bg-primary')
    expect(screen.getByTestId('s').querySelectorAll('[aria-current]')).toHaveLength(0)
    expect(a).toHaveTextContent('Completed')
    expect(b).toHaveTextContent('Warning')
    expect(c).toHaveTextContent('Completed')
  })

  it('AC-23: warning/destructive dots — colors, distinct svg icons, icon override; label muted only when upcoming', () => {
    render(
      <Steps
        steps={[
          { label: 'c', status: 'complete' },
          { label: 'w', status: 'warning' },
          { label: 'd', status: 'destructive' },
          { label: 'wi', status: 'warning', icon: <i data-testid="icon-w" /> },
          { label: 'di', status: 'destructive', icon: <i data-testid="icon-d" /> },
          { label: 'u', status: 'upcoming' },
        ]}
        currentStep={0}
        data-testid="s"
      />
    )
    const li = items(screen.getByTestId('s'))
    expect(dotOf(li[1])).toHaveClass('bg-warning', 'text-warning-foreground')
    expect(dotOf(li[2])).toHaveClass('bg-destructive', 'text-destructive-foreground')
    const svgC = dotOf(li[0]).querySelector('svg')!.innerHTML
    const svgW = dotOf(li[1]).querySelector('svg')!.innerHTML
    const svgD = dotOf(li[2]).querySelector('svg')!.innerHTML
    expect(new Set([svgC, svgW, svgD]).size).toBe(3)
    expect(within(dotOf(li[3])).getByTestId('icon-w')).toBeInTheDocument()
    expect(dotOf(li[3]).querySelector('svg')).toBeNull()
    expect(within(dotOf(li[4])).getByTestId('icon-d')).toBeInTheDocument()
    for (let i = 0; i < 5; i++) expect(labelP(li[i])).not.toHaveClass('text-muted-foreground')
    expect(labelP(li[5])).toHaveClass('text-muted-foreground')
  })

  it(
    'AC-24 [property]: n-1 connectors; connector i colored by eff(i), exactly one color class; aria-current count == #current',
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 8 }).chain((n) =>
            fc.tuple(
              fc.constant(n),
              fc.array(fc.option(fc.constantFrom(...STATUSES), { nil: undefined }), {
                minLength: n,
                maxLength: n,
              }),
              fc.integer({ min: -1, max: n }),
              fc.array(fc.constantFrom('none', 'href', 'click'), { minLength: n, maxLength: n })
            )
          ),
          ([n, sts, cur, kinds]) => {
            cleanup()
            vi.spyOn(console, 'warn').mockImplementation(() => {})
            const steps = mk(n, (i) => ({
              status: sts[i],
              ...(kinds[i] === 'href' ? { href: `/s${i}` } : {}),
              ...(kinds[i] === 'click' ? { onClick: () => {} } : {}),
            }))
            render(<Steps steps={steps} currentStep={cur} data-testid="s" />)
            const root = screen.getByTestId('s')
            const lis = items(root)
            const eff = sts.map((s, i) => s ?? derive(i, cur))
            let connectors = 0
            lis.forEach((li, i) => {
              const conn = connectorOf(li)
              if (i === n - 1) {
                expect(conn).toBeNull()
                return
              }
              connectors++
              const present = CONNECTOR_CLASSES.filter((c) => conn!.classList.contains(c))
              expect(present).toEqual([CONNECTOR[eff[i]]])
            })
            expect(connectors).toBe(n - 1)
            const currents = root.querySelectorAll('[aria-current="step"]')
            expect(currents).toHaveLength(eff.filter((e) => e === 'current').length)
            expect(root.querySelectorAll('[aria-current]')).toHaveLength(currents.length)
          }
        ),
        { numRuns: 150, ...BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it('AC-25: aria-current on the link/button for interactive steps, on the <li> otherwise; nowhere else', () => {
    const { rerender } = render(
      <Steps
        steps={mk(3, (i) => (i === 1 ? { href: '/b' } : {}))}
        currentStep={1}
        data-testid="s"
      />
    )
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('aria-current', 'step')
    expect(screen.getByTestId('s').querySelectorAll('[aria-current]')).toHaveLength(1)
    rerender(
      <Steps
        steps={mk(3, (i) => (i === 1 ? { onClick: () => {} } : {}))}
        currentStep={1}
        data-testid="s"
      />
    )
    expect(screen.getByRole('button')).toHaveAttribute('aria-current', 'step')
    expect(screen.getByTestId('s').querySelectorAll('[aria-current]')).toHaveLength(1)
    rerender(<Steps steps={mk(3)} currentStep={1} data-testid="s" />)
    expect(items(screen.getByTestId('s'))[1]).toHaveAttribute('aria-current', 'step')
    expect(screen.getByTestId('s').querySelectorAll('[aria-current]')).toHaveLength(1)
  })

  it('AC-25: more than one current -> all marked, one dev warning; production silent', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const steps = mk(3, (i) => (i === 2 ? { status: 'current' } : {}))
    const { rerender } = render(<Steps steps={steps} currentStep={0} data-testid="s" />)
    rerender(<Steps steps={[...steps]} currentStep={0} data-testid="s" />)
    expect(screen.getByTestId('s').querySelectorAll('[aria-current="step"]')).toHaveLength(2)
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('Steps'))).toHaveLength(1)
    cleanup()
    __resetWarnings()
    warn.mockClear()
    vi.stubEnv('NODE_ENV', 'production')
    render(<Steps steps={steps} currentStep={0} />)
    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    ['en', en, 'Completed', 'Warning', 'Error'],
    ['zh-TW', zhTW, '已完成', '警告', '錯誤'],
  ] as const)(
    'AC-26 (%s): sr-only status text after the label; dot aria-hidden; current/upcoming have none',
    (_, loc, c, w, d) => {
      render(
        <LocaleProvider locale={loc}>
          <Steps
            steps={[
              { label: 'A', status: 'complete' },
              { label: 'B', status: 'warning' },
              { label: 'C', status: 'destructive' },
              { label: 'D', status: 'current' },
              { label: 'E', status: 'upcoming' },
            ]}
            currentStep={0}
            data-testid="s"
          />
        </LocaleProvider>
      )
      const li = items(screen.getByTestId('s'))
      const sr = (el: HTMLElement) => [...el.querySelectorAll('.sr-only')].map((s) => s.textContent)
      expect(sr(labelP(li[0]))).toEqual([c])
      expect(sr(labelP(li[1]))).toEqual([w])
      expect(sr(labelP(li[2]))).toEqual([d])
      expect(sr(labelP(li[3]))).toEqual([])
      expect(sr(labelP(li[4]))).toEqual([])
      for (const x of li) expect(dotOf(x)).toHaveAttribute('aria-hidden', 'true')
    }
  )

  it('AC-26: interactive step name is "label status" (zh-TW 「價格 已完成」)', () => {
    render(
      <LocaleProvider locale={zhTW}>
        <Steps
          steps={[
            { label: '價格', status: 'complete', href: '/p' },
            { label: '審核', onClick: () => {} },
          ]}
          currentStep={1}
        />
      </LocaleProvider>
    )
    expect(screen.getByRole('link')).toHaveAccessibleName('價格 已完成')
    expect(screen.getByRole('button')).toHaveAccessibleName('審核')
  })

  it('AC-26: a LocaleProvider override of steps.complete is used', () => {
    const override: PartialArkiteLocale = { steps: { complete: 'Done!' } }
    render(
      <LocaleProvider locale={override}>
        <Steps steps={mk(2)} currentStep={1} data-testid="s" />
      </LocaleProvider>
    )
    expect(items(screen.getByTestId('s'))[0].querySelector('.sr-only')).toHaveTextContent('Done!')
  })
})

describe('Steps actions (AC-27 to AC-30)', () => {
  it('AC-27: hint after description (muted xs); interactive description = description, hint', () => {
    render(
      <Steps
        steps={[
          { label: 'Pics', description: 'Upload', hint: 'Too small', href: '/p' },
          { label: 'X', description: 'dx', hint: 'hx' },
        ]}
        currentStep={1}
        data-testid="s"
      />
    )
    const [a, b] = items(screen.getByTestId('s'))
    const ps = [...a.querySelectorAll(':scope > div:nth-child(2) > p')]
    expect(ps.map((p) => p.textContent)).toEqual(['Pics Completed', 'Upload', 'Too small'])
    expect(ps[2]).toHaveClass('text-muted-foreground', 'text-xs')
    const link = screen.getByRole('link')
    expect(link).toHaveAccessibleDescription('Upload Too small')
    for (const id of link.getAttribute('aria-describedby')!.split(' '))
      expect(document.getElementById(id)).not.toBeNull()
    // non-interactive: hint rendered, nothing focusable
    expect(b).toHaveTextContent('hx')
  })

  it('AC-28: href without renderLink -> <a href> with outset ring and underline classes', () => {
    render(<Steps steps={[{ label: 'A', href: '/a' }]} currentStep={1} />)
    const a = screen.getByRole('link')
    expect(a.tagName).toBe('A')
    expect(a).toHaveAttribute('href', '/a')
    expect(a).toHaveClass('underline', 'underline-offset-4', 'hover:decoration-2')
    expect(a.className).toMatch(/focus-visible:outline/)
    expect(a.className).not.toMatch(/-outline-offset-2/)
  })

  it('AC-28: renderLink gets {href, children, className, active}; aria-current cloned when active', () => {
    const RouterLink = forwardRef<
      HTMLAnchorElement,
      { to: string; className?: string; children: ReactNode; 'aria-current'?: 'step' }
    >(({ to, children, ...rest }, ref) => (
      <a ref={ref} href={`#${to}`} data-router="" {...rest}>
        {children}
      </a>
    ))
    const renderLink = vi.fn(
      ({
        href,
        children,
        className,
      }: {
        href: string
        children: ReactNode
        className?: string
        active?: boolean
      }) => (
        <RouterLink to={href} className={className}>
          {children}
        </RouterLink>
      )
    )
    render(
      <Steps
        steps={[
          { label: 'A', href: '/a' },
          { label: 'B', href: '/b' },
        ]}
        currentStep={1}
        renderLink={renderLink}
      />
    )
    const calls = renderLink.mock.calls.map((c) => c[0])
    expect(calls[0]).toMatchObject({ href: '/a', active: false })
    expect(calls[1]).toMatchObject({ href: '/b', active: true })
    expect(Object.keys(calls[0]).sort()).toEqual(['active', 'children', 'className', 'href'])
    expect(typeof calls[0].className).toBe('string')
    const links = screen.getAllByRole('link')
    expect(links[0]).not.toHaveAttribute('aria-current')
    expect(links[1]).toHaveAttribute('aria-current', 'step')
    expect(links[1]).toHaveAttribute('data-router')
  })

  it('AC-28: Fragment / string / array / consumer aria-current are rendered as is', () => {
    const { rerender } = render(
      <Steps
        steps={[{ label: 'A', href: '/a' }]}
        currentStep={0}
        renderLink={({ href, children }) => (
          <>
            <a href={href}>{children}</a>
          </>
        )}
      />
    )
    expect(screen.getByRole('link')).not.toHaveAttribute('aria-current')
    rerender(
      <Steps steps={[{ label: 'A', href: '/a' }]} currentStep={0} renderLink={() => 'plain'} />
    )
    expect(screen.getByText('plain')).toBeInTheDocument()
    rerender(
      <Steps
        steps={[{ label: 'A', href: '/a' }]}
        currentStep={0}
        renderLink={({ href }) => [
          <a key="1" href={href}>
            x
          </a>,
        ]}
      />
    )
    expect(screen.getByRole('link')).not.toHaveAttribute('aria-current')
    rerender(
      <Steps
        steps={[{ label: 'A', href: '/a' }]}
        currentStep={0}
        renderLink={({ href, children }) => (
          <a href={href} aria-current="page">
            {children}
          </a>
        )}
      />
    )
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page')
  })

  it('AC-29: onClick only -> <button type=button> with the same classes; click / Enter / Space once each', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Steps steps={[{ label: 'A', onClick }]} currentStep={1} />)
    const b = screen.getByRole('button')
    expect(b).toHaveAttribute('type', 'button')
    expect(b).toHaveClass('underline', 'underline-offset-4', 'hover:decoration-2')
    await user.click(b)
    expect(onClick).toHaveBeenCalledTimes(1)
    b.focus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(2)
    await user.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(3)
  })

  it('AC-29: href + onClick without renderLink -> <a href>, click calls onClick once', () => {
    const onClick = vi.fn((e?: unknown) => e)
    render(<Steps steps={[{ label: 'A', href: '#a', onClick }]} currentStep={1} />)
    const a = screen.getByRole('link')
    expect(a).toHaveAttribute('href', '#a')
    expect(screen.queryByRole('button')).toBeNull()
    fireEvent.click(a)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('AC-30: non-interactive steps contain no a / button / [tabindex]', () => {
    render(
      <Steps
        steps={[{ label: 'A', description: 'd', hint: 'h', status: 'warning' }, { label: 'B' }]}
        currentStep={1}
        data-testid="s"
      />
    )
    expect(screen.getByTestId('s').querySelectorAll('a, button, [tabindex]')).toHaveLength(0)
  })
})

describe('types (AC-31)', () => {
  it('AC-31: five StepsStatus values; error/pending rejected; ref is HTMLOListElement', () => {
    const ok: StepsStatus[] = ['complete', 'current', 'upcoming', 'warning', 'destructive']
    expect(ok).toHaveLength(5)
    // @ts-expect-error — 'error' is not a StepsStatus (DESIGN.md forbids it)
    const bad1: StepItem = { label: 'x', status: 'error' }
    // @ts-expect-error — issue #25's 'pending' is 'upcoming'
    const bad2: StepItem = { label: 'x', status: 'pending' }
    void bad1
    void bad2
    expectTypeOf<StepsProps>().toMatchTypeOf<React.HTMLAttributes<HTMLOListElement>>()
    expectTypeOf<React.ComponentRef<typeof Steps>>().toEqualTypeOf<HTMLOListElement>()
  })
})

describe('Timeline actions (AC-32, AC-33)', () => {
  const base: TimelineItem[] = [
    { date: '2026-12-01', title: 'Created', description: 'by Ann' },
    { date: '2026-12-02', title: 'Paid', description: <span>NT$100</span>, href: '/pay' },
    { title: 'Shipped', onClick: () => {} },
  ]

  it('AC-32: href -> <a>, onClick -> <button>; date and description outside, as description in order', () => {
    render(<Timeline items={base} data-testid="t" />)
    const link = screen.getByRole('link', { name: 'Paid' })
    expect(link).toHaveAttribute('href', '/pay')
    expect(link).toHaveAccessibleDescription('2026-12-02 NT$100')
    expect(link).not.toHaveTextContent('2026')
    expect(link).not.toHaveAttribute('aria-current')
    const btn = screen.getByRole('button', { name: 'Shipped' })
    expect(btn).toHaveAttribute('type', 'button')
    expect(btn).not.toHaveAttribute('aria-describedby')
  })

  it('AC-32: renderLink gets {href, children, className} — no active, no aria-current', () => {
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
        <a href={href} className={className} data-r="">
          {children}
        </a>
      )
    )
    render(<Timeline items={base} renderLink={renderLink} />)
    expect(renderLink).toHaveBeenCalledTimes(1)
    expect(Object.keys(renderLink.mock.calls[0][0]).sort()).toEqual([
      'children',
      'className',
      'href',
    ])
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('data-r')
    expect(link).not.toHaveAttribute('aria-current')
    expect(link).toHaveAccessibleDescription('2026-12-02 NT$100')
  })

  it('AC-32: href + onClick -> <a>, click calls onClick once', () => {
    const onClick = vi.fn()
    render(<Timeline items={[{ title: 'T', href: '#t', onClick }]} />)
    fireEvent.click(screen.getByRole('link'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('AC-33: non-interactive items keep the baseline structure; root is a <div>', () => {
    render(<Timeline items={[base[0]]} data-testid="t" />)
    const root = screen.getByTestId('t')
    expect(root.tagName).toBe('DIV')
    expect(root.querySelectorAll('a, button, [tabindex], [id], [aria-describedby]')).toHaveLength(0)
  })
})

describe('AC-35 locale', () => {
  it('AC-35: en and zh-TW have the three non-empty steps strings; partial override of one key', () => {
    for (const loc of [en, zhTW]) {
      for (const k of ['complete', 'warning', 'destructive'] as const) {
        expect(typeof loc.steps[k]).toBe('string')
        expect(loc.steps[k].trim()).not.toBe('')
      }
    }
    const partial: PartialArkiteLocale = { steps: { warning: 'Heads up' } }
    render(
      <LocaleProvider locale={partial}>
        <Steps
          steps={[
            { label: 'A', status: 'warning' },
            { label: 'B', status: 'complete' },
          ]}
          currentStep={0}
          data-testid="s"
        />
      </LocaleProvider>
    )
    const li = items(screen.getByTestId('s'))
    expect(li[0].querySelector('.sr-only')).toHaveTextContent('Heads up')
    expect(li[1].querySelector('.sr-only')).toHaveTextContent('Completed')
  })
})
