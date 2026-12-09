import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { LocaleProvider, zhTW } from '../../locale'
import { Alert } from './Alert'

describe('Alert', () => {
  it('renders with default variant', () => {
    render(<Alert>Something happened</Alert>)
    const alert = screen.getByRole('status')
    expect(alert).toBeInTheDocument()
    expect(alert.className).toContain('bg-info-soft')
  })

  it('renders children as description', () => {
    render(<Alert>This is a description</Alert>)
    expect(screen.getByText('This is a description')).toBeInTheDocument()
  })

  describe('variant styles', () => {
    it('applies info variant styles', () => {
      render(<Alert variant="info">Info</Alert>)
      const alert = screen.getByRole('status')
      expect(alert.className).toContain('bg-info-soft')
      expect(alert.className).toContain('border-info-border')
    })

    it('applies success variant styles', () => {
      render(<Alert variant="success">Success</Alert>)
      const alert = screen.getByRole('status')
      expect(alert.className).toContain('bg-success-soft')
      expect(alert.className).toContain('border-success-border')
    })

    it('applies warning variant styles', () => {
      render(<Alert variant="warning">Warning</Alert>)
      const alert = screen.getByRole('alert')
      expect(alert.className).toContain('bg-warning-soft')
      expect(alert.className).toContain('border-warning-border')
    })

    it('applies destructive variant styles', () => {
      render(<Alert variant="destructive">Destructive</Alert>)
      const alert = screen.getByRole('alert')
      expect(alert.className).toContain('bg-destructive-soft')
      expect(alert.className).toContain('border-destructive-border')
    })

    it('supports deprecated error variant as alias for destructive', () => {
      render(
        <>
          <Alert data-testid="old" variant="error">
            Old
          </Alert>
          <Alert data-testid="new" variant="destructive">
            New
          </Alert>
        </>
      )
      expect(screen.getByTestId('old').className).toBe(screen.getByTestId('new').className)
    })
  })

  it('renders with title', () => {
    render(<Alert title="Alert Title">Description text</Alert>)
    expect(screen.getByText('Alert Title')).toBeInTheDocument()
    expect(screen.getByText('Description text')).toBeInTheDocument()
  })

  it('renders with description only (no title)', () => {
    render(<Alert>Just a description</Alert>)
    expect(screen.getByText('Just a description')).toBeInTheDocument()
  })

  describe('icon rendering', () => {
    it('renders default icon by default', () => {
      render(<Alert>With icon</Alert>)
      const alert = screen.getByRole('status')
      const svg = alert.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })

    it('hides icon when icon prop is false', () => {
      render(<Alert icon={false}>No icon</Alert>)
      const alert = screen.getByRole('status')
      const svg = alert.querySelector('svg')
      expect(svg).not.toBeInTheDocument()
    })

    it('renders custom icon when provided', () => {
      render(<Alert customIcon={<span data-testid="custom-icon">★</span>}>Custom</Alert>)
      expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
    })
  })

  describe('dismissible', () => {
    it('does not show dismiss button by default', () => {
      render(<Alert>Not dismissible</Alert>)
      expect(screen.queryByRole('button', { name: /dismiss/i })).not.toBeInTheDocument()
    })

    it('shows dismiss button when dismissible is true', () => {
      render(<Alert dismissible>Dismissible</Alert>)
      expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument()
    })

    it('calls onClose when dismiss button is clicked', async () => {
      const user = userEvent.setup()
      const handleClose = vi.fn()
      render(
        <Alert dismissible onClose={handleClose}>
          Dismissible
        </Alert>
      )

      await user.click(screen.getByRole('button', { name: /dismiss/i }))
      expect(handleClose).toHaveBeenCalledTimes(1)
    })

    it('supports deprecated onDismiss as alias for onClose', async () => {
      const user = userEvent.setup()
      const handleDismiss = vi.fn()
      render(
        <Alert dismissible onDismiss={handleDismiss}>
          Dismissible
        </Alert>
      )

      await user.click(screen.getByRole('button', { name: /dismiss/i }))
      expect(handleDismiss).toHaveBeenCalledTimes(1)
    })

    it('prefers onClose over deprecated onDismiss when both provided', async () => {
      const user = userEvent.setup()
      const handleClose = vi.fn()
      const handleDismiss = vi.fn()
      render(
        <Alert dismissible onClose={handleClose} onDismiss={handleDismiss}>
          Dismissible
        </Alert>
      )

      await user.click(screen.getByRole('button', { name: /dismiss/i }))
      expect(handleClose).toHaveBeenCalledTimes(1)
      expect(handleDismiss).not.toHaveBeenCalled()
    })
  })

  it('applies custom className', () => {
    render(<Alert className="custom-class">Test</Alert>)
    const alert = screen.getByRole('status')
    expect(alert.className).toContain('custom-class')
  })

  it('forwards ref to the root element', () => {
    // createRef, not a hand-rolled `{ current: null } as RefObject<T>`:
    // @types/react 19 narrowed RefObject<T>.current to T (no implicit null),
    // so that cast stops compiling there while compiling fine on 18.
    const ref = createRef<HTMLDivElement>()
    render(<Alert ref={ref}>Ref test</Alert>)
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })

  it('passes through additional HTML attributes', () => {
    render(<Alert data-testid="my-alert">Attrs</Alert>)
    expect(screen.getByTestId('my-alert')).toBeInTheDocument()
  })

  describe('live role', () => {
    it.each([
      ['info', 'status'],
      ['success', 'status'],
      ['warning', 'alert'],
      ['destructive', 'alert'],
      ['error', 'alert'],
      [undefined, 'status'],
    ] as const)('variant %s renders role=%s', (variant, role) => {
      render(<Alert variant={variant}>Message</Alert>)
      expect(screen.getByText('Message').closest('[role]')).toHaveAttribute('role', role)
    })

    it("a consumer's role wins over the variant's", () => {
      render(
        <>
          <Alert variant="success" role="alert">
            Urgent success
          </Alert>
          <Alert variant="destructive" role="status">
            Quiet error
          </Alert>
        </>
      )
      expect(screen.getByRole('alert')).toHaveTextContent('Urgent success')
      expect(screen.getByRole('status')).toHaveTextContent('Quiet error')
    })

    it('an explicit role={undefined} keeps the variant role', () => {
      // A wrapper forwarding an optional `role` passes undefined; that must
      // not strip the live role.
      render(
        <>
          <Alert variant="info" role={undefined}>
            Info
          </Alert>
          <Alert variant="destructive" role={undefined}>
            Error
          </Alert>
        </>
      )
      expect(screen.getByRole('status')).toHaveTextContent('Info')
      expect(screen.getByRole('alert')).toHaveTextContent('Error')
    })
  })

  describe('headingLevel', () => {
    it('renders the title as a paragraph, not a heading, by default', () => {
      const { container } = render(<Alert title="Heads up">Body</Alert>)
      expect(screen.queryByRole('heading')).toBeNull()
      expect(container.querySelector('p')).toHaveTextContent('Heads up')
    })

    it('renders the title at the given level with the same classes', () => {
      const { container } = render(<Alert title="Base">Body</Alert>)
      const baseClass = container.querySelector('p')!.className
      render(
        <Alert title="Saved" headingLevel={2}>
          Body
        </Alert>
      )
      expect(screen.getByRole('heading', { level: 2, name: 'Saved' }).className).toBe(baseClass)
    })

    it('accepts only levels 2 to 6', () => {
      // @ts-expect-error -- 1 is not a valid heading level
      void (<Alert headingLevel={1} />)
      // @ts-expect-error -- 7 is not a valid heading level
      void (<Alert headingLevel={7} />)
    })
  })

  describe('dismiss label', () => {
    it('reads "Dismiss" in English', () => {
      render(<Alert dismissible>Body</Alert>)
      expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument()
    })

    it('follows the locale and ignores toast.close overrides', () => {
      const { unmount } = render(
        <LocaleProvider locale={zhTW}>
          <Alert dismissible>Body</Alert>
        </LocaleProvider>
      )
      expect(screen.getByRole('button', { name: '關閉' })).toBeInTheDocument()
      unmount()
      render(
        <LocaleProvider locale={{ alert: { dismiss: 'Hide' }, toast: { close: 'Shut' } }}>
          <Alert dismissible>Body</Alert>
        </LocaleProvider>
      )
      expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument()
    })
  })
})
