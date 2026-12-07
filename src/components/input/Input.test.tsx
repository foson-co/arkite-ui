import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Input } from './Input'

describe('Input', () => {
  it('renders an input element', () => {
    render(<Input placeholder="Enter text" />)
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument()
  })

  it('handles value changes', async () => {
    const onChange = vi.fn()
    render(<Input onChange={onChange} placeholder="type here" />)
    const input = screen.getByPlaceholderText('type here')
    await userEvent.type(input, 'hello')
    expect(onChange).toHaveBeenCalled()
    expect(input).toHaveValue('hello')
  })

  it('is disabled when disabled prop is true', () => {
    render(<Input disabled placeholder="disabled" />)
    expect(screen.getByPlaceholderText('disabled')).toBeDisabled()
  })

  it('shows error message', () => {
    render(<Input error errorMessage="Required field" />)
    expect(screen.getByText('Required field')).toBeInTheDocument()
  })

  it('applies error styling', () => {
    render(<Input error placeholder="err" />)
    expect(screen.getByPlaceholderText('err').className).toContain('border-destructive')
  })

  it('renders left addon', () => {
    render(<Input leftAddon={<span data-testid="icon">@</span>} />)
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  it('renders right addon', () => {
    render(<Input rightAddon={<span data-testid="suffix">.com</span>} />)
    expect(screen.getByTestId('suffix')).toBeInTheDocument()
  })

  it('forwards ref', () => {
    const ref = vi.fn()
    render(<Input ref={ref} />)
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLInputElement))
  })
})

describe('Input error semantics', () => {
  it('marks the control invalid and describes it by the message', () => {
    render(<Input aria-label="Email" error errorMessage="Required" />)
    const control = screen.getByRole('textbox', { name: 'Email' })
    expect(control).toHaveAttribute('aria-invalid', 'true')
    expect(control).toHaveAccessibleDescription('Required')
  })

  it('has no aria-invalid or describedby without an error', () => {
    render(<Input aria-label="Email" />)
    const control = screen.getByRole('textbox', { name: 'Email' })
    expect(control).not.toHaveAttribute('aria-invalid')
    expect(control).not.toHaveAttribute('aria-describedby')
  })
})

describe('Input aria-describedby merge', () => {
  it('keeps a consumer token first and a consumer aria-invalid', () => {
    render(
      <>
        <p id="hint-1">Hint</p>
        <Input
          aria-label="Email"
          aria-describedby="hint-1"
          aria-invalid={false}
          error
          errorMessage="Required"
        />
      </>
    )
    const control = screen.getByRole('textbox', { name: 'Email' })
    expect(control).toHaveAttribute('aria-invalid', 'false')
    expect(control.getAttribute('aria-describedby')?.split(' ')[0]).toBe('hint-1')
    expect(control).toHaveAccessibleDescription('Hint Required')
  })
})
