import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { __resetWarnings } from '../../utils/deprecate'
import { Button } from '../button'
import { CopyButton, CopyInput } from './CopyButton'

describe('CopyButton', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    })
  })

  it('renders with default "Copy" text', () => {
    render(<CopyButton value="hello" />)
    expect(screen.getByText('Copy')).toBeInTheDocument()
  })

  it('renders with custom children text', () => {
    render(<CopyButton value="hello">Copy link</CopyButton>)
    expect(screen.getByText('Copy link')).toBeInTheDocument()
  })

  it('has correct aria-label before copy', () => {
    render(<CopyButton value="hello" />)
    expect(screen.getByLabelText('Copy to clipboard')).toBeInTheDocument()
  })

  it('variant="link" is underlined at rest, and thicker on hover', () => {
    render(<CopyButton value="hello" variant="link" />)
    const classes = screen.getByRole('button').className.split(' ')
    expect(classes).toContain('text-primary')
    expect(classes).toContain('underline')
    expect(classes).toContain('underline-offset-4')
    expect(classes).toContain('hover:decoration-2')
    expect(classes).not.toContain('hover:underline')
  })

  it.each(['sm', 'md', 'lg', 'icon'] as const)(
    'variant="link" size="%s" drops the button box, as Button does',
    (size) => {
      render(<CopyButton value="hello" variant="link" size={size} />)
      const classes = screen.getByRole('button').className.split(' ')
      expect(classes).toEqual(expect.arrayContaining(['h-auto', 'p-0', 'rounded-none']))
      // The size's own height, padding and radius are gone, not just outranked.
      expect(classes.filter((c) => /^(h-\d|px-|rounded-(md|lg)$)/.test(c))).toEqual([])
    }
  )

  // buttonVariantStyles is a copy of Button's variantStyles, not an import:
  // keep the two in step (#13, #9).
  it.each(['primary', 'secondary', 'outline', 'ghost', 'destructive', 'gradient', 'link'] as const)(
    'variant="%s" carries exactly the classes Button carries',
    (variant) => {
      // variant="gradient" warns (deprecated); that is tested on its own.
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(
        <>
          <Button variant={variant}>Reference</Button>
          <CopyButton value="hello" variant={variant} />
        </>
      )
      const button = screen.getByRole('button', { name: 'Reference' })
      const copy = screen.getByRole('button', { name: 'Copy to clipboard' })
      expect(copy.className.split(' ').sort()).toEqual(button.className.split(' ').sort())
      warn.mockRestore()
    }
  )

  it('variant="gradient" warns once in development, as CopyButton, and never in production', () => {
    __resetWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(<CopyButton value="a" variant="gradient" />)
    rerender(<CopyButton value="b" variant="gradient" />)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toMatch(
      /^\[arkite-ui\] CopyButton: .*variant="gradient".*variant="primary"/
    )
    __resetWarnings()
    warn.mockClear()
    vi.stubEnv('NODE_ENV', 'production')
    render(<CopyButton value="c" variant="gradient" />)
    expect(warn).not.toHaveBeenCalled()
    vi.unstubAllEnvs()
    warn.mockRestore()
  })

  it('clears the feedback timer on unmount', async () => {
    const clear = vi.spyOn(globalThis, 'clearTimeout')
    const { unmount } = render(<CopyButton value="test-value" feedbackDuration={60_000} />)
    await userEvent.click(screen.getByText('Copy'))
    expect(screen.getByText('Copied!')).toBeInTheDocument()

    const before = clear.mock.calls.length
    unmount()
    expect(clear.mock.calls.length).toBeGreaterThan(before)
    clear.mockRestore()
  })

  it('calls clipboard API on click', async () => {
    render(<CopyButton value="test-value" />)
    await userEvent.click(screen.getByText('Copy'))
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('test-value')
  })

  it('shows "Copied!" feedback after click', async () => {
    render(<CopyButton value="test-value" />)
    await userEvent.click(screen.getByText('Copy'))
    expect(screen.getByText('Copied!')).toBeInTheDocument()
    expect(screen.getByLabelText('Copied')).toBeInTheDocument()
  })

  it('calls onCopy callback after successful copy', async () => {
    const onCopy = vi.fn()
    render(<CopyButton value="hello" onCopy={onCopy} />)
    await userEvent.click(screen.getByText('Copy'))
    expect(onCopy).toHaveBeenCalledTimes(1)
  })

  it('is disabled when disabled prop is true', () => {
    render(<CopyButton value="hello" disabled />)
    const btn = screen.getByRole('button')
    expect(btn).toBeDisabled()
  })
})

describe('CopyInput', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    })
  })

  it('renders readonly input with value', () => {
    render(<CopyInput value="https://example.com" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveValue('https://example.com')
    expect(input).toHaveAttribute('readOnly')
  })

  it('copy button copies value to clipboard', async () => {
    render(<CopyInput value="https://example.com" />)
    const copyBtn = screen.getByLabelText('Copy to clipboard')
    await userEvent.click(copyBtn)
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://example.com')
  })

  it('shows feedback state after copy', async () => {
    render(<CopyInput value="https://example.com" />)
    const copyBtn = screen.getByLabelText('Copy to clipboard')
    await userEvent.click(copyBtn)
    expect(screen.getByLabelText('Copied')).toBeInTheDocument()
  })

  it('calls onCopy callback', async () => {
    const onCopy = vi.fn()
    render(<CopyInput value="hello" onCopy={onCopy} />)
    const copyBtn = screen.getByLabelText('Copy to clipboard')
    await userEvent.click(copyBtn)
    expect(onCopy).toHaveBeenCalledTimes(1)
  })
})
