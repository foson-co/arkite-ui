import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, it, expect, vi } from 'vitest'
import {
  AdminLayoutStateContext,
  type AdminLayoutContextValue,
} from '../admin-layout/admin-layout-context'
import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('renders back button when onBack is provided', () => {
    render(<PageHeader title="Detail" onBack={vi.fn()} />)
    expect(screen.getByLabelText('Go back')).toBeInTheDocument()
  })

  it('calls onBack when back button is clicked', async () => {
    const onBack = vi.fn()
    render(<PageHeader title="Detail" onBack={onBack} />)
    await userEvent.click(screen.getByLabelText('Go back'))
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('does not render back button without onBack', () => {
    render(<PageHeader title="List" />)
    expect(screen.queryByLabelText('Go back')).not.toBeInTheDocument()
  })

  it('uses custom backLabel', () => {
    render(<PageHeader title="Detail" onBack={vi.fn()} backLabel="返回列表" />)
    expect(screen.getByLabelText('返回列表')).toBeInTheDocument()
  })

  it('renders title', () => {
    render(<PageHeader title="Users" />)
    expect(screen.getByRole('heading', { name: 'Users' })).toBeInTheDocument()
  })

  it('renders description', () => {
    render(<PageHeader title="Users" description="Manage users." />)
    expect(screen.getByText('Manage users.')).toBeInTheDocument()
  })

  it('renders actions slot', () => {
    render(<PageHeader title="Users" actions={<button>Add User</button>} />)
    expect(screen.getByRole('button', { name: 'Add User' })).toBeInTheDocument()
  })

  it('renders badge slot', () => {
    render(<PageHeader title="Users" badge={<span data-testid="badge">Active</span>} />)
    expect(screen.getByTestId('badge')).toBeInTheDocument()
  })

  it('renders breadcrumb slot', () => {
    render(<PageHeader title="Users" breadcrumb={<nav data-testid="crumbs">Home / Users</nav>} />)
    expect(screen.getByTestId('crumbs')).toBeInTheDocument()
  })

  it('defaults to md size (text-2xl title, unchanged from before)', () => {
    render(<PageHeader title="Users" description="Manage users." />)
    expect(screen.getByRole('heading', { name: 'Users' }).className).toContain('text-2xl')
    expect(screen.getByText('Manage users.').className).toContain('text-sm')
  })

  it('scales title and description with size', () => {
    const { rerender } = render(<PageHeader title="Users" description="Desc" size="sm" />)
    expect(screen.getByRole('heading', { name: 'Users' }).className).toContain('text-xl')

    rerender(<PageHeader title="Users" description="Desc" size="lg" />)
    expect(screen.getByRole('heading', { name: 'Users' }).className).toContain('text-3xl')
    expect(screen.getByText('Desc').className).toContain('text-base')
  })

  it('renders children', () => {
    render(
      <PageHeader title="Users">
        <div data-testid="extra">Extra content</div>
      </PageHeader>
    )
    expect(screen.getByTestId('extra')).toBeInTheDocument()
  })
})

describe('PageHeader sticky', () => {
  /** A layout context whose registry records calls instead of writing variables. */
  function fakeLayout() {
    const calls: string[] = []
    const value: AdminLayoutContextValue = {
      mainRef: { current: null },
      sidebarCollapsed: false,
      setSidebarCollapsed: () => {},
      registerStickyHeader: () => {
        calls.push('register')
        return {
          setHeight: (px) => calls.push(`height:${px}`),
          unregister: () => calls.push('unregister'),
        }
      },
    }
    return { value, calls }
  }

  class FakeResizeObserver {
    observe() {}
    disconnect() {}
    unobserve() {}
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the same markup as before when sticky is absent or false', () => {
    const { container: before } = render(<PageHeader title="Users" description="Desc" />)
    const { container: off } = render(
      <PageHeader title="Users" description="Desc" sticky={false} />
    )
    expect(off.innerHTML).toBe(before.innerHTML)
    expect(before.firstElementChild?.className).toBe('space-y-1')
  })

  it('does not register when sticky is false, even inside a layout', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    const { value, calls } = fakeLayout()
    render(
      <AdminLayoutStateContext.Provider value={value}>
        <PageHeader title="Users" />
      </AdminLayoutStateContext.Provider>
    )
    expect(calls).toEqual([])
  })

  it('registers once, reports a height and unregisters when sticky turns off', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    const { value, calls } = fakeLayout()
    const { rerender } = render(
      <AdminLayoutStateContext.Provider value={value}>
        <PageHeader sticky title="Users" />
      </AdminLayoutStateContext.Provider>
    )
    expect(calls).toEqual(['register', 'height:0'])
    rerender(
      <AdminLayoutStateContext.Provider value={value}>
        <PageHeader sticky={false} title="Users" />
      </AdminLayoutStateContext.Provider>
    )
    expect(calls).toEqual(['register', 'height:0', 'unregister'])
  })

  it('does not register without ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const { value, calls } = fakeLayout()
    render(
      <AdminLayoutStateContext.Provider value={value}>
        <PageHeader sticky title="Users" />
      </AdminLayoutStateContext.Provider>
    )
    expect(calls).toEqual([])
  })

  it('forwards the ref to the root, merges className and lets style win', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <PageHeader
        sticky
        ref={ref}
        title="Users"
        className="custom top-4 mt-0"
        style={{ zIndex: 5 }}
        data-testid="header"
      />
    )
    const root = screen.getByTestId('header')
    expect(ref.current).toBe(root)
    expect(root.className).toContain('sticky')
    expect(root.className).toContain('custom')
    // Consumer utilities replace the sticky ones in the same group.
    expect(root.className).toContain('mt-0')
    expect(root.className).not.toContain('-mt-[')
    expect(root.className).toContain('top-4')
    expect(root.className).not.toContain('-top-[')
    expect(root.style.zIndex).toBe('5')
  })

  it('renders the same content as a non-sticky header; only the root differs', () => {
    const props = {
      title: 'Users',
      description: 'Desc',
      actions: <button>Add</button>,
      breadcrumb: <nav>Home</nav>,
      badge: <span>New</span>,
      onBack: () => {},
    }
    const { container: plain } = render(<PageHeader {...props} />)
    const { container: stuck } = render(<PageHeader {...props} sticky />)
    expect(stuck.firstElementChild?.innerHTML).toBe(plain.firstElementChild?.innerHTML)
  })

  it('server-renders inside a layout and hydrates without errors', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    const { value } = fakeLayout()
    const tree = (
      <AdminLayoutStateContext.Provider value={value}>
        <PageHeader sticky title="Users" />
      </AdminLayoutStateContext.Provider>
    )
    const html = renderToString(tree)
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.appendChild(host)
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    await act(async () => {
      hydrateRoot(host, tree)
    })
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
    host.remove()
  })
})
