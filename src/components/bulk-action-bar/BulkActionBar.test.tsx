import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { BulkActionBar } from './BulkActionBar'

describe('BulkActionBar', () => {
  it('renders nothing when selectedCount is 0', () => {
    const { container } = render(
      <BulkActionBar selectedCount={0}>
        <button>Delete</button>
      </BulkActionBar>
    )
    expect(container.innerHTML).toBe('')
  })

  it('renders when selectedCount > 0', () => {
    render(<BulkActionBar selectedCount={3} />)
    expect(screen.getByRole('toolbar')).toBeInTheDocument()
  })

  it('displays default count text for multiple items', () => {
    render(<BulkActionBar selectedCount={5} />)
    expect(screen.getByText('5 items selected')).toBeInTheDocument()
  })

  it('displays singular text for 1 item', () => {
    render(<BulkActionBar selectedCount={1} />)
    expect(screen.getByText('1 item selected')).toBeInTheDocument()
  })

  it('renders children as action buttons', () => {
    render(
      <BulkActionBar selectedCount={2}>
        <button>Export</button>
        <button>Delete</button>
      </BulkActionBar>
    )
    expect(screen.getByText('Export')).toBeInTheDocument()
    expect(screen.getByText('Delete')).toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<BulkActionBar selectedCount={3} onClose={onClose} />)
    await user.click(screen.getByLabelText('Deselect all'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('renders custom left slot', () => {
    render(<BulkActionBar selectedCount={7} left={<span>Custom: 7 users</span>} />)
    expect(screen.getByText('Custom: 7 users')).toBeInTheDocument()
  })

  it('renders custom right slot', () => {
    render(<BulkActionBar selectedCount={2} right={<button>Clear All</button>} />)
    expect(screen.getByText('Clear All')).toBeInTheDocument()
  })

  it('has correct aria-label', () => {
    render(<BulkActionBar selectedCount={4} />)
    expect(screen.getByRole('toolbar')).toHaveAttribute('aria-label', '4 items selected')
  })

  // Position comes from classes that read the `AdminLayout` inset variables.
  // tailwind-merge must group them with the consumer's own utilities, or a
  // consumer override such as `bottom-20` would be silently dropped.
  describe('position classes', () => {
    it('reads the layout inset variables, falling back to 0', () => {
      render(<BulkActionBar selectedCount={1} />)
      const bar = screen.getByRole('toolbar')
      expect(bar).toHaveClass(
        'fixed',
        'z-50',
        'mx-auto',
        'w-max',
        'left-[var(--arkite-layout-inset-left,0px)]',
        'right-[var(--arkite-layout-inset-right,0px)]',
        'bottom-[calc(var(--arkite-layout-inset-bottom,0px)+1.5rem)]'
      )
      expect(bar).not.toHaveClass('left-1/2', '-translate-x-1/2', 'bottom-6')
      expect(bar.getAttribute('style')).toBeNull()
    })

    it('lets a consumer bottom class replace the computed bottom', () => {
      render(<BulkActionBar selectedCount={1} className="bottom-20" />)
      const bar = screen.getByRole('toolbar')
      expect(bar).toHaveClass('bottom-20')
      expect(bar.className).not.toContain('bottom-[calc(')
    })

    it('lets a consumer left class replace the computed left', () => {
      render(<BulkActionBar selectedCount={1} className="left-4" />)
      const bar = screen.getByRole('toolbar')
      expect(bar).toHaveClass('left-4')
      expect(bar.className).not.toContain('left-[var(')
    })
  })
})
