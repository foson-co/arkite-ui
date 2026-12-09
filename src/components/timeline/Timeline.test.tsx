import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Timeline } from './Timeline'

describe('Timeline', () => {
  it('renders items with title', () => {
    render(<Timeline items={[{ title: 'First event' }, { title: 'Second event' }]} />)
    expect(screen.getByText('First event')).toBeInTheDocument()
    expect(screen.getByText('Second event')).toBeInTheDocument()
  })

  it('renders date when provided', () => {
    render(<Timeline items={[{ title: 'Event', date: '2024-01-01' }]} />)
    expect(screen.getByText('2024-01-01')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    render(<Timeline items={[{ title: 'Event', description: 'Some description' }]} />)
    expect(screen.getByText('Some description')).toBeInTheDocument()
  })

  it('applies variant dot color classes', () => {
    const { container } = render(<Timeline items={[{ title: 'Primary', variant: 'primary' }]} />)
    const dot = container.querySelector('.bg-primary')
    expect(dot).toBeInTheDocument()
  })

  it('applies success variant', () => {
    const { container } = render(<Timeline items={[{ title: 'Success', variant: 'success' }]} />)
    expect(container.querySelector('.bg-success')).toBeInTheDocument()
  })

  it('applies muted variant when none specified', () => {
    const { container } = render(<Timeline items={[{ title: 'Default' }]} />)
    expect(container.querySelector('.bg-muted-foreground')).toBeInTheDocument()
  })

  it('applies muted variant', () => {
    const { container } = render(<Timeline items={[{ title: 'Muted', variant: 'muted' }]} />)
    expect(container.querySelector('.bg-muted-foreground')).toBeInTheDocument()
  })

  it('applies info variant', () => {
    const { container } = render(<Timeline items={[{ title: 'Info', variant: 'info' }]} />)
    expect(container.querySelector('.bg-info')).toBeInTheDocument()
  })

  it('still supports the deprecated default variant as alias for muted and warns', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(
      <Timeline items={[{ title: 'Old default', variant: 'default' }]} />
    )
    expect(container.querySelector('.bg-muted-foreground')).toBeInTheDocument()
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('`variant="default"` is deprecated')
    )
    warnSpy.mockRestore()
  })

  it('renders custom icon instead of dot', () => {
    render(
      <Timeline items={[{ title: 'With icon', icon: <span data-testid="custom-icon">★</span> }]} />
    )
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
  })

  it('last item has no connector line', () => {
    const { container } = render(
      <Timeline items={[{ title: 'First' }, { title: 'Second' }, { title: 'Third' }]} />
    )
    const connectors = container.querySelectorAll('.bg-border')
    // Only first two items should have connector lines
    expect(connectors).toHaveLength(2)
  })

  it('single item has no connector line', () => {
    const { container } = render(<Timeline items={[{ title: 'Only item' }]} />)
    const connectors = container.querySelectorAll('.bg-border')
    expect(connectors).toHaveLength(0)
  })
})

describe('Timeline — clickable items', () => {
  it('leaves items without href or onClick non-interactive', () => {
    render(<Timeline items={[{ title: 'Event', date: '2024-01-01' }]} />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('makes the title a link described by date and description', () => {
    render(
      <Timeline
        items={[{ title: 'Order paid', date: '2024-01-01', description: 'By card', href: '/o/1' }]}
      />
    )
    const link = screen.getByRole('link', { name: 'Order paid' })
    expect(link).toHaveAttribute('href', '/o/1')
    expect(link).toHaveAccessibleDescription('2024-01-01 By card')
  })

  it('makes the title a button for onClick', () => {
    const onClick = vi.fn()
    render(<Timeline items={[{ title: 'Order paid', onClick }]} />)
    screen.getByRole('button', { name: 'Order paid' }).click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('calls renderLink without active and never sets aria-current', () => {
    const renderLink = vi.fn(({ href, children }: { href: string; children: ReactNode }) => (
      <a href={href}>{children}</a>
    ))
    render(<Timeline items={[{ title: 'Order paid', href: '/o/1' }]} renderLink={renderLink} />)
    expect(renderLink.mock.calls[0][0]).not.toHaveProperty('active')
    expect(screen.getByRole('link')).not.toHaveAttribute('aria-current')
  })
})
