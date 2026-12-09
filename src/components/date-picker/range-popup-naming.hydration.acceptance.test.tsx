import { act } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from './DateRangePicker'
import { LocaleProvider, zhTW } from '../../locale'

// popup-name-portal-ssr AC-07 (hydration half) and I-5, written by the
// verifier. The server half under node (`typeof window === 'undefined'`, no
// console.error) is in ssr.test.tsx's `cases`; here the server string is
// produced in jsdom only to be hydrated, so console.error is watched during
// hydration alone (same split as trigger-naming.hydration.acceptance.test.tsx).

const EN = 'Select date range'

let root: Root | undefined
let container: HTMLElement | undefined
afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  container = undefined
  vi.restoreAllMocks()
})

async function ssrThenHydrate(el: ReactElement) {
  const html = renderToString(el)
  container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const server = container.cloneNode(true) as HTMLElement
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const recoverable = vi.fn()
  await act(async () => {
    root = hydrateRoot(container!, el, { onRecoverableError: recoverable })
  })
  return { html, server, error, recoverable }
}

const popupOf = (root: ParentNode) =>
  root.querySelector('[data-testid="calendar-popover"]') as HTMLElement | null

function nameOf(popup: HTMLElement): string {
  const ids = (popup.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)
  if (!ids.length) return popup.getAttribute('aria-label') ?? ''
  return ids
    .map((id) => {
      const ref = document.getElementById(id)!
      return (ref.textContent ?? '').trim() || ref.getAttribute('title') || ''
    })
    .join(' ')
}

describe('AC-07: calendar popup name through SSR and hydration', () => {
  it('AC-07: aria-label="住宿" defaultOpen -> the server output already has the 住宿 name element; hydration is silent', async () => {
    const el = <DateRangePicker variant="calendar" aria-label="住宿" defaultOpen />
    const { html, server, error, recoverable } = await ssrThenHydrate(el)
    // server output: hidden title span carrying the field name, referenced by the popup
    const serverPopup = popupOf(server)!
    expect(serverPopup).not.toBeNull()
    const ids = serverPopup.getAttribute('aria-labelledby')!.split(' ')
    const nameSpan = server.querySelector(`[id="${ids[0]}"]`)!
    expect(nameSpan).toHaveAttribute('title', '住宿')
    expect(nameSpan).toHaveAttribute('hidden')
    expect(html).not.toContain('>住宿<')
    expect(error).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
    expect(nameOf(popupOf(container!)!)).toBe(`住宿 ${EN}`)
  })

  it('AC-07: <label for> + id + defaultOpen -> server writes the no-source form, hydration is silent, then "統計期間 Select date range"', async () => {
    const el = (
      <div>
        <label htmlFor="p">統計期間</label>
        <DateRangePicker variant="calendar" id="p" defaultOpen />
      </div>
    )
    const { server, error, recoverable } = await ssrThenHydrate(el)
    // I-5: the server cannot read <label>; it writes the 0.26.0 shape
    const serverPopup = popupOf(server)!
    expect(serverPopup).toHaveAttribute('aria-label', EN)
    expect(serverPopup).not.toHaveAttribute('aria-labelledby')
    expect(error).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
    const popup = popupOf(container!)!
    expect(nameOf(popup)).toBe(`統計期間 ${EN}`)
    expect(popup).toHaveAccessibleName(`統計期間 ${EN}`)
    expect(popup).not.toHaveAttribute('aria-label')
  })

  it('AC-07: consumer aria-labelledby + defaultOpen, zh-TW -> same on server and client, silent hydration', async () => {
    const el = (
      <LocaleProvider locale={zhTW}>
        <span id="ext">外部標籤</span>
        <DateRangePicker variant="calendar" aria-labelledby="ext" defaultOpen />
      </LocaleProvider>
    )
    const { server, error, recoverable } = await ssrThenHydrate(el)
    expect(popupOf(server)!.getAttribute('aria-labelledby')!.split(' ')[0]).toBe('ext')
    expect(error).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
    expect(nameOf(popupOf(container!)!)).toBe(`外部標籤 ${zhTW.dateRangePicker.selectRange}`)
  })

  it('AC-07 / I-5: no source + defaultOpen -> silent hydration, baseline aria-label', async () => {
    const { error, recoverable } = await ssrThenHydrate(
      <DateRangePicker variant="calendar" id="q" defaultOpen />
    )
    expect(error).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
    const popup = popupOf(container!)!
    expect(popup).toHaveAttribute('aria-label', EN)
    expect(popup).not.toHaveAttribute('aria-labelledby')
  })
})
