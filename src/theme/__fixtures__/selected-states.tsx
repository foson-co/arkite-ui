import type { ReactElement } from 'react'
import { Calendar } from '../../components/calendar'
import { Checkbox, CheckboxCard } from '../../components/checkbox'
import { DataTable } from '../../components/data-table'
import { Pagination } from '../../components/pagination'
import { Radio } from '../../components/radio'
import { SegmentedControl } from '../../components/segmented-control'
import { Steps } from '../../components/steps'
import { Switch } from '../../components/switch'
import { Tabs, TabsList, TabsTrigger } from '../../components/tabs'
import { ViewToggle } from '../../components/view-toggle'

// Test helper (`style-browser` only): the selected states that the
// interaction-signals change must leave exactly as they were (Proposal D14,
// AC-35) — each already says "selected" with a shape, a fill or a check mark.
// One small scene per component; the frozen record of how they looked before
// the change is `interaction-baseline.json`, written from these same scenes.
//
// Keep the scenes free of anything that depends on the day they run: the
// calendar shows a fixed month that is never the current one, so no cell is
// "today".

const noop = () => {}

const ROWS = [
  { id: 1, name: 'Alpha', total: '120' },
  { id: 2, name: 'Beta', total: '80' },
  { id: 3, name: 'Gamma', total: '45' },
]

const tabs = (variant: 'default' | 'pills' | 'underline') => (
  <Tabs defaultValue="a" variant={variant}>
    <TabsList>
      <TabsTrigger value="a">Overview</TabsTrigger>
      <TabsTrigger value="b">Activity</TabsTrigger>
      <TabsTrigger value="c" disabled>
        Billing
      </TabsTrigger>
    </TabsList>
  </Tabs>
)

export const SELECTED_STATE_SCENES: Record<string, ReactElement> = {
  'tabs-default': tabs('default'),
  'tabs-pills': tabs('pills'),
  'tabs-underline': tabs('underline'),
  'segmented-control': (
    <SegmentedControl
      defaultValue="week"
      options={[
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
      ]}
    />
  ),
  'view-toggle': <ViewToggle defaultValue="card" />,
  checkbox: (
    <>
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Unchecked" />
    </>
  ),
  radio: (
    <>
      <Radio name="plan" label="Checked" defaultChecked />
      <Radio name="plan" label="Unchecked" />
    </>
  ),
  switch: (
    <>
      <Switch label="On" defaultChecked />
      <Switch label="Off" />
    </>
  ),
  'checkbox-card': (
    <>
      <CheckboxCard label="Checked" description="Selected plan" defaultChecked />
      <CheckboxCard label="Unchecked" description="Other plan" />
    </>
  ),
  pagination: <Pagination currentPage={2} totalPages={5} onPageChange={noop} variant="full" />,
  steps: (
    <Steps
      currentStep={1}
      steps={[{ label: 'Account' }, { label: 'Billing' }, { label: 'Confirm' }]}
    />
  ),
  calendar: <Calendar value={new Date(2026, 0, 15)} month={new Date(2026, 0, 1)} />,
  'data-table': (
    <DataTable
      data={ROWS}
      columns={[
        { key: 'name', header: 'Name' },
        { key: 'total', header: 'Total' },
      ]}
      getRowKey={(row) => row.id}
      selectable
      defaultSelectedRows={new Set([2])}
    />
  ),
}

/**
 * The properties AC-35 names, for every element of a rendered scene in
 * document order: `color`, `background-color`, the four `border-*-color`s and
 * `box-shadow`. Keys are `"<index> <tag>"`, so a diff points at the element.
 */
export function recordComputed(scene: Element): Record<string, string> {
  const record: Record<string, string> = {}
  const elements = [scene, ...Array.from(scene.querySelectorAll('*'))]
  elements.forEach((element, index) => {
    const style = getComputedStyle(element)
    const borders = [
      style.borderTopColor,
      style.borderRightColor,
      style.borderBottomColor,
      style.borderLeftColor,
    ]
    const border = borders.every((color) => color === borders[0]) ? borders[0] : borders.join(' / ')
    record[`${String(index).padStart(3, '0')} ${element.tagName.toLowerCase()}`] =
      `color ${style.color}; background ${style.backgroundColor}; border ${border}; shadow ${style.boxShadow}`
  })
  return record
}
