import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Combobox, type ComboboxProps } from './Combobox'
import { FormControl, FormField, FormMessage } from '../form'
import { LocaleProvider, zhTW } from '../../locale'

// Acceptance suite for api-extensions S5 (AC-70 to AC-77), written by the
// verifier from the Proposal ACs and Design I-9. Names here are
// dom-accessibility-api (JavaScript accname) — evidence for the jsdom half
// only. Chromium names: naming.acceptance.keyboard.test.tsx (getAXName, CDP).

const PROPERTY_TIMEOUT = 60_000
const BUDGET = { interruptAfterTimeLimit: 15_000, markInterruptAsFailure: false }

const OPTIONS = [
  { value: 'tw', label: '台灣' },
  { value: 'jp', label: '日本' },
  { value: 'kr', label: '韓國' },
]

const tokens = (el: Element, attr: string) =>
  (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)
const trigger = () => screen.getByRole('combobox')
function open() {
  fireEvent.click(trigger())
  return screen.getByRole('dialog')
}

afterEach(() => vi.restoreAllMocks())

describe('trigger naming (AC-70 to AC-75)', () => {
  it('AC-70: id + <label for> -> trigger id, name "國家 台灣"; no value -> "國家 Select..."', () => {
    const { rerender } = render(
      <>
        <label htmlFor="country">國家</label>
        <Combobox id="country" options={OPTIONS} value="tw" />
      </>
    )
    expect(trigger()).toHaveAttribute('id', 'country')
    expect(trigger()).toHaveAccessibleName('國家 台灣')
    rerender(
      <>
        <label htmlFor="country">國家</label>
        <Combobox id="country" options={OPTIONS} />
      </>
    )
    expect(trigger()).toHaveAccessibleName('國家 Select...')
  })

  it('AC-71: aria-label -> attribute on the trigger, name "國家 台灣"', () => {
    render(<Combobox aria-label="國家" options={OPTIONS} value="tw" />)
    expect(trigger()).toHaveAttribute('aria-label', '國家')
    expect(trigger()).toHaveAccessibleName('國家 台灣')
  })

  it('AC-72: aria-labelledby -> tokens [lbl, valueId], name "國家 台灣"; wins over aria-label', () => {
    render(
      <>
        <span id="lbl">國家</span>
        <Combobox aria-labelledby="lbl" aria-label="IGNORED" options={OPTIONS} value="tw" />
      </>
    )
    const t = tokens(trigger(), 'aria-labelledby')
    expect(t).toHaveLength(2)
    expect(t[0]).toBe('lbl')
    expect(document.getElementById(t[1])).toHaveTextContent('台灣')
    expect(trigger().contains(document.getElementById(t[1]))).toBe(true)
    expect(trigger()).toHaveAccessibleName('國家 台灣')
  })

  it('AC-73 (must not change): no naming props -> aria-labelledby = valueId only; name = value or placeholder', () => {
    const { rerender } = render(<Combobox options={OPTIONS} value="tw" />)
    const t = tokens(trigger(), 'aria-labelledby')
    expect(t).toHaveLength(1)
    expect(trigger().contains(document.getElementById(t[0]))).toBe(true)
    expect(trigger()).toHaveAccessibleName('台灣')
    expect(trigger()).not.toHaveAttribute('aria-label')
    rerender(<Combobox options={OPTIONS} placeholder="Pick one" />)
    expect(trigger()).toHaveAccessibleName('Pick one')
  })

  it('AC-74: inside FormField/FormControl -> name starts with the label, aria-invalid, description has the error', () => {
    const ui = (errorMessage?: string) => (
      <FormField label="國家" errorMessage={errorMessage}>
        <FormControl>
          <Combobox options={OPTIONS} value="tw" />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const { rerender } = render(ui('必填'))
    expect(trigger()).toHaveAccessibleName(/^國家/)
    expect(trigger()).toHaveAccessibleName('國家 台灣')
    expect(trigger()).toHaveAttribute('aria-invalid', 'true')
    expect(trigger()).toHaveAccessibleDescription(/必填/)
    rerender(ui(undefined))
    expect(trigger()).not.toHaveAttribute('aria-invalid')
    expect(trigger()).toHaveAccessibleName(/^國家/)
  })

  it('AC-75: aria-describedby="hint" + errorMessage -> [hint, errorId]; aria-invalid={false} beats error', () => {
    render(
      <>
        <span id="hint">Pick your country</span>
        <Combobox
          options={OPTIONS}
          aria-describedby="hint"
          errorMessage="必填"
          error
          aria-invalid={false}
        />
      </>
    )
    const t = tokens(trigger(), 'aria-describedby')
    expect(t).toHaveLength(2)
    expect(t[0]).toBe('hint')
    expect(document.getElementById(t[1])).toHaveTextContent('必填')
    expect(trigger()).toHaveAttribute('aria-invalid', 'false')
  })

  it('AC-75: error alone -> aria-invalid=true', () => {
    render(<Combobox options={OPTIONS} error />)
    expect(trigger()).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('AC-76 [property] popup and search naming', () => {
  type Case = {
    id: boolean
    label: boolean
    labelledby: boolean
    asterisk: boolean
    value: boolean
    multiple: boolean
    placeholder: string | undefined
    searchPlaceholder: string | undefined
    zh: boolean
  }

  function renderCase(c: Case) {
    const props: ComboboxProps = {
      options: OPTIONS,
      multiple: c.multiple,
      placeholder: c.placeholder,
      searchPlaceholder: c.searchPlaceholder,
    }
    if (c.id) props.id = 'country'
    if (c.label) props['aria-label'] = '國家AL'
    if (c.labelledby) props['aria-labelledby'] = 'ext-a ext-b'
    if (c.value) props.value = c.multiple ? ['tw', 'jp'] : 'tw'
    const tree = (
      <>
        <span id="ext-a">國家</span>
        <span id="ext-b">（必選）</span>
        {c.id && (
          <label htmlFor="country" data-testid="lbl" className="x">
            國家LF {c.asterisk && <span aria-hidden="true">*</span>}
          </label>
        )}
        <Combobox {...props} />
      </>
    )
    render(c.zh ? <LocaleProvider locale={zhTW}>{tree}</LocaleProvider> : tree)
  }

  it(
    'AC-76: IDREFs resolve; popup never references the trigger; hidden title span; search name; consumer <label> untouched',
    () => {
      fc.assert(
        fc.property(
          fc.record({
            id: fc.boolean(),
            label: fc.boolean(),
            labelledby: fc.boolean(),
            asterisk: fc.boolean(),
            value: fc.boolean(),
            multiple: fc.boolean(),
            placeholder: fc.option(fc.constant('Pick…'), { nil: undefined }),
            searchPlaceholder: fc.option(fc.constant('Find…'), { nil: undefined }),
            zh: fc.boolean(),
          }),
          (c) => {
            cleanup()
            renderCase(c)
            const lbl = document.querySelector('[data-testid="lbl"]')
            const before = lbl ? [...lbl.attributes].map((a) => `${a.name}=${a.value}`).sort() : []
            const t = trigger()
            for (const id of tokens(t, 'aria-labelledby'))
              expect(document.getElementById(id), `trigger token ${id}`).not.toBeNull()
            expect(t).not.toHaveAccessibleName('')
            const dialog = open()
            act(() => {}) // flush the layout effect that reads the label
            const popupTokens = tokens(dialog, 'aria-labelledby')
            expect(popupTokens.length).toBeGreaterThan(0)
            for (const id of popupTokens)
              expect(document.getElementById(id), `popup token ${id}`).not.toBeNull()
            expect(popupTokens).not.toContain(t.id)
            for (const id of popupTokens) expect(document.getElementById(id)).not.toBe(t)
            if (c.labelledby) {
              expect(popupTokens).toEqual(['ext-a', 'ext-b'])
            } else {
              expect(popupTokens).toHaveLength(1)
              const span = document.getElementById(popupTokens[0])!
              expect(span).toHaveAttribute('hidden')
              expect(span.textContent).toBe('')
              expect(span.children).toHaveLength(0)
              expect(dialog.contains(span)).toBe(true)
              const loc = c.zh ? zhTW : { combobox: { placeholder: 'Select...' } }
              const expected = c.label
                ? '國家AL'
                : c.id
                  ? '國家LF'
                  : (c.placeholder ?? loc.combobox.placeholder)
              expect(span.getAttribute('title')).toBe(expected)
            }
            const search = dialog.querySelector('input') as HTMLInputElement
            const searchExpected =
              c.searchPlaceholder ??
              (c.zh ? zhTW : { combobox: { searchPlaceholder: 'Search...' } }).combobox
                .searchPlaceholder
            expect(search).toHaveAccessibleName(searchExpected)
            if (lbl) {
              const after = [...lbl.attributes].map((a) => `${a.name}=${a.value}`).sort()
              expect(after).toEqual(before)
            }
          }
        ),
        { numRuns: 120, ...BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it('AC-76: the label text is read at open time (later label edits show on the next open)', () => {
    render(
      <>
        <label htmlFor="c" data-testid="lbl">
          國家
        </label>
        <Combobox id="c" options={OPTIONS} />
      </>
    )
    screen.getByTestId('lbl').textContent = '地區'
    const dialog = open()
    const span = document.getElementById(dialog.getAttribute('aria-labelledby')!)
    expect(span).toHaveAttribute('title', '地區')
  })
})

describe('AC-77 multi-select aria-selected', () => {
  it('AC-77: multiple -> aria-selected == chosen, independent of the highlight', () => {
    render(<Combobox options={OPTIONS} multiple value={['jp']} aria-label="國家" />)
    const dialog = open()
    const opts = within(dialog).getAllByRole('option')
    expect(opts.map((o) => o.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false'])
    const search = dialog.querySelector('input') as HTMLInputElement
    fireEvent.keyDown(search, { key: 'ArrowDown' })
    fireEvent.keyDown(search, { key: 'ArrowDown' })
    const opts2 = within(dialog).getAllByRole('option')
    expect(opts2.map((o) => o.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false'])
  })

  it('AC-77: single -> aria-selected follows the highlighted option (baseline)', () => {
    render(<Combobox options={OPTIONS} value="kr" aria-label="國家" />)
    const dialog = open()
    const search = dialog.querySelector('input') as HTMLInputElement
    const highlighted = () =>
      search.getAttribute('aria-activedescendant')
        ? document.getElementById(search.getAttribute('aria-activedescendant')!)
        : null
    fireEvent.keyDown(search, { key: 'ArrowDown' })
    const opts = within(dialog).getAllByRole('option')
    const sel = opts.filter((o) => o.getAttribute('aria-selected') === 'true')
    expect(sel).toHaveLength(1)
    expect(sel[0]).toBe(highlighted())
  })
})
