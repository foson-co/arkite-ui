import { act, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { useState, type ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from './DateRangePicker'
import { Combobox } from '../combobox'
import { TenantSwitcher } from '../tenant-switcher'
import { FormControl, FormField } from '../form'

// api-extensions round-02 (F1 fix) in real Chromium, written by the verifier.
// Names come from Chromium's AX tree over CDP (getAXName). Skipped in jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function ax(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
}

const RANGE = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const RANGE_TEXT = '2026-12-01 ~ 2026-12-09'
const TENANTS = [{ id: 'a', name: 'Acme' }]

type Which = 'combobox' | 'drp' | 'ts'
const VALUE: Record<Which, string> = { combobox: '台灣', drp: RANGE_TEXT, ts: 'Acme' }
const SEL: Record<Which, string> = {
  combobox: 'button[role="combobox"]',
  drp: '[data-testid="calendar-trigger"]',
  ts: '[data-ts] button[aria-expanded]',
}
const control = (w: Which, id?: string) =>
  w === 'combobox' ? (
    <Combobox id={id} options={[{ value: 'tw', label: '台灣' }]} value="tw" />
  ) : w === 'drp' ? (
    <DateRangePicker id={id} variant="calendar" value={RANGE} />
  ) : (
    <TenantSwitcher id={id} tenants={TENANTS} value={TENANTS[0]} data-ts="" />
  )
const CASES: Which[] = ['combobox', 'drp', 'ts']

let root: Root | undefined
let host: HTMLElement | undefined
afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = undefined
  vi.restoreAllMocks()
})

describe.skipIf(!realBrowser)('round-02 F1 in Chromium (CDP)', () => {
  it.each(CASES)('%s: id without any <label> -> the value once', async (w) => {
    render(control(w, 'alone'))
    expect((await ax(SEL[w]))!.name).toBe(VALUE[w])
  })

  it.each(CASES)('%s: label-less FormField + FormControl -> the value once', async (w) => {
    render(
      <FormField>
        <FormControl>{control(w)}</FormControl>
      </FormField>
    )
    expect((await ax(SEL[w]))!.name).toBe(VALUE[w])
  })

  it.each(CASES)(
    '%s: id + <label for> after SSR + hydration -> "label value", no console.error',
    async (w) => {
      const el = (
        <div>
          <label htmlFor="fld">欄位</label>
          {control(w, 'fld')}
        </div>
      )
      // renderToString runs with a window here (browser test), so React's
      // server-pass useLayoutEffect warning is a harness artifact; the real
      // server pass is checked under node (trigger-naming.ssr.acceptance).
      host = document.createElement('div')
      host.innerHTML = renderToString(el)
      document.body.appendChild(host)
      // Before hydration: never the value twice (Combobox: the value; DRP/TS:
      // the <label for> text, as the id is already on the trigger).
      const pre = (await ax(SEL[w]))!.name
      expect(pre).not.toBe(`${VALUE[w]} ${VALUE[w]}`)
      expect(pre).toBe(w === 'combobox' ? VALUE[w] : '欄位')
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const recoverable = vi.fn()
      await act(async () => {
        root = hydrateRoot(host!, el, { onRecoverableError: recoverable })
      })
      expect(error).not.toHaveBeenCalled()
      expect(recoverable).not.toHaveBeenCalled()
      expect((await ax(SEL[w]))!.name).toBe(`欄位 ${VALUE[w]}`)
    }
  )

  it.each(CASES)(
    '%s: a <label> added later, then a re-render -> upgrades; removed -> back',
    async (w) => {
      function Host() {
        const [withLabel, setWithLabel] = useState(false)
        return (
          <>
            <button type="button" data-toggle="" onClick={() => setWithLabel((v) => !v)}>
              toggle
            </button>
            {withLabel && <label htmlFor="late">後來的標籤</label>}
            {control(w, 'late')}
          </>
        )
      }
      render(<Host />)
      expect((await ax(SEL[w]))!.name).toBe(VALUE[w])
      act(() => (document.querySelector('[data-toggle]') as HTMLElement).click())
      expect((await ax(SEL[w]))!.name).toBe(`後來的標籤 ${VALUE[w]}`)
      act(() => (document.querySelector('[data-toggle]') as HTMLElement).click())
      expect((await ax(SEL[w]))!.name).toBe(VALUE[w])
    }
  )

  it.each(CASES)(
    '%s: no flash — the first animation frame with the trigger already has the upgraded name',
    async (w) => {
      host = document.createElement('div')
      document.body.appendChild(host)
      const el: ReactElement = (
        <div>
          <label htmlFor="nf">欄位</label>
          {control(w, 'nf')}
        </div>
      )
      const frames: (string | null)[] = []
      const done = new Promise<void>((resolve) => {
        const tick = () => {
          const t = host!.querySelector(SEL[w].replace('[data-ts] ', '')) as HTMLElement | null
          if (t) {
            frames.push(t.getAttribute('aria-labelledby'))
            if (frames.length >= 3) return resolve()
          }
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      // A MutationObserver callback runs at the microtask checkpoint right
      // after the task that inserted the trigger — before the browser can
      // paint. A layout-effect upgrade has already happened by then; a
      // passive-effect upgrade (a later task) has not.
      const atInsertion: (string | null)[] = []
      const observer = new MutationObserver(() => {
        const t = host!.querySelector(SEL[w].replace('[data-ts] ', '')) as HTMLElement | null
        if (t && atInsertion.length === 0) atInsertion.push(t.getAttribute('aria-labelledby'))
      })
      observer.observe(host, { childList: true, subtree: true, attributes: true })
      root = createRoot(host)
      root.render(el) // no act: let React commit on its own schedule
      await done
      observer.disconnect()
      expect(atInsertion[0]?.split(' ')[0]).toBe('nf')
      // rAF callbacks run before the frame paints; the very first one must show the self reference
      expect(frames[0]?.split(' ')[0]).toBe('nf')
      expect(new Set(frames).size).toBe(1)
      expect((await ax(SEL[w].replace('[data-ts] ', '')))!.name).toBe(`欄位 ${VALUE[w]}`)
    }
  )
})
