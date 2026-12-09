// @vitest-environment node
import { renderToString } from 'react-dom/server'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from './DateRangePicker'
import { Combobox } from '../combobox'
import { TenantSwitcher } from '../tenant-switcher'
import { FormControl, FormField } from '../form'

// api-extensions round-02 (F1, F2 fixes), server half, written by the
// verifier: with no DOM, id-named triggers render without a console.error and
// with the baseline value-only name (no self reference: the label is unknown
// until mount).

afterEach(() => vi.restoreAllMocks())

const RANGE = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const TENANTS = [{ id: 'a', name: 'Acme' }]
const controls: [string, (id?: string) => ReactElement][] = [
  ['Combobox', (id) => <Combobox id={id} options={[{ value: 'tw', label: '台灣' }]} value="tw" />],
  [
    'DateRangePicker calendar',
    (id) => <DateRangePicker id={id} variant="calendar" value={RANGE} />,
  ],
  ['TenantSwitcher', (id) => <TenantSwitcher id={id} tenants={TENANTS} value={TENANTS[0]} />],
]

/** aria-labelledby values on the server HTML's buttons */
const labelledBy = (html: string) =>
  [...html.matchAll(/<button[^>]*?aria-labelledby="([^"]*)"/g)].map((m) => m[1])

describe('round-02: server pass of id-named triggers', () => {
  it('has no DOM', () => expect(typeof document).toBe('undefined'))

  it.each(controls)('%s with id + <label for>: no console.error, no self reference', (_, make) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const html = renderToString(
      <div>
        <label htmlFor="fld">欄位</label>
        {make('fld')}
      </div>
    )
    expect(error).not.toHaveBeenCalled()
    expect(html).toMatch(/<button[^>]*id="fld"/)
    for (const v of labelledBy(html)) expect(v.split(' ')).not.toContain('fld')
  })

  it.each(controls)(
    '%s in a label-less FormField: no console.error, no self reference',
    (_, make) => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const html = renderToString(
        <FormField>
          <FormControl>{make()}</FormControl>
        </FormField>
      )
      expect(error).not.toHaveBeenCalled()
      for (const v of labelledBy(html)) expect(v.split(/\s+/)).toHaveLength(1)
    }
  )
})
