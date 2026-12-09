// @vitest-environment node
import { renderToString } from 'react-dom/server'
import fc from 'fast-check'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  BODY_MARKER,
  TITLE,
  allDialogCombos,
  dialogComboArb,
  dialogElement,
  type DialogCombo,
} from '../../__fixtures__/popup-name-portal-ssr.scenarios'

// popup-name-portal-ssr AC-20 [property] / I-6, and the dialog half of AC-26's
// shared SSR scan, written by the verifier. This is the SSR test the portal
// guard (src/components/portal-ssr.guard.test.ts) names for Modal, Drawer,
// AnimatedModal and AnimatedDrawer. Hydration of the same space is in
// portal.hydration.acceptance.test.tsx.

afterEach(() => vi.restoreAllMocks())

const EXPECTED = '<div id="root"><p>before</p><p>after</p></div>'

function ssr(c: DialogCombo) {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    let html = ''
    let thrown: unknown
    try {
      html = renderToString(
        <div id="root">
          <p>before</p>
          {dialogElement(c)}
          <p>after</p>
        </div>
      )
    } catch (e) {
      thrown = e
    }
    return { html, thrown, errors: error.mock.calls.length }
  } finally {
    error.mockRestore()
  }
}

describe('AC-20 dialog family on the server', () => {
  it('runs without a DOM', () => {
    expect(typeof document).toBe('undefined')
    expect(typeof window).toBe('undefined')
  })

  it('AC-20 [property]: any dialog x open x keepMounted x title/description/footer renders nothing, throws nothing, logs nothing', () => {
    fc.assert(
      fc.property(dialogComboArb, (c) => {
        const { html, thrown, errors } = ssr(c)
        expect(thrown).toBeUndefined()
        expect(errors).toBe(0)
        expect(html).toBe(EXPECTED)
      }),
      { numRuns: 300 }
    )
  })

  // The same space, enumerated, so every combination is named in the report.
  it.each(
    allDialogCombos().map(
      (c) => [`${c.kind} open=${c.open} keepMounted=${c.keepMounted}`, c] as const
    )
  )('AC-20 / AC-26: %s', (_, c) => {
    const { html, thrown, errors } = ssr(c)
    expect(thrown).toBeUndefined()
    expect(errors).toBe(0)
    expect(html).toBe(EXPECTED)
    expect(html).not.toContain(BODY_MARKER)
    expect(html).not.toContain(TITLE)
    expect(html).not.toMatch(/role="(alert)?dialog"/)
  })
})
