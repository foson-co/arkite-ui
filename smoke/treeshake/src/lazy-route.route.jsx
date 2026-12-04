// Tree-shaking gate fixture — the lazily loaded route of scenario `lazy-route`.
//
// Every import below is rendered. An import that is only named would be
// tree-shaken away and the scenario would pass without measuring anything;
// AC-04 asserts the three Radix peers really do land in a non-entry chunk.
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  DropdownMenu,
  Tooltip,
  Modal,
  Tabs,
} from '@arkite-ui/core'

export default function Route() {
  return (
    <>
      <Popover>
        <PopoverTrigger>Notifications</PopoverTrigger>
        <PopoverContent>No new notifications</PopoverContent>
      </Popover>
      <DropdownMenu />
      <Tooltip />
      <Modal open={false} onClose={() => {}} title="Settings">
        Settings
      </Modal>
      <Tabs defaultValue="general" />
    </>
  )
}
