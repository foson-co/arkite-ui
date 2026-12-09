import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
})

vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion')
  return { ...actual }
})

import {
  AnimatedModal,
  AnimatedDrawer,
  AnimatedToastContainer,
  useAnimatedToast,
  useReducedMotion,
} from './index'
import { useToastStore } from '../toast/Toast'
import { LocaleProvider, zhTW } from '../../locale'

describe('Motion exports', () => {
  it('exports AnimatedModal', () => {
    expect(AnimatedModal).toBeDefined()
  })

  it('exports AnimatedDrawer', () => {
    expect(AnimatedDrawer).toBeDefined()
  })

  it('exports AnimatedToastContainer', () => {
    expect(AnimatedToastContainer).toBeDefined()
  })

  it('exports useAnimatedToast', () => {
    expect(useAnimatedToast).toBeDefined()
  })

  it('exports useReducedMotion', () => {
    expect(useReducedMotion).toBeDefined()
  })
})

describe('AnimatedModal', () => {
  it('renders title and children when open', async () => {
    render(
      <AnimatedModal open onClose={() => {}} title="Test Title">
        <p>Modal body</p>
      </AnimatedModal>
    )
    expect(await screen.findByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('Modal body')).toBeInTheDocument()
  })

  it('does not render content when open is false', () => {
    render(
      <AnimatedModal open={false} onClose={() => {}}>
        <p>Hidden content</p>
      </AnimatedModal>
    )
    expect(screen.queryByText('Hidden content')).not.toBeInTheDocument()
  })

  it('calls onClose when Escape key is pressed', async () => {
    const onClose = vi.fn()
    render(
      <AnimatedModal open onClose={onClose}>
        Content
      </AnimatedModal>
    )
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })
})

describe('AnimatedDrawer', () => {
  it('renders title and children when open', async () => {
    render(
      <AnimatedDrawer open onClose={() => {}} title="Drawer Title">
        <p>Drawer body</p>
      </AnimatedDrawer>
    )
    expect(await screen.findByText('Drawer Title')).toBeInTheDocument()
    expect(screen.getByText('Drawer body')).toBeInTheDocument()
  })

  it('does not render content when open is false', () => {
    render(
      <AnimatedDrawer open={false} onClose={() => {}}>
        <p>Hidden drawer</p>
      </AnimatedDrawer>
    )
    expect(screen.queryByText('Hidden drawer')).not.toBeInTheDocument()
  })

  // Shares Drawer's position/safe-area table — this guards against the two
  // copies drifting apart again.
  it('carries the same safe-area insets as Drawer', async () => {
    render(
      <AnimatedDrawer open onClose={() => {}} position="bottom" className="panel-under-test">
        <p>Inset drawer</p>
      </AnimatedDrawer>
    )
    await screen.findByText('Inset drawer')
    const panel = document.querySelector('.panel-under-test')!
    expect(panel.className).toContain('pl-[env(safe-area-inset-left)]')
    expect(panel.className).toContain('pr-[env(safe-area-inset-right)]')
    expect(panel.className).toContain('pb-[env(safe-area-inset-bottom)]')
  })
})

describe.each([
  ['AnimatedModal', AnimatedModal],
  ['AnimatedDrawer', AnimatedDrawer],
] as const)('%s keepMounted', (_name, Component) => {
  const ui = (open: boolean, ref?: React.Ref<HTMLDivElement>) => (
    <Component ref={ref} open={open} onClose={() => {}} title="Edit" keepMounted>
      <input aria-label="Name" />
    </Component>
  )

  it('renders the dialog hidden while closed, with the ref on the panel', () => {
    const ref = { current: null as HTMLDivElement | null }
    render(ui(false, ref))
    expect(document.body.querySelector('[role="dialog"]')).toHaveAttribute('hidden')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(ref.current).not.toBeNull()
    expect(document.body.style.overflow).toBe('')
  })

  it('hides after the exit animation and keeps input state', async () => {
    const user = userEvent.setup()
    const { rerender } = render(ui(false))
    rerender(ui(true))
    const dialog = screen.getByRole('dialog', { name: 'Edit' })
    await user.type(screen.getByLabelText('Name'), 'Ada')

    rerender(ui(false))
    await waitFor(() => expect(dialog).toHaveAttribute('hidden'))
    expect(dialog).toBeInTheDocument()

    rerender(ui(true))
    expect(screen.getByRole('dialog')).toBe(dialog)
    expect(screen.getByLabelText('Name')).toHaveValue('Ada')
  })
})

describe('useReducedMotion', () => {
  it('returns a boolean', () => {
    const { result } = renderHook(() => useReducedMotion())
    expect(typeof result.current).toBe('boolean')
  })
})

describe('AnimatedToastContainer live region', () => {
  beforeEach(() => {
    useToastStore.getState().dismissAllToasts()
  })

  it('is a polite live region that stays the same node', () => {
    const { container } = render(<AnimatedToastContainer />)
    const region = container.firstElementChild!
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveAttribute('aria-relevant', 'additions text')
    expect(region).toHaveAttribute('aria-atomic', 'false')
    expect(region).not.toHaveAttribute('role')

    const { result } = renderHook(() => useAnimatedToast())
    act(() => {
      result.current.success('Saved')
      result.current.error('Failed')
    })
    expect(container.firstElementChild).toBe(region)
    expect(region).toContainElement(screen.getByRole('status'))
    expect(region).toContainElement(screen.getByRole('alert'))
  })

  it.each([
    ['default', 'status'],
    ['success', 'status'],
    ['info', 'status'],
    ['warning', 'alert'],
    ['destructive', 'alert'],
    ['error', 'alert'],
  ] as const)('variant %s renders role=%s', (variant, role) => {
    render(<AnimatedToastContainer />)
    act(() => {
      useToastStore.getState().addToast({ title: 'Message', variant, duration: 0 })
    })
    expect(screen.getByRole(role)).toHaveTextContent('Message')
  })

  it('the close button is named by locale.toast.close', () => {
    render(
      <LocaleProvider locale={zhTW}>
        <AnimatedToastContainer />
      </LocaleProvider>
    )
    act(() => {
      useToastStore.getState().addToast({ title: 'Message', duration: 0 })
    })
    expect(screen.getByRole('button', { name: zhTW.toast.close })).toBeInTheDocument()
  })
})
