import { act } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'
import { Drawer } from '../drawer'
import { AnimatedDrawer, AnimatedModal } from '../motion'

// api-extensions AC-47 / I-6 (hydration half), written by the verifier: the
// server HTML of a kept, closed dialog hydrates with no mismatch warning, and
// the dialog appears (hidden) only after mount, portalled to <body>.

beforeAll(() => {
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

let root: Root | undefined
let container: HTMLElement | undefined
afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  vi.restoreAllMocks()
})

const app = (el: ReactElement) => (
  <main>
    <p>before</p>
    {el}
    <p>after</p>
  </main>
)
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

describe('AC-47 keepMounted dialogs hydrate cleanly', () => {
  it.each(cases)(
    'AC-47: %s hydrates without console.error; the hidden dialog mounts afterwards',
    async (_, el) => {
      const html = renderToString(app(el))
      expect(html).not.toContain('SECRET-CONTENT')
      container = document.createElement('div')
      container.innerHTML = html
      document.body.appendChild(container)
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const recoverable = vi.fn()
      await act(async () => {
        root = hydrateRoot(container!, app(el), { onRecoverableError: recoverable })
      })
      expect(error).not.toHaveBeenCalled()
      expect(recoverable).not.toHaveBeenCalled()
      const dialog = document.body.querySelector('[role="dialog"]')
      expect(dialog).not.toBeNull()
      expect(dialog).toHaveAttribute('hidden')
      expect(container!.contains(dialog)).toBe(false)
    }
  )
})
