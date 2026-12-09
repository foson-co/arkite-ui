import type { Meta, StoryFn } from '@storybook/react-vite'
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from '../../components/popover'
import { Button } from '../../components/button'
import { Input } from '../../components/input'
import { Label } from '../../components/label'
import { openDialog } from '../play-open-dialog'

const meta: Meta = {
  title: 'Overlay/Popover',
  component: Popover,
}

export default meta

export const Default: StoryFn = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">Open Popover</Button>
    </PopoverTrigger>
    {/* PopoverContent is a dialog: name it after its heading */}
    <PopoverContent className="w-80" aria-labelledby="popover-default-title">
      <div className="grid gap-4">
        <div className="space-y-2">
          <h4 id="popover-default-title" className="leading-none font-medium">
            Dimensions
          </h4>
          <p className="text-muted-foreground text-sm">Set the dimensions for the layer.</p>
        </div>
        <div className="grid gap-2">
          <div className="grid grid-cols-3 items-center gap-4">
            <Label>Width</Label>
            <Input defaultValue="100%" className="col-span-2 h-8" />
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label>Height</Label>
            <Input defaultValue="25px" className="col-span-2 h-8" />
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>
)

export const WithArrow: StoryFn = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">With Arrow</Button>
    </PopoverTrigger>
    {/* No visible heading, so the name comes from aria-label */}
    <PopoverContent showArrow aria-label="Arrow example">
      <p className="text-sm">This popover has an arrow pointing to the trigger.</p>
    </PopoverContent>
  </Popover>
)

export const WithClose: StoryFn = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button>Notification Settings</Button>
    </PopoverTrigger>
    <PopoverContent className="w-72" aria-labelledby="popover-with-close-title">
      <div className="space-y-3">
        <h4 id="popover-with-close-title" className="text-sm font-medium">
          Notifications
        </h4>
        <p className="text-muted-foreground text-xs">Choose what you want to be notified about.</p>
        <div className="flex justify-end">
          <PopoverClose asChild>
            <Button size="sm" variant="primary">
              Done
            </Button>
          </PopoverClose>
        </div>
      </div>
    </PopoverContent>
  </Popover>
)

// Opens the popover so the accessible name is asserted and axe checks the open
// dialog, not just the closed trigger.
export const Open: StoryFn = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">Open Filters</Button>
    </PopoverTrigger>
    <PopoverContent aria-labelledby="popover-open-title">
      <div className="space-y-2">
        <h4 id="popover-open-title" className="text-sm font-medium">
          Filters
        </h4>
        <p className="text-muted-foreground text-sm">Narrow the list by status and owner.</p>
      </div>
    </PopoverContent>
  </Popover>
)
Open.play = ({ canvasElement }) =>
  openDialog({ canvasElement, trigger: 'Open Filters', name: 'Filters' })
