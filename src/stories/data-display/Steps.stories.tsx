import { useState } from 'react'
import type { Meta, StoryFn } from '@storybook/react-vite'
import { Steps, type StepItem } from '../../components/steps'
import { Button } from '../../components/button'

const meta: Meta = {
  title: 'Data Display/Steps',
  component: Steps,
}

export default meta

const steps: StepItem[] = [
  { label: 'Account', description: 'Create your account' },
  { label: 'Profile', description: 'Complete your profile' },
  { label: 'Settings', description: 'Configure preferences' },
  { label: 'Done', description: 'Ready to go' },
]

const InteractiveDemo = () => {
  const [current, setCurrent] = useState(1)
  return (
    <div className="space-y-6">
      <Steps steps={steps} currentStep={current} />
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrent(Math.max(0, current - 1))}
          disabled={current === 0}
        >
          Back
        </Button>
        <Button
          size="sm"
          onClick={() => setCurrent(Math.min(steps.length, current + 1))}
          disabled={current >= steps.length}
        >
          Next
        </Button>
      </div>
    </div>
  )
}

export const Horizontal: StoryFn = () => <InteractiveDemo />

const VerticalDemo = () => {
  const [current, setCurrent] = useState(2)
  return (
    <div className="space-y-6">
      <Steps steps={steps} currentStep={current} orientation="vertical" />
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setCurrent(Math.max(0, current - 1))}>
          Back
        </Button>
        <Button size="sm" onClick={() => setCurrent(Math.min(steps.length, current + 1))}>
          Next
        </Button>
      </div>
    </div>
  )
}

export const Vertical: StoryFn = () => <VerticalDemo />

export const AllComplete: StoryFn = () => <Steps steps={steps} currentStep={steps.length} />

export const Small: StoryFn = () => <Steps steps={steps} currentStep={1} size="sm" />

const listingSteps: StepItem[] = [
  { label: 'Basics', description: 'Name and category' },
  {
    label: 'Images',
    description: 'At least one photo',
    status: 'warning',
    hint: 'Two images are smaller than 800 × 800',
  },
  { label: 'Price', description: 'Price and stock', status: 'complete' },
  { label: 'Review', description: 'Submit for review' },
]

/** Each step may set its own `status`; `warning` and `destructive` have their own icons. */
export const PerStepStatus: StoryFn = () => (
  <div className="space-y-8">
    <Steps steps={listingSteps} currentStep={1} />
    <Steps
      steps={[
        { label: 'Upload', status: 'complete' },
        { label: 'Validate', status: 'destructive', hint: '3 rows failed validation' },
        { label: 'Import' },
      ]}
      currentStep={2}
      orientation="vertical"
    />
  </div>
)

const ClickableDemo = () => {
  const [current, setCurrent] = useState(1)
  return (
    <Steps
      currentStep={current}
      steps={listingSteps.map((step, index) => ({ ...step, onClick: () => setCurrent(index) }))}
    />
  )
}

/** Steps with `onClick` render their label as a button; with `href`, as a link. */
export const ClickableSteps: StoryFn = () => (
  <div className="space-y-8">
    <ClickableDemo />
    <Steps
      currentStep={2}
      steps={[
        { label: 'Basics', href: '#basics' },
        { label: 'Images', href: '#images', status: 'warning', hint: 'Images too small' },
        { label: 'Price', href: '#price' },
        { label: 'Review' },
      ]}
    />
  </div>
)
