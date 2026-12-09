// @vitest-environment node
import { renderToString } from 'react-dom/server'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'
import { Drawer } from '../drawer'
import { AnimatedDrawer, AnimatedModal } from '../motion'
import { Combobox } from '../combobox'

// api-extensions AC-47 / I-6 (server half), written by the verifier: a kept,
// closed dialog renders on the server without a DOM, without throwing, without
// any of its content, and without a console.error. The hydration half is in
// keep-mounted.hydration.acceptance.test.tsx (jsdom).

afterEach(() => vi.restoreAllMocks())

const content = <input aria-label="secret-field" defaultValue="SECRET-CONTENT" />
const cases: [string, ReactElement][] = [
  [
    'Modal',
    <Modal key="m" open={false} onClose={() => {}} title="Kept title" keepMounted>
      {content}
    </Modal>,
  ],
  [
    'Drawer',
    <Drawer key="d" open={false} onClose={() => {}} title="Kept title" keepMounted>
      {content}
    </Drawer>,
  ],
  [
    'AnimatedModal',
    <AnimatedModal key="am" open={false} onClose={() => {}} title="Kept title" keepMounted>
      {content}
    </AnimatedModal>,
  ],
  [
    'AnimatedDrawer',
    <AnimatedDrawer key="ad" open={false} onClose={() => {}} title="Kept title" keepMounted>
      {content}
    </AnimatedDrawer>,
  ],
]

describe('AC-47 keepMounted dialogs on the server', () => {
  it('has no DOM', () => {
    expect(typeof document).toBe('undefined')
  })

  it.each(cases)(
    'AC-47: %s renders without throwing, without content, without console.error',
    (_, el) => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      let html = ''
      expect(() => {
        html = renderToString(<div id="root">{el}</div>)
      }).not.toThrow()
      expect(html).not.toContain('SECRET-CONTENT')
      expect(html).not.toContain('Kept title')
      expect(html).not.toContain('dialog')
      expect(error).not.toHaveBeenCalled()
    }
  )
})

// Review finding (not an AC): S5 added a direct useLayoutEffect to Combobox.
// change D's round-01 established that components must not print
// "useLayoutEffect does nothing on the server" during SSR (bcd5a21).
describe('SSR console (review, Combobox)', () => {
  // round-01 F2: `it.fails` documents the defect; flip to `it` with the fix.
  it.fails('Combobox renders to a string with no console.error', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    renderToString(<Combobox options={[{ value: 'tw', label: '台灣' }]} aria-label="國家" />)
    expect(error).not.toHaveBeenCalled()
  })
})
