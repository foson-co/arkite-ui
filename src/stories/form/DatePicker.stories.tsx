import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { DatePicker } from '../../components/date-picker'
import { FormControl, FormField } from '../../components/form'
import { openDialog } from '../play-open-dialog'

const meta = {
  title: 'Form/DatePicker',
  component: DatePicker,
  argTypes: {
    clearable: { control: 'boolean' },
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    placeholder: 'Select date',
  },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

const DefaultDemo = () => {
  const [date, setDate] = useState<Date | null>(null)
  return <DatePicker value={date} onChange={setDate} aria-label="Select date" />
}

export const Default: Story = {
  render: () => <DefaultDemo />,
}

const WithMinMaxDemo = () => {
  const [date, setDate] = useState<Date | null>(null)
  const min = new Date()
  const max = new Date()
  max.setMonth(max.getMonth() + 3)
  return (
    <DatePicker
      value={date}
      onChange={setDate}
      minDate={min}
      maxDate={max}
      placeholder="Select within 3 months..."
    />
  )
}

export const WithMinMax: Story = {
  render: () => <WithMinMaxDemo />,
}

const WithErrorDemo = () => {
  const [date, setDate] = useState<Date | null>(null)
  return <DatePicker value={date} onChange={setDate} error aria-label="Select date" />
}

export const WithError: Story = {
  render: () => <WithErrorDemo />,
}

// The popup is named after the field: its label text, then the month shown
const InFormFieldDemo = () => {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 9))
  return (
    <FormField label="Due date" required>
      <FormControl>
        <DatePicker value={date} onChange={setDate} />
      </FormControl>
    </FormField>
  )
}

export const InFormField: Story = {
  render: () => <InFormFieldDemo />,
  play: ({ canvasElement }) =>
    openDialog({ canvasElement, trigger: 'Open calendar', name: 'Due date December 2026' }),
}
