import { cleanup, render, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FilterBarGroup } from './FilterBar'
import { LoadingOverlay } from '../loading-overlay/LoadingOverlay'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/Popover'
import { LocaleProvider, zhTW } from '../../locale'

// Acceptance suite for a11y-remaining S4 (AC-50 to AC-53, AC-56), written by
// the verifier from the Proposal ACs and Design I-7.

const PROPERTY_TIMEOUT = 60_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 40_000, markInterruptAsFailure: true }

afterEach(() => vi.restoreAllMocks())

describe('LoadingOverlay names its status after the visible label (AC-50, AC-51)', () => {
  it.each([false, true])(
    'AC-50 (fullscreen=%s): one status, named "儲存中" via aria-labelledby',
    (fs) => {
      render(<LoadingOverlay label="儲存中" fullscreen={fs} />)
      const statuses = screen.getAllByRole('status')
      expect(statuses).toHaveLength(1)
      const status = statuses[0]
      expect(status).toHaveAccessibleName('儲存中')
      const ids = (status.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)
      expect(ids).toHaveLength(1)
      const target = document.getElementById(ids[0])!
      expect(target).toHaveTextContent('儲存中')
      // Still shown on screen: not hidden, not aria-hidden, not sr-only
      expect(target).toBeVisible()
      expect(target.closest('[aria-hidden="true"]')).toBeNull()
      expect(target.className).not.toMatch(/sr-only/)
    }
  )

  it('AC-51: no label -> locale spinner.loading (en, zh-TW)', () => {
    const { unmount } = render(<LoadingOverlay />)
    expect(screen.getByRole('status')).toHaveAccessibleName('Loading')
    unmount()
    render(
      <LocaleProvider locale={zhTW}>
        <LoadingOverlay />
      </LocaleProvider>
    )
    expect(screen.getByRole('status')).toHaveAccessibleName(zhTW.spinner.loading)
  })

  it('AC-51: children replace spinner and label; open={false} renders nothing', () => {
    const { container, rerender } = render(
      <LoadingOverlay label="儲存中">
        <p>Custom</p>
      </LoadingOverlay>
    )
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByText('儲存中')).toBeNull()
    rerender(<LoadingOverlay open={false} label="儲存中" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('AC-50 / I-8: two overlays use distinct ids', () => {
    render(
      <>
        <LoadingOverlay label="A" />
        <LoadingOverlay label="B" />
      </>
    )
    const [a, b] = screen.getAllByRole('status')
    expect(a).toHaveAccessibleName('A')
    expect(b).toHaveAccessibleName('B')
  })
})

describe('FilterBarGroup naming (AC-52, AC-53)', () => {
  it('AC-52: ReactNode label -> aria-labelledby to the visible label, no aria-label', () => {
    render(
      <FilterBarGroup
        label={
          <>
            <svg aria-hidden="true" />
            期間
          </>
        }
      >
        <button type="button">x</button>
      </FilterBarGroup>
    )
    const group = screen.getByRole('group')
    expect(group).toHaveAccessibleName('期間')
    expect(group).not.toHaveAttribute('aria-label')
    const target = document.getElementById(group.getAttribute('aria-labelledby')!)!
    expect(target).toHaveTextContent('期間')
    expect(target).toBeVisible()
    expect(group.contains(target)).toBe(true)
  })

  it('AC-52: string label -> aria-label="Period", no aria-labelledby', () => {
    render(
      <FilterBarGroup label="Period">
        <button type="button">x</button>
      </FilterBarGroup>
    )
    const group = screen.getByRole('group')
    expect(group).toHaveAttribute('aria-label', 'Period')
    expect(group).not.toHaveAttribute('aria-labelledby')
    expect(group).toHaveAccessibleName('Period')
  })

  it(
    'AC-53 [property]: consumer naming takes precedence; the group always has a name',
    () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          fc.option(fc.constantFrom('Consumer label', '自訂'), { nil: undefined }),
          fc.boolean(),
          fc.boolean(),
          (stringLabel, consumerLabel, consumerLabelledBy, explicitUndefined) => {
            // "Not given" is either an absent key or an explicit undefined, the
            // way a wrapper forwards an optional prop (round-01 F1)
            const absent = explicitUndefined ? undefined : null
            const { container } = render(
              <div>
                <span id="ext-group-name">External name</span>
                <FilterBarGroup
                  label={stringLabel ? 'Period' : <strong>Node label</strong>}
                  {...(consumerLabel !== undefined
                    ? { 'aria-label': consumerLabel }
                    : absent === undefined
                      ? { 'aria-label': undefined }
                      : {})}
                  {...(consumerLabelledBy
                    ? { 'aria-labelledby': 'ext-group-name' }
                    : absent === undefined
                      ? { 'aria-labelledby': undefined }
                      : {})}
                >
                  <button type="button">x</button>
                </FilterBarGroup>
              </div>
            )
            try {
              const group = within(container).getByRole('group')
              if (consumerLabelledBy) {
                expect(group.getAttribute('aria-labelledby')).toBe('ext-group-name')
                expect(group).toHaveAccessibleName('External name')
              } else if (consumerLabel !== undefined) {
                expect(group).toHaveAttribute('aria-label', consumerLabel)
                expect(group).not.toHaveAttribute('aria-labelledby')
                expect(group).toHaveAccessibleName(consumerLabel)
              } else if (stringLabel) {
                expect(group).toHaveAttribute('aria-label', 'Period')
                expect(group).not.toHaveAttribute('aria-labelledby')
              } else {
                expect(group).not.toHaveAttribute('aria-label')
                expect(group).toHaveAccessibleName('Node label')
              }
              expect(group).toHaveAccessibleName(/\S/)
              for (const id of (group.getAttribute('aria-labelledby') ?? '').split(/\s+/)) {
                if (id) expect(document.getElementById(id)).not.toBeNull()
              }
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 60, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

describe('FilterBarGroup with explicitly-undefined naming props (AC-53, round-01 F1)', () => {
  // FINDING (round-01 F1): an explicit `aria-labelledby={undefined}` /
  // `aria-label={undefined}` — what a wrapper forwarding optional props passes —
  // is spread after the internal name and erases it, so the group has no name.
  // The component itself treats undefined as "consumer named nothing"
  // (`!= null`), and AC-53 requires a non-empty name. Fixed in round-01 FIX;
  // these are now regression guards.
  it('AC-53: ReactNode label + aria-labelledby={undefined} keeps the label as the name', () => {
    render(
      <FilterBarGroup label={<strong>Node label</strong>} aria-labelledby={undefined}>
        <button type="button">x</button>
      </FilterBarGroup>
    )
    expect(screen.getByRole('group')).toHaveAccessibleName('Node label')
  })

  it('AC-53: string label + aria-label={undefined} keeps aria-label="Period"', () => {
    render(
      <FilterBarGroup label="Period" aria-label={undefined}>
        <button type="button">x</button>
      </FilterBarGroup>
    )
    expect(screen.getByRole('group')).toHaveAccessibleName('Period')
  })
})

describe('PopoverContent adds nothing (AC-56)', () => {
  it('AC-56: unnamed content gets no naming attributes and no dev warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog).not.toHaveAttribute('aria-label')
    expect(dialog).not.toHaveAttribute('aria-labelledby')
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
  })
})
