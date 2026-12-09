import { act, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Combobox } from '../components/combobox'
import { DateRangePicker } from '../components/date-picker'
import { FormControl, FormField } from '../components/form'
import { TenantSwitcher } from '../components/tenant-switcher'

// api-extensions round-01 F1: an id alone self-references the trigger only
// once a <label> is known to exist. The server and the first client render
// write the value-only form, so hydration matches; the label upgrade happens
// in a layout effect after hydration.

let root: Root | undefined
let container: HTMLElement | undefined
afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  vi.restoreAllMocks()
})

const RANGE = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const triggers: [string, ReactElement, string][] = [
  [
    'Combobox',
    <Combobox key="cb" options={[{ value: 'tw', label: '台灣' }]} value="tw" />,
    'button[role="combobox"]',
  ],
  [
    'DateRangePicker calendar',
    <DateRangePicker key="drp" variant="calendar" value={RANGE} />,
    '[data-testid="calendar-trigger"]',
  ],
]

const inField = (control: ReactElement, label?: string) => (
  <FormField label={label}>
    <FormControl>{control}</FormControl>
  </FormField>
)

/** Server-renders `el`, hydrates it, and returns the server HTML's element. */
async function hydrate(el: ReactElement, selector: string) {
  const html = renderToString(el)
  container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const serverElement = container.querySelector(selector)!.cloneNode() as Element
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const recoverable = vi.fn()
  await act(async () => {
    root = hydrateRoot(container!, el, { onRecoverableError: recoverable })
  })
  expect(error).not.toHaveBeenCalled()
  expect(recoverable).not.toHaveBeenCalled()
  return serverElement
}

describe('id-only trigger naming (round-01 F1)', () => {
  it.each(triggers)('%s: no <label> -> labelled by its value alone', (_, control, selector) => {
    const { container: c } = render(inField(control))
    const trigger = c.querySelector(selector)!
    // The value span alone (Combobox) or no aria-labelledby (as before).
    expect(trigger.getAttribute('aria-labelledby') ?? '').not.toContain(trigger.id)
  })

  it.each(triggers)('%s: with a <label> -> references itself first', (_, control, selector) => {
    const { container: c } = render(inField(control, '國家'))
    const trigger = c.querySelector(selector)!
    expect(trigger.getAttribute('aria-labelledby')!.split(' ')[0]).toBe(trigger.id)
  })

  it.each(triggers)(
    '%s hydrates without a mismatch and self-references after mount',
    async (_, control, selector) => {
      const server = await hydrate(inField(control, '國家'), selector)
      expect(server.getAttribute('aria-labelledby') ?? '').not.toContain(server.id)
      const trigger = container!.querySelector(selector)!
      expect(trigger.getAttribute('aria-labelledby')!.split(' ')[0]).toBe(trigger.id)
    }
  )

  it('TenantSwitcher: an id with no <label> stays on the trigger, without aria-labelledby', () => {
    const { container: c } = render(
      <TenantSwitcher tenants={[{ id: 'a', name: 'Acme' }]} id="ts" />
    )
    const trigger = c.querySelector('#ts')!
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger).not.toHaveAttribute('aria-labelledby')
  })

  it('TenantSwitcher: hydrates, then self-references once its <label for> is found', async () => {
    const el = (
      <>
        <label htmlFor="ts">租戶</label>
        <TenantSwitcher tenants={[{ id: 'a', name: 'Acme' }]} id="ts" />
      </>
    )
    const server = await hydrate(el, '#ts')
    expect(server).not.toHaveAttribute('aria-labelledby')
    const trigger = container!.querySelector('#ts')!
    expect(trigger.getAttribute('aria-labelledby')!.split(' ')[0]).toBe('ts')
  })
})
