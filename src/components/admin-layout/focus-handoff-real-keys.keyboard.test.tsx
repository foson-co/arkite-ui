// Gate B round 01 evidence for FIX-1 (layout-sticky-sidebar). Uses only API
// that exists both before (f7eee5f) and after (93908c5) the change, so the
// same file runs on both trees. Copy it to src/components/admin-layout/ in
// the tree under test and run:
//
//   pnpm vitest run --project keyboard-browser src/components/admin-layout/focus-handoff-real-keys.keyboard.test.tsx
//
// f7eee5f: 3 passed. 93908c5: 3 failed (focus falls to <body>).
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AdminLayout } from './AdminLayout'

const realBrowser = !navigator.userAgent.includes('jsdom')
const props = {
  currentPath: '/c',
  brand: { name: 'Acme' },
  navigation: [{ label: 'M', items: [{ path: '/c', label: 'C' }] }],
  onNavigate: vi.fn(),
  hideToast: true,
  children: null,
}

describe.skipIf(!realBrowser)(
  'collapse focus handoff with real input (a11y-naming-click AC-54)',
  () => {
    for (const [name, key] of [
      ['Enter', '{Enter}'],
      ['Space', ' '],
    ] as const) {
      it(`${name}: toggle -> expand button gets focus`, async () => {
        const { userEvent } = await import('vitest/browser')
        render(<AdminLayout {...props} />)
        screen.getByRole('button', { name: 'Toggle sidebar' }).focus()
        await userEvent.keyboard(key)
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
      })
    }

    it('mouse click on the focused toggle -> expand button gets focus', async () => {
      const { userEvent } = await import('vitest/browser')
      render(<AdminLayout {...props} />)
      const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
      toggle.focus()
      await userEvent.click(toggle)
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    })
  }
)
