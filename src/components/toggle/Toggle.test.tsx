import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { FormControl, FormField, FormLabel } from '../form/Form'
import { Toggle } from './Toggle'

describe('Toggle', () => {
  it('renders as a switch role', () => {
    render(<Toggle />)
    expect(screen.getByRole('switch')).toBeInTheDocument()
  })

  it('toggles on click', async () => {
    const onChange = vi.fn()
    render(<Toggle onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onChange).toHaveBeenCalled()
  })

  it('renders label text', () => {
    render(<Toggle label="Enable notifications" />)
    expect(screen.getByText('Enable notifications')).toBeInTheDocument()
  })

  it('renders description text', () => {
    render(<Toggle label="Notifications" description="Receive email updates" />)
    expect(screen.getByText('Receive email updates')).toBeInTheDocument()
  })

  it('supports disabled state', () => {
    render(<Toggle disabled />)
    expect(screen.getByRole('switch')).toBeDisabled()
  })

  it('label links to toggle via htmlFor', () => {
    render(<Toggle label="Dark mode" id="dark-toggle" />)
    expect(screen.getByText('Dark mode')).toHaveAttribute('for', 'dark-toggle')
  })

  it('applies error styling when error prop is true', () => {
    const { container } = render(<Toggle error />)
    expect(container.querySelector('.ring-destructive')).toBeInTheDocument()
  })

  it('renders errorMessage text', () => {
    render(<Toggle label="Notifications" error errorMessage="Must be enabled" />)
    const message = screen.getByText('Must be enabled')
    expect(message).toBeInTheDocument()
    expect(message.className).toContain('text-destructive')
  })

  it('renders errorMessage without label or description', () => {
    render(<Toggle error errorMessage="Required" />)
    expect(screen.getByText('Required')).toBeInTheDocument()
  })
})

describe('Toggle error semantics', () => {
  it('marks the control invalid and describes it by the message', () => {
    render(<Toggle label="Notify" error errorMessage="Required" />)
    const control = screen.getByRole('switch', { name: 'Notify' })
    expect(control).toHaveAttribute('aria-invalid', 'true')
    expect(control).toHaveAccessibleDescription('Required')
  })

  it('has no aria-invalid or describedby without an error', () => {
    render(<Toggle label="Notify" />)
    const control = screen.getByRole('switch', { name: 'Notify' })
    expect(control).not.toHaveAttribute('aria-invalid')
    expect(control).not.toHaveAttribute('aria-describedby')
  })
})

describe('Toggle name', () => {
  // The track labels the input by wrapping it, not with `for`, and the input has no
  // aria-labelledby: every label still counts toward the name, as in 0.24.0 (a11y-semantics
  // verify round-01 FIX-1).
  it('keeps a FormLabel from FormControl in the name', () => {
    render(
      <FormField>
        <FormLabel>Notifications</FormLabel>
        <FormControl>
          <Toggle label="Email" />
        </FormControl>
      </FormField>
    )
    expect(screen.getByRole('switch')).toHaveAccessibleName('Notifications Email')
  })

  it('has its text label as its first <label for> (axe label-title-only)', () => {
    render(<Toggle id="t" label="Notify" error errorMessage="Required" />)
    expect(document.querySelector('label[for="t"]')).toHaveTextContent('Notify')
    expect(screen.getByRole('switch')).toHaveAccessibleName('Notify')
    expect(screen.getByRole('switch')).not.toHaveAttribute('aria-labelledby')
  })

  it('a click on the track changes it once', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(<Toggle label="Notify" onChange={onChange} />)
    await user.click(container.querySelector('label:has(input)')!)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('switch')).toBeChecked()
  })
})
