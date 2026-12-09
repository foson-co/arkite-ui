import { act, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  dialogElement,
  type DialogCombo,
  type DialogKind,
} from '../../__fixtures__/popup-name-portal-ssr.scenarios'

// popup-name-portal-ssr AC-22 (Chromium half), written by the verifier: the
// server string is hydrated in the real browser, then Tab / Shift+Tab /
// Escape are typed with real input (vitest/browser userEvent, Playwright) —
// not dispatched events. Skipped under jsdom (portal.hydration.acceptance
// .test.tsx covers the same in jsdom).

const realBrowser = !navigator.userAgent.includes('jsdom')

async function browser() {
  return import('vitest/browser')
}

let root: Root | undefined
let container: HTMLElement | undefined
afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  container = undefined
  document.body.style.overflow = ''
  vi.restoreAllMocks()
})

const app = (el: ReactElement) => (
  <div id="root">
    <p>before</p>
    {el}
    <p>after</p>
  </div>
)

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

describe.skipIf(!realBrowser)('AC-22: after SSR + hydration in Chromium, real keyboard', () => {
  it.each(['Modal', 'AnimatedModal', 'AnimatedDrawer', 'Drawer'] as DialogKind[])(
    'AC-22: %s — focus lands inside, Tab wraps last -> first, Shift+Tab wraps first -> last, Escape closes once',
    async (kind) => {
      const { userEvent } = await browser()
      const onClose = vi.fn()
      const combo: DialogCombo = {
        kind,
        open: true,
        keepMounted: undefined,
        title: true,
        description: true,
        footer: true,
      }
      const el = app(dialogElement(combo, { onClose }))
      const html = renderToString(el)
      container = document.createElement('div')
      container.innerHTML = html
      document.body.appendChild(container)
      document.body.style.overflow = 'auto'
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const recoverable = vi.fn()
      await act(async () => {
        root = hydrateRoot(container!, el, { onRecoverableError: recoverable })
      })
      expect(error).not.toHaveBeenCalled()
      expect(recoverable).not.toHaveBeenCalled()

      const dialog = await waitFor(() => {
        const d = document.body.querySelector('[role="dialog"]') as HTMLElement | null
        expect(d).not.toBeNull()
        return d!
      })
      expect(container.contains(dialog)).toBe(false)
      const focusables = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      await waitFor(() => expect(document.activeElement).toBe(first))
      expect(document.body.style.overflow).toBe('hidden')

      // walk forward with real Tab to the last element, then once more wraps
      for (let i = 1; i < focusables.length; i++) await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(last)
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(first)
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).toBe(last)

      await userEvent.keyboard('{Escape}')
      expect(onClose).toHaveBeenCalledTimes(1)
    }
  )
})
