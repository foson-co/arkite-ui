import type { Meta, StoryObj } from '@storybook/react-vite'
import { Toggle } from '../../components/toggle'

const meta = {
  title: 'Primitives/Toggle',
  component: Toggle,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Enable notifications',
    size: 'md',
  },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithDescription: Story = {
  args: {
    label: 'Dark mode',
    description: 'Use dark theme across the application',
  },
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const WithError: Story = {
  args: {
    label: 'Accept the terms',
    error: true,
    errorMessage: 'You must accept the terms to continue',
  },
  parameters: {
    a11y: {
      config: {
        // False positive: axe's label-title-only reads only the first <label for> of the input,
        // which is the empty track. The accessible name joins both labels and is "Accept the
        // terms". Evidence: changes/2026-12-07-a11y-semantics/04-verify/round-02-fix.md
        rules: [{ id: 'label-title-only', enabled: false }],
      },
    },
  },
}

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Toggle size="sm" label="Small" />
      <Toggle size="md" label="Medium" />
      <Toggle size="lg" label="Large" />
    </div>
  ),
}
