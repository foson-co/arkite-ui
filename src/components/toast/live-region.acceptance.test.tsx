import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import { createRef } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Alert, type AlertVariant } from '../alert/Alert'
import {
  Toast,
  ToastContainer,
  ImperativeToastContainer,
  toast,
  useToastStore,
  type ToastVariant,
} from '.'
import { AnimatedToastContainer, useAnimatedToast } from '../motion'
import { LocaleProvider, zhTW } from '../../locale'

// Acceptance suite for a11y-remaining S1 (AC-01, AC-02, AC-04 close-button
// text, AC-05 to AC-08), written by the verifier from the Proposal ACs and
// Design invariants I-1 to I-3, not from the implementation.

beforeAll(() => {
  // AnimatedToast reads prefers-reduced-motion
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: true,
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

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  act(() => toast.dismissAll())
  vi.restoreAllMocks()
})

const PROPERTY_TIMEOUT = 60_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 40_000, markInterruptAsFailure: true }

const LIVE = '[role="status"], [role="alert"]'
const URGENT = new Set(['warning', 'destructive', 'error'])

describe('Alert live role (AC-01, AC-02)', () => {
  it(
    'AC-01 [property]: polite status for info/success/unset, alert for warning/destructive/error, exactly one live element',
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom<AlertVariant | undefined>(
            'info',
            'success',
            'warning',
            'destructive',
            'error',
            undefined
          ),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          (variant, dismissible, icon, withTitle) => {
            const { container } = render(
              <Alert
                variant={variant}
                dismissible={dismissible}
                icon={icon}
                title={withTitle ? 'Heads up' : undefined}
                onClose={() => {}}
              >
                Body text
              </Alert>
            )
            try {
              const root = container.firstElementChild as HTMLElement
              const expected = variant && URGENT.has(variant) ? 'alert' : 'status'
              expect(root.getAttribute('role')).toBe(expected)
              expect(container.querySelectorAll(LIVE)).toHaveLength(1)
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 120, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it(
    'AC-02 [property]: a consumer role always wins over the variant mapping',
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom<AlertVariant | undefined>(
            'info',
            'success',
            'warning',
            'destructive',
            'error',
            undefined
          ),
          fc.constantFrom('alert', 'status', 'note', 'region'),
          (variant, role) => {
            const { container } = render(
              <Alert variant={variant} role={role} aria-label="x">
                Body
              </Alert>
            )
            try {
              expect((container.firstElementChild as HTMLElement).getAttribute('role')).toBe(role)
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 100, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  // Superseded in part by change B (2026-12-09-api-extensions D28, AC-65): the
  // button reads `alert.dismiss` instead of a hard-coded "Dismiss". English is
  // still "Dismiss" (this change's guarantee); zh-TW and overrides follow the
  // locale key, and a `toast.close` override does not reach it.
  it('AC-04: the Alert close button is "Dismiss" in English and follows alert.dismiss (change B D28)', () => {
    const { unmount } = render(
      <Alert dismissible onClose={() => {}}>
        x
      </Alert>
    )
    expect(screen.getByRole('button')).toHaveAccessibleName('Dismiss')
    unmount()

    const { unmount: unmountZh } = render(
      <LocaleProvider locale={zhTW}>
        <Alert dismissible onClose={() => {}}>
          x
        </Alert>
      </LocaleProvider>
    )
    expect(screen.getByRole('button')).toHaveAccessibleName(zhTW.alert.dismiss)
    unmountZh()

    render(
      <LocaleProvider locale={{ alert: { dismiss: 'Hide' }, toast: { close: 'Shut' } }}>
        <Alert dismissible onClose={() => {}}>
          x
        </Alert>
      </LocaleProvider>
    )
    expect(screen.getByRole('button')).toHaveAccessibleName('Hide')
  })
})

describe('Toast live role (AC-05, AC-06)', () => {
  it(
    'AC-05 [property]: urgent variants are alert, the rest (incl. unset and isLoading) are status',
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom<ToastVariant | undefined>(
            'default',
            'success',
            'info',
            'warning',
            'destructive',
            'error',
            undefined
          ),
          fc.boolean(),
          fc.boolean(),
          (variant, isLoading, withAction) => {
            const { container } = render(
              <Toast
                id="t"
                title="Hello"
                variant={variant}
                isLoading={isLoading}
                duration={0}
                action={withAction ? { label: 'Undo', onClick: () => {} } : undefined}
                onClose={() => {}}
              />
            )
            try {
              const root = container.firstElementChild as HTMLElement
              expect(root.getAttribute('role')).toBe(
                variant && URGENT.has(variant) ? 'alert' : 'status'
              )
              expect(container.querySelectorAll(LIVE)).toHaveLength(1)
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 100, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  const apiCases: [string, () => unknown, 'status' | 'alert'][] = [
    ['toast.success', () => toast.success('m', { duration: 0 }), 'status'],
    ['toast.info', () => toast.info('m', { duration: 0 }), 'status'],
    ['toast.show', () => toast.show('m', { duration: 0 }), 'status'],
    ['toast.loading', () => toast.loading('m'), 'status'],
    ['toast.error', () => toast.error('m', { duration: 0 }), 'alert'],
    ['toast.warning', () => toast.warning('m', { duration: 0 }), 'alert'],
    ['toast.fromError', () => toast.fromError(new Error('m'), { duration: 0 }), 'alert'],
  ]

  it.each(apiCases)('AC-06: %s into a rendered ToastContainer -> role=%s', (_, add, role) => {
    const { container } = render(<ToastContainer />)
    act(() => {
      add()
    })
    const root = container.firstElementChild as HTMLElement
    const live = root.querySelectorAll(LIVE)
    expect(live).toHaveLength(1)
    expect(live[0].getAttribute('role')).toBe(role)
    expect(live[0]).toHaveTextContent('m')
  })

  const animatedCases: [string, (a: ReturnType<typeof useAnimatedToast>) => unknown, string][] = [
    ['success', (a) => a.success('m'), 'status'],
    ['info', (a) => a.info('m'), 'status'],
    ['error', (a) => a.error('m'), 'alert'],
    ['warning', (a) => a.warning('m'), 'alert'],
    ['addToast({variant:"error"})', (a) => a({ title: 'm', variant: 'error' }), 'alert'],
  ]

  it.each(animatedCases)(
    'AC-06: AnimatedToastContainer + useAnimatedToast().%s -> role=%s',
    (_, add, role) => {
      let api: ReturnType<typeof useAnimatedToast> | undefined
      function Grab() {
        api = useAnimatedToast()
        return null
      }
      const { container } = render(
        <>
          <Grab />
          <AnimatedToastContainer />
        </>
      )
      act(() => {
        add(api!)
      })
      const live = container.querySelectorAll(LIVE)
      expect(live).toHaveLength(1)
      expect(live[0].getAttribute('role')).toBe(role)
    }
  )
})

describe('Toast container live region (AC-07)', () => {
  const containers = [
    ['ToastContainer', ToastContainer],
    ['ImperativeToastContainer', ImperativeToastContainer],
    ['AnimatedToastContainer', AnimatedToastContainer],
  ] as const

  it.each(containers)(
    'AC-07: %s root is persistent, polite, role-less, and holds every toast',
    (_, Container) => {
      expect(useToastStore.getState().toasts).toHaveLength(0)
      const { container } = render(<Container />)
      const root = container.firstElementChild as HTMLElement
      expect(root).toBeInTheDocument()
      expect(root.getAttribute('aria-live')).toBe('polite')
      expect(root.getAttribute('aria-relevant')).toBe('additions text')
      expect(root.getAttribute('aria-atomic')).toBe('false')
      expect(root.hasAttribute('role')).toBe(false)

      let first = ''
      act(() => {
        first = toast.success('one', { duration: 0 })
        toast.error('two', { duration: 0 })
      })
      expect(container.firstElementChild).toBe(root)
      expect(root.querySelectorAll(LIVE)).toHaveLength(2)
      act(() => toast.dismiss(first))
      // AnimatePresence may keep the exiting node briefly; the root never changes
      expect(container.firstElementChild).toBe(root)
      expect(within(root).getByRole('alert')).toHaveTextContent('two')
      for (const el of document.querySelectorAll(LIVE)) expect(root.contains(el)).toBe(true)
    }
  )

  it('AC-07: the forwarded ref is the live root', () => {
    const ref = createRef<HTMLDivElement>()
    render(<ToastContainer ref={ref} />)
    expect(ref.current?.getAttribute('aria-live')).toBe('polite')
  })
})

describe('Toast close button name follows the locale (AC-08)', () => {
  const locales = [
    ['en', undefined, 'Close'],
    ['zh-TW', zhTW, zhTW.toast.close],
    ['override', { toast: { close: 'Shut it' } }, 'Shut it'],
  ] as const

  it.each(locales)('AC-08: Toast close button under %s', (_, locale, name) => {
    render(
      <LocaleProvider locale={locale}>
        <Toast id="t" title="Hi" duration={0} onClose={() => {}} />
      </LocaleProvider>
    )
    expect(screen.getByRole('button')).toHaveAccessibleName(name)
  })

  it.each(locales)('AC-08: AnimatedToast item close button under %s', (_, locale, name) => {
    render(
      <LocaleProvider locale={locale}>
        <AnimatedToastContainer />
      </LocaleProvider>
    )
    act(() => {
      toast.info('Hi', { duration: 0 })
    })
    expect(screen.getByRole('button')).toHaveAccessibleName(name)
  })

  it('AC-08 sanity: zh-TW close text is not English', () => {
    expect(zhTW.toast.close).not.toBe('Close')
  })

  it('AC-09: clicking the close button still calls onClose once (after the exit delay)', () => {
    vi.useFakeTimers()
    try {
      const onClose = vi.fn()
      render(<Toast id="t" title="Hi" duration={0} onClose={onClose} />)
      fireEvent.click(screen.getByRole('button'))
      act(() => {
        vi.advanceTimersByTime(250)
      })
      expect(onClose).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })
})
