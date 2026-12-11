import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { createRef } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { DateRangePicker } from './DateRangePicker'
import { FormControl, FormField, FormMessage } from '../form/Form'

describe('DateRangePicker single input', () => {
  it.each([true, false])(
    'opens on textbox click only when enabled (%s)',
    async (openOnInputClick) => {
      const user = userEvent.setup()
      render(
        <DateRangePicker
          variant="single-input"
          openOnInputClick={openOnInputClick}
          aria-label="Travel dates"
        />
      )
      const input = screen.getByRole('textbox', { name: 'Travel dates' })
      await user.click(input)
      expect(input).toHaveFocus()
      if (openOnInputClick) {
        expect(screen.getByRole('dialog')).toBeVisible()
        await user.click(input)
        expect(screen.getByRole('dialog')).toBeVisible()
        await user.keyboard('{Escape}')
        expect(input).toHaveFocus()
      }
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    }
  )

  it('commits a typed range in the supplied format and clears it from the field', async () => {
    const onChange = vi.fn()
    const onClear = vi.fn()
    render(
      <DateRangePicker
        variant="single-input"
        format="dd/MM/yyyy"
        aria-label="Travel dates"
        onChange={onChange}
        onClear={onClear}
      />
    )
    const input = screen.getByRole('textbox', { name: 'Travel dates' })
    fireEvent.change(input, { target: { value: '18/02/2024 - 29/02/2024' } })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      start: new Date(2024, 1, 18),
      end: new Date(2024, 1, 29),
    })
    expect(input).toHaveValue('18/02/2024 – 29/02/2024')
    await userEvent.click(screen.getByRole('button', { name: 'Clear dates' }))
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(onClear).toHaveBeenCalledOnce()
  })

  it.each([
    '2025-02-29 – 2025-03-07',
    '2025-03-07 – 2025-03-06',
    '2025-02-28 – 2025-03-07',
    '2025-03-07 – 2025-04-01',
    '2025-03-07 –',
  ])('rejects invalid, incomplete or out-of-bounds drafts (%s)', (draft) => {
    const onChange = vi.fn()
    render(
      <DateRangePicker
        variant="single-input"
        minDate={new Date(2025, 2, 1)}
        maxDate={new Date(2025, 2, 31)}
        onChange={onChange}
      />
    )
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: draft } })
    fireEvent.blur(input)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter a valid date range.')
    expect(input).toHaveValue(draft)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('accepts an end-only range when enabled', () => {
    const onChange = vi.fn()
    render(<DateRangePicker variant="single-input" allowOpenEnded onChange={onChange} />)
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '– 2025-03-07' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: null, end: new Date(2025, 2, 7) })
  })

  it('publishes a calendar range only after the second date and restores focus', async () => {
    const onChange = vi.fn()
    render(
      <>
        <label htmlFor="stay">Stay</label>
        <DateRangePicker
          id="stay"
          variant="single-input"
          calendarMonths={1}
          defaultValue={{ start: new Date(2025, 2, 1), end: null }}
          onChange={onChange}
        />
      </>
    )
    const input = screen.getByRole('textbox', { name: 'Stay' })
    await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    const popup = screen.getByRole('dialog', { name: 'Stay Select date range' })
    await userEvent.click(within(popup).getByRole('button', { name: 'Friday, March 7, 2025' }))
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.click(within(popup).getByRole('button', { name: 'Sunday, March 9, 2025' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      start: new Date(2025, 2, 7),
      end: new Date(2025, 2, 9),
    })
    expect(input).toHaveValue('2025-03-07 – 2025-03-09')
    expect(input).toHaveFocus()
    expect(popup).not.toBeInTheDocument()
  })
})

describe('DateRangePicker', () => {
  it('renders both labels with defaults', () => {
    render(<DateRangePicker />)
    expect(screen.getByText('Start')).toBeInTheDocument()
    expect(screen.getByText('End')).toBeInTheDocument()
  })

  it('renders custom labels', () => {
    render(<DateRangePicker startLabel="From" endLabel="To" />)
    expect(screen.getByText('From')).toBeInTheDocument()
    expect(screen.getByText('To')).toBeInTheDocument()
  })

  it('renders inputs with format-based placeholders', () => {
    render(<DateRangePicker format="yyyy-MM-dd" />)
    const inputs = screen.getAllByPlaceholderText('yyyy-mm-dd')
    expect(inputs).toHaveLength(2)
  })

  it('displays formatted date values', () => {
    const start = new Date(2024, 0, 15) // Jan 15, 2024
    const end = new Date(2024, 0, 20) // Jan 20, 2024
    render(<DateRangePicker startDate={start} endDate={end} />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs[0]).toHaveValue('2024-01-15')
    expect(inputs[1]).toHaveValue('2024-01-20')
  })

  it('opens calendar when start input is focused', async () => {
    render(<DateRangePicker />)
    const inputs = screen.getAllByRole('textbox')
    await userEvent.click(inputs[0])
    // Calendar should show day headers
    expect(screen.getByText('Sun')).toBeInTheDocument()
    expect(screen.getByText('Mon')).toBeInTheDocument()
    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('opens calendar when end input is focused', async () => {
    render(<DateRangePicker />)
    const inputs = screen.getAllByRole('textbox')
    await userEvent.click(inputs[1])
    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('selects start date via calendar and auto-switches to end field', async () => {
    const onStartChange = vi.fn()
    render(<DateRangePicker onStartChange={onStartChange} startDate={null} endDate={null} />)
    const inputs = screen.getAllByRole('textbox')
    await userEvent.click(inputs[0])

    // Click a day number in the calendar
    const dayButton = screen.getByRole('button', { name: '15' })
    await userEvent.click(dayButton)
    expect(onStartChange).toHaveBeenCalledTimes(1)
    const calledDate = onStartChange.mock.calls[0][0] as Date
    expect(calledDate.getDate()).toBe(15)
  })

  it('clear button resets both dates', async () => {
    const onStartChange = vi.fn()
    const onEndChange = vi.fn()
    const onClear = vi.fn()
    const start = new Date(2024, 0, 15)
    const end = new Date(2024, 0, 20)

    render(
      <DateRangePicker
        startDate={start}
        endDate={end}
        onStartChange={onStartChange}
        onEndChange={onEndChange}
        onClear={onClear}
      />
    )

    const clearButton = screen.getByLabelText('Clear dates')
    await userEvent.click(clearButton)
    expect(onStartChange).toHaveBeenCalledWith(null)
    expect(onEndChange).toHaveBeenCalledWith(null)
    expect(onClear).toHaveBeenCalled()
  })

  it('does not show clear button when no dates are set', () => {
    render(<DateRangePicker startDate={null} endDate={null} />)
    expect(screen.queryByLabelText('Clear dates')).not.toBeInTheDocument()
  })

  it('does not show clear button when disabled', () => {
    const start = new Date(2024, 0, 15)
    render(<DateRangePicker startDate={start} disabled />)
    expect(screen.queryByLabelText('Clear dates')).not.toBeInTheDocument()
  })

  it('disables both inputs when disabled', () => {
    render(<DateRangePicker disabled />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs[0]).toBeDisabled()
    expect(inputs[1]).toBeDisabled()
  })

  it('applies error border class when error is true', () => {
    render(<DateRangePicker error />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs[0].className).toContain('border-destructive')
    expect(inputs[1].className).toContain('border-destructive')
  })

  it('navigates months with prev/next buttons', async () => {
    render(<DateRangePicker startDate={new Date(2024, 0, 15)} />)
    const inputs = screen.getAllByRole('textbox')
    await userEvent.click(inputs[0])

    expect(screen.getByText('January 2024')).toBeInTheDocument()

    // Find chevron buttons by querying all buttons and filtering
    const allButtons = screen.getAllByRole('button')
    const nextBtn = allButtons.find((b) => b.querySelector('.lucide-chevron-right') !== null)!
    const prevBtn = allButtons.find((b) => b.querySelector('.lucide-chevron-left') !== null)!

    await userEvent.click(nextBtn)
    expect(screen.getByText('February 2024')).toBeInTheDocument()

    await userEvent.click(prevBtn)
    expect(screen.getByText('January 2024')).toBeInTheDocument()
  })
})

describe('DateRangePicker variant="input" (default)', () => {
  it('renders two text inputs when variant is not specified', () => {
    render(<DateRangePicker />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs).toHaveLength(2)
    expect(screen.queryByTestId('calendar-trigger')).not.toBeInTheDocument()
  })

  it('renders two text inputs when variant="input"', () => {
    render(<DateRangePicker variant="input" />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs).toHaveLength(2)
    expect(screen.queryByTestId('calendar-trigger')).not.toBeInTheDocument()
  })
})

describe('DateRangePicker variant="calendar"', () => {
  it('renders calendar trigger button instead of inputs', () => {
    render(<DateRangePicker variant="calendar" />)
    expect(screen.queryAllByRole('textbox')).toHaveLength(0)
    expect(screen.getByTestId('calendar-trigger')).toBeInTheDocument()
    expect(screen.getByText('Select date range')).toBeInTheDocument()
  })

  it('shows formatted date range on trigger when dates are set', () => {
    const start = new Date(2024, 0, 15)
    const end = new Date(2024, 0, 20)
    render(<DateRangePicker variant="calendar" startDate={start} endDate={end} />)
    expect(screen.getByText('2024-01-15 ~ 2024-01-20')).toBeInTheDocument()
  })

  it('shows popover with dual calendars on click', async () => {
    render(<DateRangePicker variant="calendar" />)
    const trigger = screen.getByTestId('calendar-trigger')
    await userEvent.click(trigger)

    // Should show popover
    expect(screen.getByTestId('calendar-popover')).toBeInTheDocument()

    // Should show two month grids (current and next month)
    const today = new Date()
    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()
    const nextMonthDate = new Date(currentYear, currentMonth + 1, 1)

    const MONTHS = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ]

    expect(screen.getByText(`${MONTHS[currentMonth]} ${currentYear}`)).toBeInTheDocument()
    expect(
      screen.getByText(`${MONTHS[nextMonthDate.getMonth()]} ${nextMonthDate.getFullYear()}`)
    ).toBeInTheDocument()
  })

  it('selects start and end dates then closes popover', async () => {
    const onStartChange = vi.fn()
    const onEndChange = vi.fn()

    render(
      <DateRangePicker
        variant="calendar"
        startDate={null}
        endDate={null}
        onStartChange={onStartChange}
        onEndChange={onEndChange}
      />
    )

    // Open popover
    await userEvent.click(screen.getByTestId('calendar-trigger'))
    expect(screen.getByTestId('calendar-popover')).toBeInTheDocument()

    // Click start date (day 10)
    const day10Buttons = screen.getAllByRole('button', { name: '10' })
    await userEvent.click(day10Buttons[0])
    expect(onStartChange).toHaveBeenCalledTimes(1)
    const startCalledDate = onStartChange.mock.calls[0][0] as Date
    expect(startCalledDate.getDate()).toBe(10)

    // Popover should still be open (waiting for end date)
    expect(screen.getByTestId('calendar-popover')).toBeInTheDocument()

    // Click end date (day 20)
    const day20Buttons = screen.getAllByRole('button', { name: '20' })
    await userEvent.click(day20Buttons[0])
    expect(onEndChange).toHaveBeenCalledTimes(1)
    const endCalledDate = onEndChange.mock.calls[0][0] as Date
    expect(endCalledDate.getDate()).toBe(20)

    // Popover should close after both dates selected
    expect(screen.queryByTestId('calendar-popover')).not.toBeInTheDocument()
  })

  it('shows range highlight between start and end dates', async () => {
    const start = new Date(2024, 0, 10)
    const end = new Date(2024, 0, 20)
    render(<DateRangePicker variant="calendar" startDate={start} endDate={end} />)

    // Open popover
    await userEvent.click(screen.getByTestId('calendar-trigger'))

    // After opening, find day 15 which should be in range
    const day15Buttons = screen.getAllByRole('button', { name: '15' })
    const inRangeDay = day15Buttons[0]
    expect(inRangeDay.className).toContain('bg-primary/10')

    // Day 10 (start) and day 20 (end) should have full primary bg
    const day10Buttons = screen.getAllByRole('button', { name: '10' })
    expect(day10Buttons[0].className).toContain('bg-primary')

    const day20Buttons = screen.getAllByRole('button', { name: '20' })
    expect(day20Buttons[0].className).toContain('bg-primary')
  })

  it('clear button resets both dates in calendar variant', async () => {
    const onStartChange = vi.fn()
    const onEndChange = vi.fn()
    const onClear = vi.fn()
    const start = new Date(2024, 0, 15)
    const end = new Date(2024, 0, 20)

    render(
      <DateRangePicker
        variant="calendar"
        startDate={start}
        endDate={end}
        onStartChange={onStartChange}
        onEndChange={onEndChange}
        onClear={onClear}
      />
    )

    // Open popover
    await userEvent.click(screen.getByTestId('calendar-trigger'))

    // Click clear button in popover footer
    const clearButton = screen.getByLabelText('Clear dates')
    await userEvent.click(clearButton)

    expect(onStartChange).toHaveBeenCalledWith(null)
    expect(onEndChange).toHaveBeenCalledWith(null)
    expect(onClear).toHaveBeenCalled()
  })

  it('disables trigger button when disabled', () => {
    render(<DateRangePicker variant="calendar" disabled />)
    expect(screen.getByTestId('calendar-trigger')).toBeDisabled()
  })

  it('navigates months in calendar variant', async () => {
    render(<DateRangePicker variant="calendar" startDate={new Date(2024, 0, 15)} />)

    await userEvent.click(screen.getByTestId('calendar-trigger'))

    // Should show January and February 2024
    expect(screen.getByText('January 2024')).toBeInTheDocument()
    expect(screen.getByText('February 2024')).toBeInTheDocument()

    // Click next month
    await userEvent.click(screen.getByLabelText('Next month'))
    expect(screen.getByText('February 2024')).toBeInTheDocument()
    expect(screen.getByText('March 2024')).toBeInTheDocument()

    // Click prev month
    await userEvent.click(screen.getByLabelText('Previous month'))
    expect(screen.getByText('January 2024')).toBeInTheDocument()
    expect(screen.getByText('February 2024')).toBeInTheDocument()
  })

  it('renders errorMessage text (input variant)', () => {
    render(<DateRangePicker error errorMessage="Invalid range" />)
    const message = screen.getByText('Invalid range')
    expect(message).toBeInTheDocument()
    expect(message.className).toContain('text-destructive')
  })

  it('renders errorMessage text (calendar variant)', () => {
    render(<DateRangePicker variant="calendar" error errorMessage="Invalid range" />)
    const message = screen.getByText('Invalid range')
    expect(message).toBeInTheDocument()
    expect(message.className).toContain('text-destructive')
  })
})

describe('DateRangePicker range value API', () => {
  it('displays a controlled range from value', () => {
    render(<DateRangePicker value={{ start: new Date(2024, 0, 15), end: new Date(2024, 0, 20) }} />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs[0]).toHaveValue('2024-01-15')
    expect(inputs[1]).toHaveValue('2024-01-20')
  })

  it('value takes precedence over startDate/endDate', () => {
    render(
      <DateRangePicker
        value={{ start: new Date(2024, 0, 15), end: null }}
        startDate={new Date(2023, 5, 1)}
        endDate={new Date(2023, 5, 2)}
      />
    )
    const inputs = screen.getAllByRole('textbox')
    expect(inputs[0]).toHaveValue('2024-01-15')
    expect(inputs[1]).toHaveValue('')
  })

  it('fires onChange alongside the legacy callbacks', async () => {
    const onChange = vi.fn()
    const onStartChange = vi.fn()
    render(
      <DateRangePicker
        value={{ start: null, end: null }}
        onChange={onChange}
        onStartChange={onStartChange}
      />
    )
    const inputs = screen.getAllByRole('textbox')
    await userEvent.click(inputs[0])
    await userEvent.click(screen.getByRole('button', { name: '15' }))

    expect(onStartChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledTimes(1)
    const range = onChange.mock.calls[0][0] as { start: Date | null; end: Date | null }
    expect(range.start?.getDate()).toBe(15)
    expect(range.end).toBeNull()
  })

  it('supports defaultValue for uncontrolled usage', async () => {
    render(
      <DateRangePicker
        defaultValue={{ start: new Date(2024, 0, 15), end: new Date(2024, 0, 20) }}
      />
    )
    const inputs = screen.getAllByRole('textbox')
    expect(inputs[0]).toHaveValue('2024-01-15')
    expect(inputs[1]).toHaveValue('2024-01-20')

    await userEvent.click(screen.getByLabelText('Clear dates'))
    expect(inputs[0]).toHaveValue('')
    expect(inputs[1]).toHaveValue('')
  })
})

describe('DateRangePicker controlled open', () => {
  it('defaultOpen shows the calendar dropdown initially (input variant)', () => {
    render(<DateRangePicker defaultOpen />)
    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('open keeps the dropdown visible (input variant)', () => {
    render(<DateRangePicker open />)
    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('open=false keeps the dropdown closed and reports open intent', async () => {
    const onOpenChange = vi.fn()
    render(<DateRangePicker open={false} onOpenChange={onOpenChange} />)
    const inputs = screen.getAllByRole('textbox')
    await userEvent.click(inputs[0])

    expect(screen.queryByText('Today')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it('calls onOpenChange when the dropdown opens and closes (input variant)', async () => {
    const onOpenChange = vi.fn()
    render(<DateRangePicker onOpenChange={onOpenChange} />)
    const inputs = screen.getAllByRole('textbox')
    await userEvent.click(inputs[0])
    expect(onOpenChange).toHaveBeenLastCalledWith(true)

    await userEvent.click(document.body)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('open shows the popover (calendar variant)', () => {
    render(<DateRangePicker variant="calendar" open />)
    expect(screen.getByTestId('calendar-popover')).toBeInTheDocument()
  })

  it('defaultOpen shows the popover initially (calendar variant)', () => {
    render(<DateRangePicker variant="calendar" defaultOpen />)
    expect(screen.getByTestId('calendar-popover')).toBeInTheDocument()
  })

  it('calls onOpenChange on trigger click (calendar variant)', async () => {
    const onOpenChange = vi.fn()
    render(<DateRangePicker variant="calendar" onOpenChange={onOpenChange} />)
    await userEvent.click(screen.getByTestId('calendar-trigger'))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)

    await userEvent.click(screen.getByTestId('calendar-trigger'))
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })
})

describe('DateRangePicker labelPlacement', () => {
  it('associates the visible label with its input by default', () => {
    render(<DateRangePicker startLabel="From" endLabel="To" />)
    // Regression: labels used to render with no htmlFor and inputs with no id,
    // leaving both date fields without an accessible name.
    expect(screen.getByLabelText('From')).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText('To')).toHaveAttribute('type', 'text')
  })

  it('keeps the label text as the accessible name when placed inside', () => {
    render(<DateRangePicker startLabel="From" endLabel="To" labelPlacement="inside" />)
    expect(screen.queryByText('From')).not.toBeInTheDocument()
    const start = screen.getByLabelText('From')
    expect(start).toHaveAttribute('placeholder', 'From')
    expect(start).toHaveAttribute('title', 'yyyy-mm-dd')
  })

  it('drops the visible label but keeps the format placeholder when set to none', () => {
    render(<DateRangePicker startLabel="From" endLabel="To" labelPlacement="none" />)
    expect(screen.queryByText('From')).not.toBeInTheDocument()
    expect(screen.getByLabelText('From')).toHaveAttribute('placeholder', 'yyyy-mm-dd')
  })

  it('centres the row when there is no stacked label', () => {
    const { container, rerender } = render(
      <DateRangePicker startLabel="From" endLabel="To" data-testid="drp" />
    )
    expect(container.firstElementChild).toHaveClass('items-end')
    rerender(
      <DateRangePicker startLabel="From" endLabel="To" labelPlacement="inside" data-testid="drp" />
    )
    expect(container.firstElementChild).toHaveClass('items-center')
  })

  it('falls back to the locale labels for the accessible name', () => {
    render(<DateRangePicker labelPlacement="none" />)
    expect(screen.getByLabelText('Start')).toBeInTheDocument()
    expect(screen.getByLabelText('End')).toBeInTheDocument()
  })
})

describe('DateRangePicker today', () => {
  const current = () => document.querySelectorAll('[aria-current]')

  it.each(['input', 'calendar'] as const)(
    '%s variant: marks today with aria-current="date" and an outline, not a fill',
    (variant) => {
      const today = new Date()
      render(<DateRangePicker variant={variant} defaultOpen />)

      expect(current()).toHaveLength(1)
      const cell = current()[0]
      expect(cell).toHaveAttribute('aria-current', 'date')
      expect(cell).toHaveTextContent(String(today.getDate()))
      expect(cell.tagName).toBe('BUTTON')
      const classes = cell.className.split(' ')
      expect(classes).toContain('border')
      expect(classes).toContain('border-primary')
      expect(classes).not.toContain('bg-muted')
    }
  )

  it.each(['input', 'calendar'] as const)(
    '%s variant: keeps aria-current on today when it is a selected end of the range',
    (variant) => {
      const today = new Date()
      render(<DateRangePicker variant={variant} defaultOpen value={{ start: today, end: null }} />)

      expect(current()).toHaveLength(1)
      const classes = current()[0].className.split(' ')
      expect(classes).toContain('bg-primary')
      expect(classes).not.toContain('border-primary')
    }
  )

  it.each(['input', 'calendar'] as const)(
    '%s variant: underlines the Today shortcut at rest',
    (variant) => {
      render(<DateRangePicker variant={variant} defaultOpen />)
      const classes = screen.getByRole('button', { name: 'Today' }).className.split(' ')
      expect(classes).toContain('underline')
      expect(classes).toContain('hover:decoration-2')
      expect(classes).not.toContain('hover:underline')
    }
  )
})

describe('DateRangePicker error semantics', () => {
  it('input variant: both inputs are invalid and described by the message', () => {
    render(<DateRangePicker error errorMessage="Required" />)
    for (const name of ['Start', 'End']) {
      const input = screen.getByRole('textbox', { name })
      expect(input).toHaveAttribute('aria-invalid', 'true')
      expect(input).toHaveAccessibleDescription('Required')
    }
  })

  it('calendar variant: the trigger is invalid and described by the message', () => {
    render(<DateRangePicker variant="calendar" error errorMessage="Required" />)
    const trigger = screen.getByTestId('calendar-trigger')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAccessibleDescription('Required')
  })

  it('has no aria-invalid or describedby without an error', () => {
    render(<DateRangePicker />)
    for (const input of screen.getAllByRole('textbox')) {
      expect(input).not.toHaveAttribute('aria-invalid')
      expect(input).not.toHaveAttribute('aria-describedby')
    }
  })
})

describe('DateRangePicker popup naming and trigger state', () => {
  it('gives the two calendar buttons distinct names and tracks which one is open', async () => {
    render(<DateRangePicker startLabel="Check-in" />)
    const [startBtn, endBtn] = screen.getAllByLabelText('Open calendar')
    expect(startBtn).toHaveAccessibleName('Open calendar Check-in')
    expect(endBtn).toHaveAccessibleName('Open calendar End')

    await userEvent.click(endBtn)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAccessibleName(/^End \S+ \d{4}$/)
    expect(endBtn).toHaveAttribute('aria-expanded', 'true')
    expect(endBtn).toHaveAttribute('aria-controls', dialog.id)
    expect(startBtn).toHaveAttribute('aria-expanded', 'false')
    expect(startBtn).not.toHaveAttribute('aria-controls')
  })

  it('makes the calendar variant popup a named dialog controlled by the trigger', async () => {
    render(<DateRangePicker variant="calendar" />)
    const trigger = screen.getByTestId('calendar-trigger')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(trigger)
    const popover = screen.getByTestId('calendar-popover')
    expect(popover).toHaveAttribute('role', 'dialog')
    expect(popover).toHaveAccessibleName('Select date range')
    expect(trigger).toHaveAttribute('aria-controls', popover.id)
  })
})

// api-extensions D26: the calendar variant names its trigger, not the root.
describe('DateRangePicker calendar variant trigger naming', () => {
  const range = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
  const rangeText = '2026-12-01 ~ 2026-12-09'
  const NAMING_ATTRS = ['id', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid']

  it('moves id to the trigger and names it "<label> <range>"', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <>
        <label htmlFor="period">統計期間</label>
        <DateRangePicker ref={ref} variant="calendar" id="period" value={range} />
      </>
    )
    const trigger = screen.getByTestId('calendar-trigger')
    expect(trigger).toHaveAttribute('id', 'period')
    expect(trigger).toHaveAccessibleName(`統計期間 ${rangeText}`)
    expect(ref.current).not.toHaveAttribute('id')
  })

  it('names the trigger from aria-label or aria-labelledby, not the root', () => {
    const ref = createRef<HTMLDivElement>()
    const { rerender } = render(
      <DateRangePicker ref={ref} variant="calendar" aria-label="統計期間" value={range} />
    )
    expect(screen.getByTestId('calendar-trigger')).toHaveAccessibleName(`統計期間 ${rangeText}`)
    expect(ref.current).not.toHaveAttribute('aria-label')

    rerender(
      <>
        <span id="lbl">期間</span>
        <DateRangePicker ref={ref} variant="calendar" aria-labelledby="lbl" value={range} />
      </>
    )
    expect(screen.getByTestId('calendar-trigger')).toHaveAccessibleName(`期間 ${rangeText}`)
    expect(ref.current).not.toHaveAttribute('aria-labelledby')
  })

  it('merges aria-describedby before the error id and lets aria-invalid win', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <>
        <p id="hint">說明</p>
        <DateRangePicker
          ref={ref}
          variant="calendar"
          aria-describedby="hint"
          aria-invalid={false}
          error
          errorMessage="必填"
        />
      </>
    )
    const trigger = screen.getByTestId('calendar-trigger')
    const tokens = trigger.getAttribute('aria-describedby')!.split(' ')
    expect(tokens).toHaveLength(2)
    expect(tokens[0]).toBe('hint')
    expect(document.getElementById(tokens[1])).toHaveTextContent('必填')
    expect(trigger).toHaveAttribute('aria-invalid', 'false')
    expect(ref.current).not.toHaveAttribute('aria-describedby')
    expect(ref.current).not.toHaveAttribute('aria-invalid')
  })

  it('keeps className, data-*, handlers and ref on the root', async () => {
    const ref = createRef<HTMLDivElement>()
    const onKeyDown = vi.fn()
    render(
      <DateRangePicker
        ref={ref}
        variant="calendar"
        id="period"
        className="custom"
        data-x="1"
        onKeyDown={onKeyDown}
      />
    )
    expect(ref.current).toHaveClass('custom')
    expect(ref.current).toHaveAttribute('data-x', '1')
    expect(ref.current).toContainElement(screen.getByTestId('calendar-trigger'))
    screen.getByTestId('calendar-trigger').focus()
    await userEvent.keyboard('a')
    expect(onKeyDown).toHaveBeenCalled()
  })

  it('without naming attributes the trigger is named by its text, as before', () => {
    render(<DateRangePicker variant="calendar" value={range} />)
    const trigger = screen.getByTestId('calendar-trigger')
    expect(trigger).toHaveAccessibleName(rangeText)
    expect(trigger).not.toHaveAttribute('id')
    expect(trigger).not.toHaveAttribute('aria-labelledby')
  })

  it('input variant keeps id and aria-label on the root', () => {
    const ref = createRef<HTMLDivElement>()
    render(<DateRangePicker ref={ref} id="period" aria-label="統計期間" />)
    expect(ref.current).toHaveAttribute('id', 'period')
    expect(ref.current).toHaveAttribute('aria-label', '統計期間')
  })

  it('FormField + FormControl: name starts with the label, invalid, described by the error', () => {
    render(
      <FormField label="統計期間" errorMessage="請選擇期間">
        <FormControl>
          <DateRangePicker variant="calendar" value={range} />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const trigger = screen.getByTestId('calendar-trigger')
    expect(trigger).toHaveAccessibleName(`統計期間 ${rangeText}`)
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAccessibleDescription('請選擇期間')
  })

  it('[property] idrefs resolve, the name is non-empty, the root has none of the five', () => {
    fc.assert(
      fc.property(
        fc.record(
          {
            id: fc.constantFrom('f-id', 'f-id2'),
            'aria-label': fc.constantFrom('期間', 'Period'),
            'aria-labelledby': fc.constantFrom('ext', 'ext ext2'),
            'aria-describedby': fc.constantFrom('desc', 'desc ext'),
            'aria-invalid': fc.constantFrom(true, false, 'grammar' as const),
          },
          { requiredKeys: [] }
        ),
        fc.boolean(),
        fc.boolean(),
        (attrs, withValue, withError) => {
          const ref = createRef<HTMLDivElement>()
          const { unmount } = render(
            <>
              <span id="ext">外部</span>
              <span id="ext2">標籤</span>
              <p id="desc">說明</p>
              <DateRangePicker
                ref={ref}
                variant="calendar"
                {...attrs}
                value={withValue ? range : undefined}
                errorMessage={withError ? '必填' : undefined}
              />
            </>
          )
          try {
            const trigger = screen.getByTestId('calendar-trigger')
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
