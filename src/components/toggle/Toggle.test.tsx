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
  // The DOM is the 0.24.0 one: the track wraps the input and is also its <label for>, the text
  // label is a second <label for>, and the input has no aria-labelledby, so every label counts
  // toward the name. axe's label-title-only reads only the first <label for> (the empty track)
  // and is a proven false positive (a11y-semantics 04-verify/round-02-fix.md).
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

  it("keeps a consumer's own <label htmlFor> in the name", () => {
    render(
      <>
        <label htmlFor="t-alerts">Alerts</label>
        <Toggle id="t-alerts" label="Email" />
      </>
    )
    expect(screen.getByRole('switch')).toHaveAccessibleName('Alerts Email')
  })

  it('labels the input with the track as well as the text label, and no aria-labelledby', () => {
    const { container } = render(<Toggle label="Notify" error errorMessage="Required" />)
    const input = screen.getByRole('switch')
    expect(container.querySelector('label:has(input)')).toHaveAttribute('for', input.id)
    expect(input).toHaveAccessibleName('Notify')
    expect(input).not.toHaveAttribute('aria-labelledby')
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
