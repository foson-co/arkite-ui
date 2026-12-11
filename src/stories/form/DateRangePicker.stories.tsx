import { useState } from 'react'
import type { Meta, StoryFn } from '@storybook/react-vite'
import { DateRangePicker, type DateRangeValue } from '../../components/date-picker/DateRangePicker'
import { FilterBar, FilterBarFilters } from '../../components/filter-bar/FilterBar'
import { FilterSelect } from '../../components/filter-bar/FilterSelect'
import { expect, within } from 'storybook/test'
import { openDialog } from '../play-open-dialog'

// Month the input variant's calendar shows when no date is set
const currentMonth = () =>
  new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

const meta: Meta<typeof DateRangePicker> = {
  title: 'Form/DateRangePicker',
  component: DateRangePicker,
  parameters: { layout: 'padded' },
}

export default meta

// ── Default (interactive) ──

function DefaultDemo() {
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)

  return (
    <DateRangePicker
      startDate={startDate}
      endDate={endDate}
      onStartChange={setStartDate}
      onEndChange={setEndDate}
      onClear={() => {
        setStartDate(null)
        setEndDate(null)
      }}
      aria-label="Select date range"
    />
  )
}

export const Default: StoryFn = () => <DefaultDemo />
Default.play = ({ canvasElement }) =>
  openDialog({
    canvasElement,
    trigger: 'Open calendar Start',
    name: `Start ${currentMonth()}`,
  })

// ── With Preset Dates ──

function WithPresetDatesDemo() {
  const today = new Date()
  const nextWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7)
  const [startDate, setStartDate] = useState<Date | null>(today)
  const [endDate, setEndDate] = useState<Date | null>(nextWeek)

  return (
    <DateRangePicker
      startDate={startDate}
      endDate={endDate}
      onStartChange={setStartDate}
      onEndChange={setEndDate}
      onClear={() => {
        setStartDate(null)
        setEndDate(null)
      }}
      startLabel="Check-in"
      endLabel="Check-out"
      aria-label="Select date range"
    />
  )
}

export const WithPresetDates: StoryFn = () => <WithPresetDatesDemo />

// ── Disabled ──

export const Disabled: StoryFn = () => {
  const today = new Date()
  const nextWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7)

  return (
    <DateRangePicker startDate={today} endDate={nextWeek} disabled aria-label="Select date range" />
  )
}

// ── With Error ──

export const WithError: StoryFn = () => {
  return (
    <DateRangePicker
      startDate={null}
      endDate={null}
      error
      errorMessage="Pick a start and an end date"
      aria-label="Select date range"
    />
  )
}

// ── With Error (calendar variant) ──

export const CalendarRangeWithError: StoryFn = () => (
  <DateRangePicker
    variant="calendar"
    startDate={null}
    endDate={null}
    error
    errorMessage="Pick a start and an end date"
  />
)

// ── Small Size ──

function SmallSizeDemo() {
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)

  return (
    <DateRangePicker
      size="sm"
      startDate={startDate}
      endDate={endDate}
      onStartChange={setStartDate}
      onEndChange={setEndDate}
      onClear={() => {
        setStartDate(null)
        setEndDate(null)
      }}
      aria-label="Select date range"
    />
  )
}

export const SmallSize: StoryFn = () => <SmallSizeDemo />

// ── Calendar Range (variant="calendar") ──

function CalendarRangeDemo() {
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)

  return (
    <DateRangePicker
      variant="calendar"
      startDate={startDate}
      endDate={endDate}
      onStartChange={setStartDate}
      onEndChange={setEndDate}
      onClear={() => {
        setStartDate(null)
        setEndDate(null)
      }}
      aria-label="Stay"
    />
  )
}

// The calendar variant names its trigger "<label> <range text>"
// (api-extensions D26); the popup keeps its own name (a11y-remaining AC-37).
export const CalendarRange: StoryFn = () => <CalendarRangeDemo />
CalendarRange.play = async ({ canvasElement }) => {
  const trigger = within(canvasElement).getByRole('button', { name: /^Stay\b/ })
  await expect(trigger).toHaveAccessibleName('Stay Select date range')
  await openDialog({
    canvasElement,
    trigger: 'Stay Select date range',
    name: 'Stay Select date range',
  })
}

// ── Calendar Range with Preset Dates ──

function CalendarRangePresetDemo() {
  const today = new Date()
  const nextWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7)
  const [startDate, setStartDate] = useState<Date | null>(today)
  const [endDate, setEndDate] = useState<Date | null>(nextWeek)

  return (
    <DateRangePicker
      variant="calendar"
      startDate={startDate}
      endDate={endDate}
      onStartChange={setStartDate}
      onEndChange={setEndDate}
      onClear={() => {
        setStartDate(null)
        setEndDate(null)
      }}
      aria-label="Stay"
    />
  )
}

export const CalendarRangeWithDates: StoryFn = () => <CalendarRangePresetDemo />

function SingleInputDemo() {
  const [value, setValue] = useState<DateRangeValue>({ start: null, end: null })
  return (
    <div className="flex flex-col items-start gap-2">
      <label htmlFor="report-period" className="text-sm font-medium">
        Reporting period
      </label>
      <DateRangePicker
        id="report-period"
        variant="single-input"
        openOnInputClick
        value={value}
        onChange={setValue}
      />
    </div>
  )
}

export const SingleInput: StoryFn = () => <SingleInputDemo />

// ── In a filter bar: labels inside, so the row stays one line ──

/**
 * Stacked labels (`labelPlacement="top"`, the default) add a line above the
 * inputs, which pushes them out of alignment with the single-line controls
 * beside them in a toolbar. `"inside"` moves the label into the field as its
 * placeholder — one line, still an accessible name, format hint on hover.
 *
 * The first example is the anti-pattern on purpose, so it logs the dev-only
 * composition warning to the console. That is the story working, not breaking.
 */
function InFilterBarDemo() {
  const [range, setRange] = useState<DateRangeValue>({ start: null, end: null })

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="mb-2 text-sm font-medium">
          labelPlacement=&quot;top&quot; — inputs sit 10px lower than the select
        </p>
        <FilterBar>
          <FilterBarFilters>
            <FilterSelect
              label="Status"
              options={[
                { value: 'paid', label: 'Paid' },
                { value: 'pending', label: 'Pending' },
              ]}
            />
            <DateRangePicker size="sm" startLabel="From" endLabel="To" onChange={() => {}} />
          </FilterBarFilters>
        </FilterBar>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">
          labelPlacement=&quot;inside&quot; — one aligned row
        </p>
        <FilterBar>
          <FilterBarFilters>
            <FilterSelect
              label="Status"
              options={[
                { value: 'paid', label: 'Paid' },
                { value: 'pending', label: 'Pending' },
              ]}
            />
            <DateRangePicker
              size="sm"
              startLabel="From"
              endLabel="To"
              labelPlacement="inside"
              value={range}
              onChange={(v) => setRange(v)}
            />
          </FilterBarFilters>
        </FilterBar>
      </div>
    </div>
  )
}

export const InFilterBar: StoryFn = () => <InFilterBarDemo />
