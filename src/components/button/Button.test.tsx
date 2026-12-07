import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { __resetWarnings } from '../../utils/deprecate'
import { Button } from './Button'

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
  })

  it('handles click events', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Click' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled()
  })

  it('is disabled when loading', () => {
    render(<Button loading>Loading</Button>)
    expect(screen.getByRole('button', { name: /Loading/ })).toBeDisabled()
  })

  it('shows spinner when loading', () => {
    render(<Button loading>Save</Button>)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })

  it('does not fire click when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        No Click
      </Button>
    )
    await userEvent.click(screen.getByRole('button', { name: 'No Click' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders left and right icons', () => {
    render(
      <Button
        leftIcon={<span data-testid="left">L</span>}
        rightIcon={<span data-testid="right">R</span>}
      >
        Text
      </Button>
    )
    expect(screen.getByTestId('left')).toBeInTheDocument()
    expect(screen.getByTestId('right')).toBeInTheDocument()
  })

  it('applies variant classes', () => {
    render(<Button variant="destructive">Delete</Button>)
    expect(screen.getByRole('button', { name: 'Delete' }).className).toContain('bg-destructive')
  })

  it('applies fullWidth class', () => {
    render(<Button fullWidth>Full</Button>)
    expect(screen.getByRole('button', { name: 'Full' }).className).toContain('w-full')
  })

  it('forwards ref', () => {
    const ref = vi.fn()
    render(<Button ref={ref}>Ref</Button>)
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLButtonElement))
  })

  it('variant="link" strips box dimensions but keeps button semantics', () => {
    render(<Button variant="link">Details</Button>)
    const btn = screen.getByRole('button', { name: 'Details' })
    expect(btn.className).toContain('h-auto')
    expect(btn.className).toContain('p-0')
  })

  it('variant="link" is underlined at rest, and thicker on hover', () => {
    render(<Button variant="link">Details</Button>)
    const classes = screen.getByRole('button', { name: 'Details' }).className.split(' ')
    expect(classes).toContain('text-primary')
    expect(classes).toContain('underline')
    expect(classes).toContain('underline-offset-4')
    expect(classes).toContain('hover:decoration-2')
    // The underline is not something hover adds any more.
    expect(classes).not.toContain('hover:underline')
  })

  it.each(['secondary', 'outline', 'ghost'] as const)(
    'variant="%s" hovers to the opaque secondary-hover fill (#13)',
    (variant) => {
      render(<Button variant={variant}>Action</Button>)
      const classes = screen.getByRole('button', { name: 'Action' }).className.split(' ')
      expect(classes).toContain('hover:bg-secondary-hover')
      expect(classes).not.toContain('hover:bg-secondary/80')
      expect(classes).not.toContain('hover:bg-secondary')
    }
  )

  describe('variant="gradient" (deprecated, #9)', () => {
    beforeEach(() => __resetWarnings())
    afterEach(() => {
      vi.unstubAllEnvs()
      vi.restoreAllMocks()
    })

    it('renders exactly the primary button', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(
        <>
          <Button>Primary</Button>
          <Button variant="gradient">Gradient</Button>
        </>
      )
      const primary = screen.getByRole('button', { name: 'Primary' }).className
      const gradient = screen.getByRole('button', { name: 'Gradient' }).className
      expect(gradient).toBe(primary)
      expect(gradient).not.toMatch(/gradient-primary|text-white|opacity-90/)
    })

    it('warns once in development, naming the replacement', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const { rerender } = render(<Button variant="gradient">A</Button>)
      rerender(<Button variant="gradient">B</Button>)
      render(<Button variant="gradient">C</Button>)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toMatch(
        /^\[arkite-ui\] Button: .*variant="gradient".*variant="primary"/
      )
      warn.mockRestore()
    })

    it('does not warn in production or for other variants', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(<Button variant="secondary">Other</Button>)
      vi.stubEnv('NODE_ENV', 'production')
      render(<Button variant="gradient">Prod</Button>)
      expect(warn).not.toHaveBeenCalled()
      warn.mockRestore()
    })
  })

  it('only the link variant is underlined', () => {
    render(<Button variant="ghost">Ghost</Button>)
    expect(screen.getByRole('button', { name: 'Ghost' }).className.split(' ')).not.toContain(
      'underline'
    )
  })
})
