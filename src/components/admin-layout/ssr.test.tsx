// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from './AdminLayout'
import { PageHeader } from '../page-header/PageHeader'

// React 18 prints "useLayoutEffect does nothing on the server" through
// console.error for every component that calls it directly. Everything the
// layout contract added (metrics, sticky header registry, nav hints and their
// popup) goes through the isomorphic helper (layout-sticky-sidebar Verify
// round-01). The hint popup itself renders nothing on the server; this covers
// the items wired to it, collapsed and with descriptions.

afterEach(() => {
  vi.restoreAllMocks()
})

const props: AdminLayoutProps = {
  currentPath: '/stores',
  brand: { name: 'Acme Admin' },
  navigation: [
    {
      label: 'Main',
      description: 'Group description',
      items: [
        { path: '/stores', label: 'Stores', description: '管理門市與營業時間' },
        { path: '/users', label: 'Users' },
      ],
    },
  ],
  onNavigate: () => {},
  onLogout: () => {},
  hideToast: true,
  children: <PageHeader title="Stores" sticky />,
}

describe('AdminLayout server rendering', () => {
  it('runs without a DOM', () => {
    expect(typeof window).toBe('undefined')
  })

  it.each([
    ['classic, expanded', {}],
    ['classic, collapsed', { defaultSidebarCollapsed: true }],
    ['rail', { sidebarVariant: 'rail' as const }],
  ])('%s renders to a string with no console.error', (_, extra) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const html = renderToString(<AdminLayout {...props} {...extra} />)
    expect(html).toContain('<main')
    expect(html).not.toContain('data-nav-hint')
    expect(error).not.toHaveBeenCalled()
  })
})
