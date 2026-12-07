// Verify round 01 (independent): a11y-semantics AC-35 (I-8). Every table T
// component and FormMessage, in error and non-error states, must render the
// same tag + className tree as 0.24.0 (1b6b106); only aria-* and id may be new.
//
// Two modes (same file, run in both trees):
//   AC35_CAPTURE=<path>  write the serialized trees as JSON (run at 1b6b106)
//   default              compare against r01-baseline.json next to this file
// The serialization keeps tag, the full `class` string and non-blank text, and
// drops every other attribute, so new aria-*/id cannot show up as a diff.
import { cleanup, render } from '@testing-library/react'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactElement } from 'react'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { Checkbox } from '../components/checkbox/Checkbox'
import { CheckboxCard } from '../components/checkbox/CheckboxCard'
import { ColorPicker } from '../components/color-picker/ColorPicker'
import { Combobox } from '../components/combobox/Combobox'
import { DatePicker } from '../components/date-picker/DatePicker'
import { DateRangePicker } from '../components/date-picker/DateRangePicker'
import { ImageUpload } from '../components/file-upload/ImageUpload'
import { FormControl, FormField, FormLabel, FormMessage } from '../components/form/Form'
import { Input } from '../components/input/Input'
import { PasswordInput } from '../components/input/PasswordInput'
import { NumberInput } from '../components/number-input/NumberInput'
import { PinInput } from '../components/pin-input/PinInput'
import { Radio, RadioGroup } from '../components/radio/Radio'
import { Select } from '../components/select/Select'
import { SheetSelect } from '../components/sheet-select/SheetSelect'
import { TagInput } from '../components/tag-input/TagInput'
import { Textarea } from '../components/textarea/Textarea'
import { Toggle } from '../components/toggle/Toggle'

afterEach(() => cleanup())

type Bag = Record<string, unknown>
const OPTS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]

const COMPONENTS: [string, (p: Bag) => ReactElement][] = [
  ['Input', (p) => <Input aria-label="Email" {...p} />],
  ['Input addon', (p) => <Input aria-label="Email" leftAddon="@" {...p} />],
  ['PasswordInput', (p) => <PasswordInput aria-label="Pw" {...p} />],
  ['Textarea', (p) => <Textarea aria-label="Notes" {...p} />],
  ['Select', (p) => <Select aria-label="Plan" options={OPTS} {...p} />],
  ['Checkbox', (p) => <Checkbox label="Agree" description="d" {...p} />],
  ['Checkbox bare', (p) => <Checkbox {...p} />],
  ['CheckboxCard', (p) => <CheckboxCard label="Alerts" {...p} />],
  ['Radio', (p) => <Radio label="Monthly" name="r" {...p} />],
  ['RadioGroup', (p) => <RadioGroup name="plan" options={OPTS} {...p} />],
  ['Toggle', (p) => <Toggle label="Notify" {...p} />],
  ['Toggle bare', (p) => <Toggle {...p} />],
  ['NumberInput', (p) => <NumberInput aria-label="Seats" {...p} />],
  ['PinInput', (p) => <PinInput length={4} {...p} />],
  ['TagInput', (p) => <TagInput aria-label="Tags" value={['x']} onChange={() => {}} {...p} />],
  ['Combobox', (p) => <Combobox options={OPTS} {...p} />],
  ['ColorPicker', (p) => <ColorPicker defaultValue="#336699" presets={['#cc0000']} {...p} />],
  ['DatePicker', (p) => <DatePicker aria-label="Due" {...p} />],
  ['DateRangePicker input', (p) => <DateRangePicker variant="input" {...p} />],
  ['DateRangePicker calendar', (p) => <DateRangePicker variant="calendar" {...p} />],
  ['SheetSelect', (p) => <SheetSelect aria-label="Plan" options={OPTS} {...p} />],
  ['ImageUpload single empty', (p) => <ImageUpload max={1} value={[]} {...p} />],
  [
    'ImageUpload single image',
    (p) => <ImageUpload max={1} value={['https://x.test/a.png']} {...p} />,
  ],
  ['ImageUpload multiple', (p) => <ImageUpload max={4} value={['https://x.test/a.png']} {...p} />],
  [
    'FormField+FormMessage',
    (p) => (
      <FormField errorMessage={(p.errorMessage as string) ?? undefined}>
        <FormLabel>Name</FormLabel>
        <FormControl>
          <input disabled={p.disabled as boolean} />
        </FormControl>
        <FormMessage />
      </FormField>
    ),
  ],
]

const STATES: [string, Bag][] = [
  ['none', {}],
  ['error', { error: true }],
  ['error+message', { error: true, errorMessage: 'Wrong value' }],
  ['message only', { errorMessage: 'Wrong value' }],
  ['disabled+error+message', { disabled: true, error: true, errorMessage: 'Wrong value' }],
]

function serialize(node: Node): unknown {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim()
    return text ? `#text:${text}` : null
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null
  const el = node as Element
  return {
    tag: el.tagName.toLowerCase(),
    class: el.getAttribute('class'),
    children: [...el.childNodes].map(serialize).filter((c) => c !== null),
  }
}

const capture = process.env.AC35_CAPTURE
const baselinePath = join(__dirname, 'r01-baseline.json')
const captured: Record<string, unknown> = {}
const baseline: Record<string, unknown> | null =
  !capture && existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : null

afterAll(() => {
  if (capture) writeFileSync(capture, JSON.stringify(captured, null, 1))
})

describe('AC-35 className / DOM tree equals 0.24.0', () => {
  it('has a baseline (or is capturing)', () => {
    expect(capture || baseline).toBeTruthy()
  })
  for (const [name, ui] of COMPONENTS) {
    for (const [state, props] of STATES) {
      it(`${name} — ${state}`, () => {
        const { container } = render(ui(props))
        const tree = serialize(container)
        const key = `${name} — ${state}`
        if (capture) {
          captured[key] = tree
          return
        }
        expect(baseline![key], 'baseline entry').toBeDefined()
        expect(tree).toEqual(baseline![key])
      })
    }
  }
})
