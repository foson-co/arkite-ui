import { useState } from 'react'
import type { Meta, StoryFn, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, within } from 'storybook/test'
import { Combobox } from '../../components/combobox'
import { FormControl, FormField } from '../../components/form'

const frameworks = [
  { value: 'react', label: 'React', description: 'A JavaScript library for building UIs' },
  { value: 'vue', label: 'Vue', description: 'The progressive JavaScript framework' },
  {
    value: 'angular',
    label: 'Angular',
    description: 'Platform for building mobile & desktop apps',
  },
  { value: 'svelte', label: 'Svelte', description: 'Cybernetically enhanced web apps' },
  { value: 'next', label: 'Next.js', description: 'The React framework for the web' },
  { value: 'nuxt', label: 'Nuxt', description: 'The intuitive Vue framework' },
  { value: 'remix', label: 'Remix', description: 'Full stack web framework', disabled: true },
]

const meta: Meta = {
  title: 'Overlay/Combobox',
  component: Combobox,
}

export default meta

const SingleDemo = () => {
  const [value, setValue] = useState<string>('')
  return (
    <div className="w-72">
      <Combobox
        options={frameworks}
        value={value}
        onChange={(v) => setValue(v as string)}
        placeholder="Select framework..."
      />
    </div>
  )
}

export const Single: StoryFn = () => <SingleDemo />

const MultipleDemo = () => {
  const [value, setValue] = useState<string[]>([])
  return (
    <div className="w-80">
      <Combobox
        options={frameworks}
        value={value}
        onChange={(v) => setValue(v as string[])}
        placeholder="Select frameworks..."
        multiple
      />
    </div>
  )
}

export const Multiple: StoryFn = () => <MultipleDemo />

const WithErrorDemo = () => {
  const [value, setValue] = useState<string>('')
  return (
    <div className="w-72">
      <Combobox
        options={frameworks}
        value={value}
        onChange={(v) => setValue(v as string)}
        placeholder="Select framework..."
        error
      />
    </div>
  )
}

export const WithError: StoryFn = () => <WithErrorDemo />

const LoadingDemo = () => {
  const [value, setValue] = useState<string>('')
  return (
    <div className="w-72">
      <Combobox
        options={[]}
        value={value}
        onChange={(v) => setValue(v as string)}
        placeholder="Fetching options..."
        loading
      />
    </div>
  )
}

export const Loading: StoryFn = () => <LoadingDemo />

const NoResultsDemo = () => {
  const [value, setValue] = useState<string>('')
  return (
    <div className="w-72">
      <Combobox
        options={[]}
        value={value}
        onChange={(v) => setValue(v as string)}
        placeholder="Search..."
        emptyMessage="No matching frameworks found."
      />
    </div>
  )
}

export const NoResults: StoryFn = () => <NoResultsDemo />

const DisabledDemo = () => (
  <div className="w-72">
    <Combobox
      options={frameworks}
      value="react"
      onChange={() => {}}
      placeholder="Select framework..."
      disabled
    />
  </div>
)

export const Disabled: StoryFn = () => <DisabledDemo />

// Named after its field: the trigger reads "<label> <value>" (here "Framework
// React"), the popup reads the label alone. FormControl passes the id, so the
// FormField label and the error message reach the trigger.
const WithLabelDemo = () => {
  const [value, setValue] = useState<string>('react')
  return (
    <div className="w-72">
      <FormField label="Framework" required>
        <FormControl>
          <Combobox
            options={frameworks}
            value={value}
            onChange={(v) => setValue(v as string)}
            placeholder="Select framework..."
            fullWidth
          />
        </FormControl>
      </FormField>
    </div>
  )
}

export const WithLabel: StoryFn = () => <WithLabelDemo />

export const Open: StoryObj = {
  render: () => <WithLabelDemo />,
  // Opens the popup so the axe run that follows sees the dialog, its search
  // input and the listbox.
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('combobox', { name: 'Framework React' }))
    // The popup portals to document.body, outside the story canvas
    const dialog = await screen.findByRole('dialog', { name: 'Framework' })
    // Let the open animation finish, so axe does not measure a half-faded panel
    await Promise.all(dialog.getAnimations({ subtree: true }).map((a) => a.finished))
    await expect(within(dialog).getByRole('textbox', { name: 'Search...' })).toHaveFocus()
  },
}
