import { act } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from './DateRangePicker'
import { Combobox } from '../combobox'
import { TenantSwitcher } from '../tenant-switcher'
import { FormControl, FormField } from '../form'

// api-extensions round-02 (F1 fix), written by the verifier: server HTML of an
// id-named trigger uses the baseline value-only name (aria-labelledby = the
// value span), hydration logs nothing, and after mount the trigger references
// itself only when a <label> exists.

const RANGE = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const TENANTS = [{ id: 'a', name: 'Acme' }]

type Which = 'combobox' | 'drp' | 'ts'
const control = (w: Which, id?: string) =>
  w === 'combobox' ? (
    <Combobox id={id} options={[{ value: 'tw', label: '台灣' }]} value="tw" />
  ) : w === 'drp' ? (
    <DateRangePicker id={id} variant="calendar" value={RANGE} />
  ) : (
    <TenantSwitcher id={id} tenants={TENANTS} value={TENANTS[0]} />
  )
const triggerOf = (root: ParentNode, w: Which) =>
  (w === 'combobox'
    ? root.querySelector('button[role="combobox"]')
    : w === 'drp'
      ? root.querySelector('[data-testid="calendar-trigger"]')
      : root.querySelector('button[aria-expanded]')) as HTMLElement

const valueOnly = (t: HTMLElement) => {
  const tokens = (t.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)
  // baseline: either no aria-labelledby (DRP/TS) or exactly the value span (Combobox)
  if (tokens.length === 0) return true
  return tokens.length === 1 && t.querySelector(`[id="${tokens[0]}"]`) !== null
}

let root: Root | undefined
let container: HTMLElement | undefined
afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  vi.restoreAllMocks()
})

async function ssrThenHydrate(el: ReactElement) {
  // jsdom has a window, so the server pass takes the layout-effect branch of
  // the isomorphic helper and warns; the real server pass is covered under
  // node (trigger-naming.ssr.acceptance.test.tsx). Spy on hydration only.
  const html = renderToString(el)
  container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const serverSnapshot = container.cloneNode(true) as HTMLElement
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const recoverable = vi.fn()
  await act(async () => {
    root = hydrateRoot(container!, el, { onRecoverableError: recoverable })
  })
  return { error, recoverable, serverSnapshot }
}

const CASES: Which[] = ['combobox', 'drp', 'ts']

describe('round-02 F1: SSR → hydrate', () => {
  it.each(CASES)(
    '%s: id + <label for> — server writes the value-only name, hydrates silently, upgrades after mount',
    async (w) => {
      const el = (
        <div>
          <label htmlFor="fld">欄位</label>
          {control(w, 'fld')}
        </div>
      )
      const { error, recoverable, serverSnapshot } = await ssrThenHydrate(el)
      expect(error).not.toHaveBeenCalled()
      expect(recoverable).not.toHaveBeenCalled()
      const serverTrigger = triggerOf(serverSnapshot, w)
      expect(valueOnly(serverTrigger)).toBe(true)
      const t = triggerOf(container!, w)
      expect(t.id).toBe('fld')
      expect(t.getAttribute('aria-labelledby')!.split(' ')[0]).toBe('fld')
      expect(t).toHaveAccessibleName(/^欄位 /)
    }
  )

  it.each(CASES)(
    '%s: label-less FormField — value-only on server and client, no console.error',
    async (w) => {
      const el = (
        <FormField>
          <FormControl>{control(w)}</FormControl>
        </FormField>
      )
      const { error, recoverable } = await ssrThenHydrate(el)
      expect(error).not.toHaveBeenCalled()
      expect(recoverable).not.toHaveBeenCalled()
      expect(valueOnly(triggerOf(container!, w))).toBe(true)
    }
  )
})
