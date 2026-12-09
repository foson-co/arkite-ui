import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import fc from 'fast-check'
import { createRef, useLayoutEffect, type ReactElement } from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'
import { Drawer } from '../drawer'
import { AnimatedDrawer, AnimatedModal } from '../motion'
import { enUS } from '../../locale'
import baseline from '../../__fixtures__/popup-name-portal-ssr-e58f2fc.json'
import {
  dialogComboArb,
  dialogElement,
  dialogRole,
  dialogScenarios,
  dialogSnapshot,
  expectedDialogName,
  type DialogCombo,
  type DialogKind,
} from '../../__fixtures__/popup-name-portal-ssr.scenarios'

// popup-name-portal-ssr S2 acceptance (jsdom): AC-21 [property], AC-22,
// AC-23, AC-24 and Design I-5 / I-7, written by the verifier. Server strings
// are made here in jsdom only to be hydrated; the server pass itself (node,
// no DOM) is portal.ssr.acceptance.test.tsx. Real-keyboard Tab cycling after
// hydration is portal.hydration.acceptance.keyboard.test.tsx (Chromium).

const PROPERTY_TIMEOUT = 60_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 40_000, markInterruptAsFailure: true }

beforeAll(() => {
  // AnimatedModal / AnimatedDrawer read prefers-reduced-motion; reduce, so
  // exit animations finish at once.
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  })
})

const DELETE_TITLE = enUS.confirmDialog.deleteTitle(enUS.confirmDialog.deleteFallbackItem)
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

let root: Root | undefined
let container: HTMLElement | undefined

function teardown() {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  container = undefined
}

afterEach(() => {
  teardown()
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

async function ssrThenHydrate(el: ReactElement) {
  const html = renderToString(app(el))
  container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const recoverable = vi.fn()
  await act(async () => {
    root = hydrateRoot(container!, app(el), { onRecoverableError: recoverable })
  })
  return { html, error, recoverable }
}

const dialogsIn = (role: string) => [...document.body.querySelectorAll(`[role="${role}"]`)]

function nameOf(dialog: Element): string {
  const ids = (dialog.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)
  if (!ids.length) return dialog.getAttribute('aria-label') ?? ''
  return ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ')
}

// ---------------------------------------------------------------------------

async function checkHydration(c: DialogCombo) {
  const { html, error, recoverable } = await ssrThenHydrate(dialogElement(c))
  expect(html).toBe('<div id="root"><p>before</p><p>after</p></div>')
  expect(error).not.toHaveBeenCalled()
  expect(recoverable).not.toHaveBeenCalled()
  const role = dialogRole(c.kind)
  const found = dialogsIn(role)
  if (c.open) {
    expect(found).toHaveLength(1)
    expect(container!.contains(found[0])).toBe(false)
    expect(found[0]).not.toHaveAttribute('hidden')
    const name = expectedDialogName(c, DELETE_TITLE)
    if (name) {
      expect(nameOf(found[0])).toBe(name)
      expect(found[0]).toHaveAccessibleName(name)
    }
  } else if (c.keepMounted) {
    expect(found).toHaveLength(1)
    expect(found[0]).toHaveAttribute('hidden')
    expect(container!.contains(found[0])).toBe(false)
  } else {
    expect(found).toHaveLength(0)
  }
  error.mockRestore()
}

describe('AC-21 [property] dialog family hydrates cleanly', () => {
  it(
    'AC-21: for any dialog x open x keepMounted x content, hydration logs nothing and the dialog appears only after it, outside #root',
    async () => {
      await fc.assert(
        fc.asyncProperty(dialogComboArb, async (c) => {
          try {
            await checkHydration(c)
          } finally {
            teardown()
            document.body.style.overflow = ''
          }
        }),
        { numRuns: 120, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

// ---------------------------------------------------------------------------

const AC22_KINDS: DialogKind[] = ['Modal', 'AnimatedModal', 'AnimatedDrawer', 'Drawer']

describe('AC-22: an open dialog after SSR + hydration behaves like a client-opened one', () => {
  it.each(AC22_KINDS)(
    'AC-22: %s — initial focus, Tab / Shift+Tab cycle, Escape, scroll lock and restore, leaves the DOM on close',
    async (kind) => {
      document.body.style.overflow = 'scroll'
      const onClose = vi.fn()
      const combo: DialogCombo = {
        kind,
        open: true,
        keepMounted: undefined,
        title: true,
        description: true,
        footer: true,
      }
      const { error, recoverable } = await ssrThenHydrate(dialogElement(combo, { onClose }))
      expect(error).not.toHaveBeenCalled()
      expect(recoverable).not.toHaveBeenCalled()

      const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement
      expect(dialog).not.toBeNull()
      const focusables = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)]
      expect(focusables.length).toBeGreaterThan(1)
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      // initial focus: the first focusable element of the dialog
      expect(dialog.contains(document.activeElement)).toBe(true)
      expect(document.activeElement).toBe(first)
      // trap
      act(() => last.focus())
      fireEvent.keyDown(last, { key: 'Tab' })
      expect(document.activeElement).toBe(first)
      fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
      expect(document.activeElement).toBe(last)
      // Escape
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onClose).toHaveBeenCalledTimes(1)
      // scroll lock
      expect(document.body.style.overflow).toBe('hidden')

      // close
      await act(async () => {
        root!.render(app(dialogElement({ ...combo, open: false }, { onClose })))
      })
      expect(document.body.style.overflow).toBe('scroll')
      if (kind === 'Drawer') {
        const panel = dialog.querySelector('.transition-transform') as HTMLElement
        fireEvent.transitionEnd(panel)
      }
      await waitFor(() => expect(document.body.querySelector('[role="dialog"]')).toBeNull())
    }
  )
})

// ---------------------------------------------------------------------------

const AC23_KINDS: DialogKind[] = [
  'Modal',
  'AnimatedModal',
  'AnimatedDrawer',
  'ConfirmDialog',
  'DeleteConfirmDialog',
  'Drawer',
]

describe('AC-23 (not to change): purely client-side, an open dialog is there in the first commit', () => {
  it.each(AC23_KINDS)('AC-23: %s', async (kind) => {
    const role = dialogRole(kind)
    const seen: (Element | null)[] = []
    function Probe() {
      useLayoutEffect(() => {
        seen.push(document.querySelector(`[role="${role}"]`))
      }, [])
      return null
    }
    const combo: DialogCombo = {
      kind,
      open: true,
      keepMounted: undefined,
      title: true,
      description: true,
      footer: kind !== 'ConfirmDialog' && kind !== 'DeleteConfirmDialog',
    }
    render(
      <>
        <Probe />
        {dialogElement(combo)}
      </>
    )
    expect(seen).toHaveLength(1)
    if (kind === 'Drawer') {
      // baseline: Drawer mounts its panel from an effect (isVisible), not in the first commit
      expect(seen[0]).toBeNull()
      await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    } else {
      expect(seen[0]).not.toBeNull()
    }
    if (kind === 'Modal' || kind === 'AnimatedModal' || kind === 'AnimatedDrawer') {
      const dialog = document.querySelector('[role="dialog"]')!
      expect(document.activeElement).toBe(dialog.querySelector(FOCUSABLE))
    }
  })
})

// ---------------------------------------------------------------------------

describe('AC-24 (not to change): client-side DOM and semantics equal the e58f2fc baseline', () => {
  it.each(Object.keys(dialogScenarios))('AC-24: open %s, sorted-attribute DOM', async (key) => {
    const snap = await dialogSnapshot(dialogScenarios[key]())
    expect(snap).toBe((baseline.dialog as Record<string, string>)[key])
    cleanup()
  })

  it.each(['Modal', 'Drawer', 'AnimatedModal', 'AnimatedDrawer'] as const)(
    'AC-24: %s keepMounted closed — not in the first client commit, hidden after mount',
    async (kind) => {
      const seen: (Element | null)[] = []
      function Probe() {
        useLayoutEffect(() => {
          seen.push(document.querySelector('[role="dialog"]'))
        }, [])
        return null
      }
      render(
        <>
          <Probe />
          {dialogElement({
            kind,
            open: false,
            keepMounted: true,
            title: true,
            description: false,
            footer: false,
          })}
        </>
      )
      expect(seen).toEqual([null])
      await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
      expect(document.querySelector('[role="dialog"]')).toHaveAttribute('hidden')
    }
  )

  it.each([
    ['Modal', Modal],
    ['Drawer', Drawer],
    ['AnimatedModal', AnimatedModal],
    ['AnimatedDrawer', AnimatedDrawer],
  ] as const)('AC-24: %s ref points at the panel', async (_, Component) => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Component ref={ref} open onClose={() => {}} title="T">
        body
      </Component>
    )
    await waitFor(() => expect(ref.current).not.toBeNull())
    expect(ref.current!.className).toContain('bg-card')
    expect(ref.current!.closest('[role="dialog"]')).not.toBeNull()
    expect(ref.current!.getAttribute('role')).toBeNull()
  })
})
