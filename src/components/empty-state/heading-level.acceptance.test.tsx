import { render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { EmptyState, NoData, NoResults, ErrorState, type EmptyStateProps } from './EmptyState'
import { Alert, type AlertProps } from '../alert'
import { ConfirmDialog, DeleteConfirmDialog, type ConfirmDialogProps } from '../confirm-dialog'
import { ErrorBoundary } from '../error-boundary'
import { LocaleProvider, enUS, zhTW } from '../../locale'

// Acceptance suite for api-extensions S4 (AC-60 to AC-66, AC-63), written by
// the verifier from the Proposal ACs and Design 3.7.

afterEach(() => vi.restoreAllMocks())

const LEVELS = [2, 3, 4, 5, 6] as const
const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')

describe('EmptyState headingLevel (AC-60)', () => {
  it('AC-60: default <h3> with the baseline class', () => {
    render(<EmptyState title="Nothing" />)
    const h = screen.getByRole('heading', { name: 'Nothing' })
    expect(h.tagName).toBe('H3')
    expect(h.className).toBe('text-foreground font-semibold text-lg')
  })

  it.each(LEVELS)('AC-60: headingLevel=%i -> <hN>, same class as the default <h3>', (n) => {
    const { unmount } = render(<EmptyState title="Nothing" />)
    const baseClass = screen.getByRole('heading').className
    unmount()
    render(<EmptyState title="Nothing" headingLevel={n} />)
    const h = screen.getByRole('heading', { level: n, name: 'Nothing' })
    expect(h.tagName).toBe(`H${n}`)
    expect(h.className).toBe(baseClass)
  })

  it.each([
    ['NoResults', NoResults],
    ['NoData', NoData],
    ['ErrorState', ErrorState],
  ] as const)('AC-60: %s forwards headingLevel', (_, Preset) => {
    render(<Preset headingLevel={2} />)
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
  })
})

describe('Alert headingLevel (AC-61)', () => {
  it('AC-61: title without headingLevel is a <p>, not a heading', () => {
    render(<Alert title="Saved" />)
    expect(screen.queryByRole('heading')).toBeNull()
    const p = screen.getByText('Saved')
    expect(p.tagName).toBe('P')
    expect(p.className).toBe('leading-none font-medium')
  })

  it.each(LEVELS)('AC-61: headingLevel=%i -> <hN> with the <p> class', (n) => {
    render(<Alert title="Saved" headingLevel={n} />)
    const h = screen.getByRole('heading', { level: n, name: 'Saved' })
    expect(h.className).toBe('leading-none font-medium')
  })
})

describe('ConfirmDialog title (AC-62)', () => {
  it.each([
    [
      'ConfirmDialog',
      (p: { open: boolean }) => (
        <ConfirmDialog
          {...p}
          onClose={() => {}}
          onConfirm={() => {}}
          title="Delete it?"
          description="Gone for good"
        />
      ),
    ],
    [
      'DeleteConfirmDialog',
      (p: { open: boolean }) => (
        <DeleteConfirmDialog {...p} onClose={() => {}} onConfirm={() => {}} itemName="Row 1" />
      ),
    ],
  ])('AC-62: %s title is an <h2> (id + class kept) naming the alertdialog', (_, ui) => {
    render(ui({ open: true }))
    const dialog = screen.getByRole('alertdialog')
    const h = screen.getByRole('heading', { level: 2 })
    expect(h.className).toBe('text-lg leading-none font-semibold')
    expect(h.id).not.toBe('')
    expect(dialog.getAttribute('aria-labelledby')?.split(' ')).toContain(h.id)
    expect(dialog).toHaveAccessibleName(h.textContent!)
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull()
  })
})

describe('ErrorBoundary fallback (AC-64)', () => {
  function Boom({ message }: { message: string }): never {
    throw new Error(message)
  }
  it.each([
    ['en', enUS, 'An unexpected error occurred.'],
    ['zh-TW', zhTW, '發生未預期的錯誤。'],
    ['override', { emptyState: { unexpectedError: 'Oops (custom)' } }, 'Oops (custom)'],
  ] as const)('AC-64 (%s): empty message -> locale emptyState.unexpectedError', (_, loc, text) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <LocaleProvider locale={loc}>
        <ErrorBoundary>
          <Boom message="" />
        </ErrorBoundary>
      </LocaleProvider>
    )
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('AC-64: non-empty message is shown as before', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <LocaleProvider locale={zhTW}>
        <ErrorBoundary>
          <Boom message="disk full" />
        </ErrorBoundary>
      </LocaleProvider>
    )
    expect(screen.getByText('disk full')).toBeInTheDocument()
    expect(screen.queryByText('發生未預期的錯誤。')).toBeNull()
  })
})

describe('Alert dismiss name (AC-65, AC-66)', () => {
  it.each([
    ['en', enUS, 'Dismiss'],
    ['zh-TW', zhTW, '關閉'],
    ['override', { alert: { dismiss: 'Hide notice' } }, 'Hide notice'],
  ] as const)('AC-65 (%s): close button name = alert.dismiss', (_, loc, name) => {
    render(
      <LocaleProvider locale={loc}>
        <Alert title="Saved" dismissible />
      </LocaleProvider>
    )
    expect(screen.getByRole('button', { name })).toBeInTheDocument()
  })

  it('AC-65: a toast.close override does not change it', () => {
    render(
      <LocaleProvider locale={{ toast: { close: 'TOAST-CLOSE' } }}>
        <Alert title="Saved" dismissible />
      </LocaleProvider>
    )
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'TOAST-CLOSE' })).toBeNull()
  })

  it('AC-65/AC-66: no hard-coded literals left in Alert.tsx / ErrorBoundary.tsx; guard has no exceptions', () => {
    expect(read('src/components/alert/Alert.tsx')).not.toMatch(/>\s*Dismiss\s*</)
    expect(read('src/components/error-boundary/ErrorBoundary.tsx')).not.toContain(
      'An unexpected error occurred.'
    )
    const guard = read('src/components/i18n-literals.test.ts')
    expect(guard).toMatch(/const ALLOWED: AllowedLiteral\[\] = \[\]/)
  })
})

describe('types (AC-63)', () => {
  it('AC-63: headingLevel is 2..6 on EmptyState/Alert; ConfirmDialog has none', () => {
    expectTypeOf<NonNullable<EmptyStateProps['headingLevel']>>().toEqualTypeOf<2 | 3 | 4 | 5 | 6>()
    expectTypeOf<NonNullable<AlertProps['headingLevel']>>().toEqualTypeOf<2 | 3 | 4 | 5 | 6>()
    // @ts-expect-error — 1 is not a heading level here
    const a: EmptyStateProps = { headingLevel: 1 }
    // @ts-expect-error — 7 is not a heading level
    const b: EmptyStateProps = { headingLevel: 7 }
    // @ts-expect-error — 1
    const c: AlertProps = { headingLevel: 1 }
    // @ts-expect-error — 7
    const d: AlertProps = { headingLevel: 7 }
    void [a, b, c, d]
    expectTypeOf<ConfirmDialogProps>().not.toHaveProperty('headingLevel')
  })
})
