import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { createRef } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { TenantSwitcher, type TenantItem } from './TenantSwitcher'

const tenants: TenantItem[] = [
  {
    id: '1',
    name: 'Acme Corp',
    slug: 'acme',
    status: 'active',
    statusVariant: 'success',
    planLabel: 'Pro',
  },
  {
    id: '2',
    name: 'Beta Inc',
    slug: 'beta',
    status: 'trial',
    statusVariant: 'warning',
    planLabel: 'Free',
  },
  { id: '3', name: 'Gamma Ltd', slug: 'gamma' },
]

function getTrigger() {
  // The trigger is the first button in the component
  return screen.getAllByRole('button')[0]
}

describe('TenantSwitcher', () => {
  it('renders trigger with "All Tenants" when no tenant selected', () => {
    render(<TenantSwitcher tenants={tenants} />)
    expect(screen.getByText('All Tenants')).toBeInTheDocument()
  })

  it('renders trigger with current tenant name', () => {
    render(<TenantSwitcher tenants={tenants} value={tenants[0]} />)
    expect(screen.getByText('Acme Corp')).toBeInTheDocument()
  })

  it('opens dropdown on click', async () => {
    render(<TenantSwitcher tenants={tenants} />)
    await userEvent.click(getTrigger())
    expect(screen.getByPlaceholderText('Search tenants...')).toBeInTheDocument()
  })

  it('shows all tenants in dropdown', async () => {
    render(<TenantSwitcher tenants={tenants} />)
    await userEvent.click(getTrigger())
    expect(screen.getByText('Acme Corp')).toBeInTheDocument()
    expect(screen.getByText('Beta Inc')).toBeInTheDocument()
    expect(screen.getByText('Gamma Ltd')).toBeInTheDocument()
  })

  it('filters tenants by search', async () => {
    render(<TenantSwitcher tenants={tenants} />)
    await userEvent.click(getTrigger())
    await userEvent.type(screen.getByPlaceholderText('Search tenants...'), 'acme')
    expect(screen.getByText('Acme Corp')).toBeInTheDocument()
    expect(screen.queryByText('Beta Inc')).not.toBeInTheDocument()
  })

  it('calls onChange when a tenant is clicked', async () => {
    const onChange = vi.fn()
    render(<TenantSwitcher tenants={tenants} onChange={onChange} />)
    await userEvent.click(getTrigger())
    await userEvent.click(screen.getByText('Beta Inc'))
    expect(onChange).toHaveBeenCalledWith(tenants[1])
  })

  it('calls onChange with null when All Tenants option is clicked', async () => {
    const onChange = vi.fn()
    render(<TenantSwitcher tenants={tenants} value={tenants[0]} onChange={onChange} />)
    await userEvent.click(getTrigger())
    // Click the "Platform-wide view" text's parent button (the All Tenants dropdown option)
    await userEvent.click(screen.getByText('Platform-wide view'))
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('hides All Tenants option when showAllOption is false', async () => {
    render(<TenantSwitcher tenants={tenants} value={tenants[0]} showAllOption={false} />)
    await userEvent.click(getTrigger())
    expect(screen.queryByText('Platform-wide view')).not.toBeInTheDocument()
  })

  it('shows empty message when no tenants match search', async () => {
    render(<TenantSwitcher tenants={tenants} />)
    await userEvent.click(getTrigger())
    await userEvent.type(screen.getByPlaceholderText('Search tenants...'), 'zzzzz')
    expect(screen.getByText('No tenants found')).toBeInTheDocument()
  })

  it('shows loading state', async () => {
    render(<TenantSwitcher tenants={[]} loading />)
    await userEvent.click(getTrigger())
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })

  describe('deprecated aliases', () => {
    it('supports deprecated currentTenant as alias for value and warns', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(<TenantSwitcher tenants={tenants} currentTenant={tenants[0]} />)
      expect(screen.getByText('Acme Corp')).toBeInTheDocument()
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('`currentTenant` is deprecated'))
      warnSpy.mockRestore()
    })

    it('supports deprecated onSelect as alias for onChange and warns', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const onSelect = vi.fn()
      render(<TenantSwitcher tenants={tenants} onSelect={onSelect} />)
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('`onSelect` is deprecated'))
      warnSpy.mockRestore()
      await userEvent.click(getTrigger())
      await userEvent.click(screen.getByText('Beta Inc'))
      expect(onSelect).toHaveBeenCalledWith(tenants[1])
    })

    it('prefers value over deprecated currentTenant when both provided', () => {
      render(<TenantSwitcher tenants={tenants} value={tenants[1]} currentTenant={tenants[0]} />)
      expect(screen.getByText('Beta Inc')).toBeInTheDocument()
      expect(screen.queryByText('Acme Corp')).not.toBeInTheDocument()
    })

    it('prefers onChange over deprecated onSelect when both provided', async () => {
      const onChange = vi.fn()
      const onSelect = vi.fn()
      render(<TenantSwitcher tenants={tenants} onChange={onChange} onSelect={onSelect} />)
      await userEvent.click(getTrigger())
      await userEvent.click(screen.getByText('Beta Inc'))
      expect(onChange).toHaveBeenCalledWith(tenants[1])
      expect(onSelect).not.toHaveBeenCalled()
    })
  })
})

describe('TenantSwitcher disclosure semantics', () => {
  it('trigger has no aria-haspopup and aria-controls only while open', async () => {
    render(<TenantSwitcher tenants={tenants} />)
    const trigger = getTrigger()
    expect(trigger).not.toHaveAttribute('aria-haspopup')
    expect(trigger).not.toHaveAttribute('aria-controls')
    await userEvent.click(trigger)
    const panelId = trigger.getAttribute('aria-controls')
    expect(panelId).toBeTruthy()
    expect(document.getElementById(panelId!)).toContainElement(
      screen.getByRole('textbox', { name: 'Search tenants...' })
    )
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(screen.queryByRole('option')).toBeNull()
  })

  it('names the search input after the shown placeholder', async () => {
    render(<TenantSwitcher tenants={tenants} searchPlaceholder="Find org" />)
    await userEvent.click(getTrigger())
    expect(screen.getByRole('textbox', { name: 'Find org' })).toHaveAttribute(
      'placeholder',
      'Find org'
    )
  })

  it('marks only the selected option with aria-current', async () => {
    render(<TenantSwitcher tenants={tenants} value={tenants[1]} />)
    await userEvent.click(getTrigger())
    const current = screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-current') === 'true')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent('Beta Inc')
  })

  it('marks the "All Tenants" option current when value is null', async () => {
    render(<TenantSwitcher tenants={tenants} value={null} />)
    await userEvent.click(getTrigger())
    const current = screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-current') === 'true')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent('All Tenants')
  })
})

// api-extensions D26: naming attributes go to the trigger, not the root.
describe('TenantSwitcher trigger naming', () => {
  const NAMING_ATTRS = ['id', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid']

  it('names the trigger "<aria-label> <tenant>" and keeps aria-label off the root', () => {
    const ref = createRef<HTMLDivElement>()
    render(<TenantSwitcher ref={ref} tenants={tenants} value={tenants[0]} aria-label="切換租戶" />)
    expect(getTrigger()).toHaveAccessibleName('切換租戶 Acme Corp')
    expect(ref.current).not.toHaveAttribute('aria-label')
  })

  it('names the "All Tenants" view the same way', () => {
    render(<TenantSwitcher tenants={tenants} value={null} aria-label="切換租戶" />)
    expect(getTrigger()).toHaveAccessibleName('切換租戶 All Tenants')
  })

  it('moves id to the trigger so <label for> names it', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <>
        <label htmlFor="tenant">租戶</label>
        <TenantSwitcher ref={ref} tenants={tenants} value={tenants[1]} id="tenant" />
      </>
    )
    expect(getTrigger()).toHaveAttribute('id', 'tenant')
    expect(getTrigger()).toHaveAccessibleName('租戶 Beta Inc')
    expect(ref.current).not.toHaveAttribute('id')
  })

  it('names from aria-labelledby and moves describedby/invalid to the trigger', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <>
        <span id="lbl">組織</span>
        <p id="hint">說明</p>
        <TenantSwitcher
          ref={ref}
          tenants={tenants}
          value={tenants[0]}
          aria-labelledby="lbl"
          aria-describedby="hint"
          aria-invalid={false}
        />
      </>
    )
    const trigger = screen.getByRole('button', { name: '組織 Acme Corp' })
    expect(trigger).toHaveAccessibleDescription('說明')
    expect(trigger).toHaveAttribute('aria-invalid', 'false')
    for (const attr of NAMING_ATTRS) expect(ref.current).not.toHaveAttribute(attr)
  })

  it('keeps className, data-* and handlers on the root', () => {
    const ref = createRef<HTMLDivElement>()
    const onKeyDown = vi.fn()
    render(
      <TenantSwitcher
        ref={ref}
        tenants={tenants}
        id="tenant"
        className="custom"
        data-x="1"
        onKeyDown={onKeyDown}
      />
    )
    expect(ref.current).toHaveClass('custom')
    expect(ref.current).toHaveAttribute('data-x', '1')
    fireEvent.keyDown(getTrigger(), { key: 'a' })
    expect(onKeyDown).toHaveBeenCalled()
  })

  it('without naming attributes the trigger is named by the tenant, as before', () => {
    render(<TenantSwitcher tenants={tenants} value={tenants[0]} />)
    expect(getTrigger()).toHaveAccessibleName('Acme Corp')
    expect(getTrigger()).not.toHaveAttribute('id')
    expect(getTrigger()).not.toHaveAttribute('aria-labelledby')
  })

  it('[property] idrefs resolve, the name is non-empty, the root has none of the five', () => {
    fc.assert(
      fc.property(
        fc.record(
          {
            id: fc.constantFrom('t-id', 't-id2'),
            'aria-label': fc.constantFrom('切換租戶', 'Tenant'),
            'aria-labelledby': fc.constantFrom('ext', 'ext ext2'),
            'aria-describedby': fc.constantFrom('desc', 'desc ext'),
            'aria-invalid': fc.constantFrom(true, false, 'grammar' as const),
          },
          { requiredKeys: [] }
        ),
        fc.constantFrom(null, tenants[0], tenants[2]),
        (attrs, value) => {
          const ref = createRef<HTMLDivElement>()
          const { unmount } = render(
            <>
              <span id="ext">外部</span>
              <span id="ext2">標籤</span>
              <p id="desc">說明</p>
              <TenantSwitcher ref={ref} tenants={tenants} value={value} {...attrs} />
            </>
          )
          try {
            const trigger = ref.current!.querySelector('button')!
            for (const attr of ['aria-labelledby', 'aria-describedby']) {
              const tokens = (trigger.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)
              for (const token of tokens) expect(document.getElementById(token)).not.toBeNull()
            }
            expect(trigger).toHaveAccessibleName(/\S/)
            for (const attr of NAMING_ATTRS) expect(ref.current).not.toHaveAttribute(attr)
          } finally {
            unmount()
          }
        }
      ),
      { numRuns: 60 }
    )
  })
})
