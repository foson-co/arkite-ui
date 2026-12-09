import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { FormControl, FormField, FormMessage } from '../form'
import { Combobox, type ComboboxOption } from './Combobox'

const options: ComboboxOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', description: 'A red fruit' },
  { value: 'date', label: 'Date', disabled: true },
]

describe('Combobox', () => {
  it('renders trigger button', () => {
    render(<Combobox options={options} />)
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('shows placeholder text', () => {
    render(<Combobox options={options} placeholder="Pick a fruit" />)
    expect(screen.getByText('Pick a fruit')).toBeInTheDocument()
  })

  it('shows default placeholder when none provided', () => {
    render(<Combobox options={options} />)
    expect(screen.getByText('Select...')).toBeInTheDocument()
  })

  it('opens dropdown on click', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} />)

    await user.click(screen.getByRole('combobox'))

    expect(screen.getByText('Apple')).toBeInTheDocument()
    expect(screen.getByText('Banana')).toBeInTheDocument()
    expect(screen.getByText('Cherry')).toBeInTheDocument()
  })

  it('filters options by search', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} />)

    await user.click(screen.getByRole('combobox'))
    const searchInput = screen.getByPlaceholderText('Search...')
    await user.type(searchInput, 'ban')

    expect(screen.getByText('Banana')).toBeInTheDocument()
    expect(screen.queryByText('Apple')).not.toBeInTheDocument()
    expect(screen.queryByText('Cherry')).not.toBeInTheDocument()
  })

  it('filters options by description', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} />)

    await user.click(screen.getByRole('combobox'))
    const searchInput = screen.getByPlaceholderText('Search...')
    await user.type(searchInput, 'red fruit')

    expect(screen.getByText('Cherry')).toBeInTheDocument()
    expect(screen.queryByText('Apple')).not.toBeInTheDocument()
  })

  it('selects a single option', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<Combobox options={options} onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByText('Apple'))

    expect(onChange).toHaveBeenCalledWith('apple')
  })

  it('displays selected option label on the trigger', async () => {
    render(<Combobox options={options} value="banana" />)
    expect(screen.getByText('Banana')).toBeInTheDocument()
    expect(screen.queryByText('Select...')).not.toBeInTheDocument()
  })

  it('closes dropdown after single selection', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} onChange={vi.fn()} />)

    await user.click(screen.getByRole('combobox'))
    expect(screen.getByText('Apple')).toBeInTheDocument()

    await user.click(screen.getByText('Apple'))
    // After single select, the dropdown option list should close
    expect(screen.queryByPlaceholderText('Search...')).not.toBeInTheDocument()
  })

  it('supports multiple selection', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<Combobox options={options} multiple value={['apple']} onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByText('Banana'))

    expect(onChange).toHaveBeenCalledWith(['apple', 'banana'])
  })

  it('deselects in multiple mode', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<Combobox options={options} multiple value={['apple', 'banana']} onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    // "Apple" appears both in the trigger badge and the dropdown option list,
    // so target the one inside the popover content (dialog role).
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByText('Apple'))

    expect(onChange).toHaveBeenCalledWith(['banana'])
  })

  it('displays multiple selected labels as badges', () => {
    render(<Combobox options={options} multiple value={['apple', 'banana']} />)

    expect(screen.getByText('Apple')).toBeInTheDocument()
    expect(screen.getByText('Banana')).toBeInTheDocument()
  })

  it('keeps dropdown open after multiple selection', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} multiple value={[]} onChange={vi.fn()} />)

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByText('Apple'))

    // Dropdown should remain open for multiple selection
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
  })

  it('disables the trigger button when disabled', () => {
    render(<Combobox options={options} disabled />)
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('does not open dropdown when disabled', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} disabled />)

    await user.click(screen.getByRole('combobox'))

    expect(screen.queryByPlaceholderText('Search...')).not.toBeInTheDocument()
  })

  it('applies error styling when error is true', () => {
    render(<Combobox options={options} error />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.className).toContain('border-destructive')
  })

  it('does not apply error styling when error is false', () => {
    render(<Combobox options={options} />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.className).not.toContain('border-destructive')
  })

  it('shows loading state', async () => {
    const user = userEvent.setup()
    render(<Combobox options={[]} loading />)

    await user.click(screen.getByRole('combobox'))

    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('shows empty state message when no options match', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} />)

    await user.click(screen.getByRole('combobox'))
    const searchInput = screen.getByPlaceholderText('Search...')
    await user.type(searchInput, 'xyz nothing matches')

    expect(screen.getByText('No results found.')).toBeInTheDocument()
  })

  it('shows custom empty state message', async () => {
    const user = userEvent.setup()
    render(<Combobox options={[]} emptyMessage="Nothing here!" />)

    await user.click(screen.getByRole('combobox'))

    expect(screen.getByText('Nothing here!')).toBeInTheDocument()
  })

  it('applies sm size variant', () => {
    render(<Combobox options={options} size="sm" />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.className).toContain('h-8')
    expect(trigger.className).toContain('text-xs')
  })

  it('applies md size variant by default', () => {
    render(<Combobox options={options} />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.className).toContain('h-10')
    expect(trigger.className).toContain('text-sm')
  })

  it('applies lg size variant', () => {
    render(<Combobox options={options} size="lg" />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.className).toContain('h-12')
    expect(trigger.className).toContain('text-base')
  })

  it('applies custom className to trigger', () => {
    render(<Combobox options={options} className="my-custom-class" />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.className).toContain('my-custom-class')
  })

  it('uses custom search placeholder', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} searchPlaceholder="Type to search..." />)

    await user.click(screen.getByRole('combobox'))

    expect(screen.getByPlaceholderText('Type to search...')).toBeInTheDocument()
  })

  it('calls onSearch when typing in search input', async () => {
    const onSearch = vi.fn()
    const user = userEvent.setup()
    render(<Combobox options={options} onSearch={onSearch} />)

    await user.click(screen.getByRole('combobox'))
    const searchInput = screen.getByPlaceholderText('Search...')
    await user.type(searchInput, 'abc')

    expect(onSearch).toHaveBeenCalledWith('a')
    expect(onSearch).toHaveBeenCalledWith('ab')
    expect(onSearch).toHaveBeenCalledWith('abc')
  })

  it('renders errorMessage text', () => {
    render(<Combobox options={options} error errorMessage="Selection required" />)
    const message = screen.getByText('Selection required')
    expect(message).toBeInTheDocument()
    expect(message.className).toContain('text-destructive')
  })
})

describe('Combobox uncontrolled value', () => {
  it('shows defaultValue label on the trigger', () => {
    render(<Combobox options={options} defaultValue="banana" />)
    expect(screen.getByText('Banana')).toBeInTheDocument()
    expect(screen.queryByText('Select...')).not.toBeInTheDocument()
  })

  it('updates the trigger after selecting and still calls onChange', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<Combobox options={options} onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByText('Apple'))

    expect(onChange).toHaveBeenCalledWith('apple')
    expect(screen.getByText('Apple')).toBeInTheDocument()
    expect(screen.queryByText('Select...')).not.toBeInTheDocument()
  })

  it('tracks multiple selections uncontrolled', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<Combobox options={options} multiple defaultValue={['apple']} onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByText('Banana'))

    expect(onChange).toHaveBeenCalledWith(['apple', 'banana'])
    // Both labels now render as badges on the trigger
    const trigger = screen.getByRole('combobox')
    expect(within(trigger).getByText('Apple')).toBeInTheDocument()
    expect(within(trigger).getByText('Banana')).toBeInTheDocument()
  })
})

describe('Combobox controlled open', () => {
  it('renders the dropdown when open is true', () => {
    render(<Combobox options={options} open />)
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
  })

  it('opens initially with defaultOpen', () => {
    render(<Combobox options={options} defaultOpen />)
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
  })

  it('stays closed when open is false even after clicking the trigger', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<Combobox options={options} open={false} onOpenChange={onOpenChange} />)

    await user.click(screen.getByRole('combobox'))

    expect(screen.queryByPlaceholderText('Search...')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it('calls onOpenChange when the dropdown opens and closes', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<Combobox options={options} onOpenChange={onOpenChange} />)

    await user.click(screen.getByRole('combobox'))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)

    await user.click(screen.getByText('Apple'))
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })
})

describe('Combobox error semantics', () => {
  it('marks the trigger invalid and describes it by the message', () => {
    render(<Combobox options={[{ value: 'a', label: 'A' }]} error errorMessage="Required" />)
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAccessibleDescription('Required')
  })

  it('has no aria-invalid or describedby without an error', () => {
    render(<Combobox options={[{ value: 'a', label: 'A' }]} />)
    const trigger = screen.getByRole('combobox')
    expect(trigger).not.toHaveAttribute('aria-invalid')
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })
})

describe('Combobox naming (api-extensions D20–D22)', () => {
  const countries: ComboboxOption[] = [
    { value: 'tw', label: '台灣' },
    { value: 'jp', label: '日本' },
  ]

  it('takes its id and names itself "<label for> <value>"', () => {
    render(
      <>
        <label htmlFor="country">國家</label>
        <Combobox id="country" options={countries} defaultValue="tw" />
      </>
    )
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveAttribute('id', 'country')
    expect(trigger).toHaveAccessibleName('國家 台灣')
  })

  it('falls back to the placeholder after the label when there is no value', () => {
    render(
      <>
        <label htmlFor="country">國家</label>
        <Combobox id="country" options={countries} />
      </>
    )
    expect(screen.getByRole('combobox')).toHaveAccessibleName('國家 Select...')
  })

  it('names itself "<aria-label> <value>"', () => {
    render(<Combobox aria-label="國家" options={countries} defaultValue="tw" />)
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveAttribute('aria-label', '國家')
    expect(trigger).toHaveAccessibleName('國家 台灣')
  })

  it('puts consumer aria-labelledby before the value, over aria-label', () => {
    render(
      <>
        <span id="lbl">國家</span>
        <Combobox aria-labelledby="lbl" aria-label="X" options={countries} defaultValue="tw" />
      </>
    )
    const trigger = screen.getByRole('combobox')
    const tokens = trigger.getAttribute('aria-labelledby')!.split(' ')
    expect(tokens[0]).toBe('lbl')
    expect(tokens).toHaveLength(2)
    expect(trigger).toHaveAccessibleName('國家 台灣')
  })

  it('keeps the value-only name without a label source', () => {
    render(<Combobox options={countries} defaultValue="tw" />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.getAttribute('aria-labelledby')!.split(' ')).toHaveLength(1)
    expect(trigger).toHaveAccessibleName('台灣')
  })

  it('is wired by FormField and FormControl', () => {
    const { rerender } = render(
      <FormField label="國家" errorMessage="必填">
        <FormControl>
          <Combobox options={countries} defaultValue="tw" />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveAccessibleName('國家 台灣')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAccessibleDescription(expect.stringContaining('必填'))

    rerender(
      <FormField label="國家">
        <FormControl>
          <Combobox options={countries} defaultValue="tw" />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-invalid')
  })

  it('merges aria-describedby before its error and lets aria-invalid win', () => {
    render(
      <Combobox
        options={countries}
        aria-describedby="hint"
        aria-invalid={false}
        error
        errorMessage="必填"
      />
    )
    const trigger = screen.getByRole('combobox')
    const tokens = trigger.getAttribute('aria-describedby')!.split(' ')
    expect(tokens[0]).toBe('hint')
    expect(document.getElementById(tokens[1])).toHaveTextContent('必填')
    expect(trigger).toHaveAttribute('aria-invalid', 'false')
  })

  describe('popup and search input names', () => {
    async function openPopup() {
      await userEvent.setup().click(screen.getByRole('combobox'))
      return screen.getByRole('dialog')
    }

    it('names the popup after the <label for> text, leaving out aria-hidden parts', async () => {
      render(
        <>
          <label htmlFor="country">
            國家<span aria-hidden="true"> *</span>
          </label>
          <Combobox id="country" options={countries} defaultValue="tw" />
        </>
      )
      const dialog = await openPopup()
      const [nameId] = dialog.getAttribute('aria-labelledby')!.split(' ')
      expect(nameId).not.toBe('country')
      const nameSpan = document.getElementById(nameId)!
      expect(nameSpan).toHaveAttribute('title', '國家')
      expect(nameSpan).toBeEmptyDOMElement()
      expect(dialog).toHaveAccessibleName('國家')
      expect(screen.getByText('國家')).toBeInstanceOf(HTMLLabelElement)
    })

    it('uses aria-label, consumer aria-labelledby, or the placeholder', async () => {
      const { unmount } = render(<Combobox aria-label="國家" options={countries} />)
      expect(await openPopup()).toHaveAccessibleName('國家')
      unmount()

      const second = render(
        <>
          <span id="lbl">國家</span>
          <Combobox aria-labelledby="lbl" options={countries} />
        </>
      )
      expect(await openPopup()).toHaveAttribute('aria-labelledby', 'lbl')
      second.unmount()

      render(<Combobox options={countries} placeholder="選擇國家" />)
      expect(await openPopup()).toHaveAccessibleName('選擇國家')
    })

    it('names the search input', async () => {
      render(<Combobox options={countries} searchPlaceholder="搜尋國家" />)
      await openPopup()
      expect(screen.getByRole('textbox', { name: '搜尋國家' })).toBeInTheDocument()
    })
  })

  describe('aria-selected', () => {
    it('reflects the selection in multi-select, not the highlight', async () => {
      const user = userEvent.setup()
      render(<Combobox multiple options={countries} defaultValue={['jp']} />)
      await user.click(screen.getByRole('combobox'))
      await user.keyboard('{ArrowDown}')
      const [tw, jp] = screen.getAllByRole('option')
      expect(tw).toHaveAttribute('aria-selected', 'false')
      expect(jp).toHaveAttribute('aria-selected', 'true')
    })

    it('follows the highlight in single select', async () => {
      const user = userEvent.setup()
      render(<Combobox options={countries} defaultValue="jp" />)
      await user.click(screen.getByRole('combobox'))
      await user.keyboard('{ArrowUp}')
      const [tw, jp] = screen.getAllByRole('option')
      expect(tw).toHaveAttribute('aria-selected', 'true')
      expect(jp).toHaveAttribute('aria-selected', 'false')
    })
  })
})
