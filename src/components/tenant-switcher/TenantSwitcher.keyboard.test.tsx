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

// Chromium's name for the trigger (api-extensions AC-92), read from the
// accessibility tree over CDP (getAXName, src/test-commands.ax.ts): JavaScript
// accname is not evidence of what Chromium computes. Under jsdom (the `unit`
// project also picks up *.keyboard.test.tsx) there is no Chromium to ask.
const realBrowser = !navigator.userAgent.includes('jsdom')

async function getAXName(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
}

const acme: TenantItem = { id: 'a', name: 'Acme' }

describe.skipIf(!realBrowser)('TenantSwitcher trigger name in Chromium (CDP)', () => {
  it('aria-label: "<aria-label> <tenant>"', async () => {
    render(<TenantSwitcher tenants={[acme]} value={acme} aria-label="切換租戶" data-testid="ts" />)

    expect(await getAXName('[data-testid="ts"] > button')).toMatchObject({
      role: 'button',
      name: '切換租戶 Acme',
    })
  })

  it('<label for> + id: "<label> <tenant>"', async () => {
    render(
      <>
        <label htmlFor="tenant">租戶</label>
        <TenantSwitcher tenants={[acme]} value={acme} id="tenant" />
      </>
    )

    expect(await getAXName('#tenant')).toMatchObject({ role: 'button', name: '租戶 Acme' })
  })

  it('aria-labelledby: "<referenced text> <tenant>"', async () => {
    render(
      <>
        <span id="lbl">組織</span>
        <TenantSwitcher tenants={[acme]} value={acme} aria-labelledby="lbl" data-testid="ts" />
      </>
    )

    expect(await getAXName('[data-testid="ts"] > button')).toMatchObject({ name: '組織 Acme' })
  })

  it('no naming attributes: the tenant, as before', async () => {
    render(<TenantSwitcher tenants={[acme]} value={acme} data-testid="ts" />)

    expect(await getAXName('[data-testid="ts"] > button')).toMatchObject({ name: 'Acme' })
  })
})
