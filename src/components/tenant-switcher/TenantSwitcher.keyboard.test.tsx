import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { TenantSwitcher, type TenantItem } from './TenantSwitcher'

// Disclosure pattern: the trigger toggles a panel of plain buttons; Escape
// inside the panel and picking an option both close it and return focus to
// the trigger. https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

const tenants: TenantItem[] = [
  { id: '1', name: 'Acme Corp', slug: 'acme' },
  { id: '2', name: 'Beta Inc', slug: 'beta' },
]

function getTrigger() {
  return screen.getAllByRole('button')[0]
}

describe('TenantSwitcher keyboard interaction (disclosure)', () => {
  it('Escape in the search input closes, clears the search and focuses the trigger', async () => {
    const user = userEvent.setup()
    render(<TenantSwitcher tenants={tenants} />)
    const trigger = getTrigger()
    await user.click(trigger)
    await user.keyboard('acme')
    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    expect(screen.getByRole('textbox')).toHaveValue('')
  })

  it('Enter on an option calls onChange once, closes and focuses the trigger', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<TenantSwitcher tenants={tenants} onChange={onChange} />)
    const trigger = getTrigger()
    await user.click(trigger)
    screen.getByRole('button', { name: /Beta Inc/ }).focus()
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith(tenants[1])
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
  })
})
