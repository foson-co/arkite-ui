// Verify round 01 (independent): Tab sequences for a11y-semantics AC-07,
// AC-40, AC-44, AC-46, AC-47 (and AC-10 tab-stop part). A `.keyboard.test.tsx`
// file runs in both `unit` (jsdom) and `keyboard-browser` (Chromium) — r01-run.sh
// copies it to src/__verify_r01__/.
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from '../components/admin-layout/AdminLayout'
import { FileUpload, FileUploadButton } from '../components/file-upload/FileUpload'
import { ImageUpload } from '../components/file-upload/ImageUpload'

afterEach(() => cleanup())

/** Focus `before`, press Tab until focus reaches `after` (or gives up), return the stops. */
async function tabStopsBetween(before: HTMLElement, after: HTMLElement, limit = 40) {
  before.focus()
  const stops: Element[] = []
  for (let i = 0; i < limit; i++) {
    await userEvent.tab()
    const active = document.activeElement
    if (!active || active === after || active === document.body) break
    stops.push(active)
  }
  expect(document.activeElement, 'reached the element after').toBe(after)
  return stops
}

function sandwich(ui: ReactElement) {
  render(
    <>
      <button type="button">before</button>
      {ui}
      <button type="button">after</button>
    </>
  )
  return {
    before: screen.getByRole('button', { name: 'before' }),
    after: screen.getByRole('button', { name: 'after' }),
  }
}

const file = (name: string) => new File(['x'], name, { type: 'text/plain' })

// ---------------------------------------------------------------- AC-07

describe('AC-07 classic + renderLink: one stop per visible enabled item, in order', () => {
  it('stops = visible, non-disabled items, screen order', async () => {
    const renderLink: NonNullable<AdminLayoutProps['renderLink']> = ({
      href,
      className,
      children,
    }) => (
      <a href={href} className={className}>
        {children}
      </a>
    )
    render(
      <AdminLayout
        currentPath="/a"
        brand={{ name: 'Acme' }}
        onNavigate={() => {}}
        renderLink={renderLink}
        hasPermission={(p) => !p.includes('hidden')}
        hideToast
        navigation={[
          {
            label: 'One',
            items: [
              { path: '/a', label: 'A', badge: '2' },
              { path: '/b', label: 'B', disabled: true },
              { path: '/c', label: 'C', permissions: ['hidden'] },
              { path: '/d', label: 'D', external: true },
            ],
          },
          { label: 'Two', items: [{ path: '/e', label: 'E', icon: <svg /> }] },
        ]}
        onLogout={() => {}}
      >
        <button type="button">main</button>
      </AdminLayout>
    )
    const before = screen.getByRole('button', { name: 'Toggle sidebar' })
    const after = screen.getByRole('button', { name: 'Logout' })
    const stops = await tabStopsBetween(before, after)
    // A, D (external button), E  — B disabled, C filtered out
    expect(stops.map((s) => s.textContent?.trim())).toEqual(['A2', 'D', 'E'])
    expect(stops.map((s) => s.tagName)).toEqual(['A', 'BUTTON', 'A'])
  })
})

// ---------------------------------------------------------------- AC-40 / AC-44

describe('AC-40 FileUpload: the drop zone is the only stop', () => {
  it('empty value: exactly one stop, the role=button drop zone', async () => {
    const { before, after } = sandwich(<FileUpload />)
    const stops = await tabStopsBetween(before, after)
    expect(stops).toHaveLength(1)
    expect(stops[0].getAttribute('role')).toBe('button')
    expect(stops[0].tagName).toBe('DIV')
  })

  it('n files + showFileList: drop zone, then the n remove buttons in order', async () => {
    const { before, after } = sandwich(
      <FileUpload multiple value={[file('a.txt'), file('b.txt'), file('c.txt')]} />
    )
    const stops = await tabStopsBetween(before, after)
    expect(stops).toHaveLength(4)
    expect(stops[0].getAttribute('role')).toBe('button')
    expect(stops.slice(1).map((s) => s.closest('li')?.textContent)).toEqual([
      expect.stringContaining('a.txt'),
      expect.stringContaining('b.txt'),
      expect.stringContaining('c.txt'),
    ])
    for (const s of stops.slice(1)) expect(s.tagName).toBe('BUTTON')
  })

  it('AC-44 disabled: no stop at all in the drop zone', async () => {
    const { before, after } = sandwich(<FileUpload disabled />)
    const stops = await tabStopsBetween(before, after)
    expect(stops).toHaveLength(0)
  })
})

// ---------------------------------------------------------------- AC-46 / AC-47

describe('AC-46 FileUploadButton: one stop, the visible button', () => {
  it('stops = [button]', async () => {
    const { before, after } = sandwich(<FileUploadButton>Attach</FileUploadButton>)
    const stops = await tabStopsBetween(before, after)
    expect(stops).toHaveLength(1)
    expect(stops[0]).toBe(screen.getByRole('button', { name: /Attach/ }))
  })
})

describe('AC-47 ImageUpload: never stops on the hidden file input', () => {
  it.each([
    ['single empty', { max: 1, value: [] as string[] }],
    ['single with image', { max: 1, value: ['https://x.test/a.png'] }],
    ['multiple', { max: 4, value: ['https://x.test/a.png', 'https://x.test/b.png'] }],
  ])('%s', async (_, props) => {
    const { before, after } = sandwich(<ImageUpload {...props} />)
    const stops = await tabStopsBetween(before, after)
    expect(stops.length).toBeGreaterThan(0)
    for (const s of stops) {
      expect(s.matches('input[type="file"]')).toBe(false)
      expect(s.tagName).toBe('BUTTON')
    }
  })
})
