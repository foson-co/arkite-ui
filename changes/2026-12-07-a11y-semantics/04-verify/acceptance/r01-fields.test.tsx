// Verify round 01 (independent): a11y-semantics #14 — aria-invalid /
// aria-describedby on every form control in Design 3.2 table T, and the
// FormField path. Written from 00-proposal.md AC-20..AC-34 and Design
// I-4..I-7. Runs in the `unit` project (copied to src/__verify_r01__/).
import { cleanup, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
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
import { Switch } from '../components/switch/Switch'

afterEach(() => cleanup())

type Bag = Record<string, unknown>
interface Row {
  name: string
  /** Has an `errorMessage` prop. */
  message: boolean
  /** Has a `size` prop. */
  size: boolean
  /** Forwards HTML attributes to the value control (table T "consumer 屬性落點"). */
  forwards: boolean
  /** The value control is not rendered while disabled (ImageUpload replace overlay). */
  goneWhenDisabled?: boolean
  ui: (p: Bag) => ReactElement
  values: (c: HTMLElement) => Element[]
  described: (c: HTMLElement) => Element[]
}

const OPTS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]
const q = (sel: string) => (c: HTMLElement) => [...c.querySelectorAll(sel)]
const PICK = (c: HTMLElement) =>
  [...c.querySelectorAll('button')].filter(
    (b) => !/remove/i.test(b.getAttribute('aria-label') ?? '')
  )

export const TABLE_T: Row[] = [
  {
    name: 'Input',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <Input aria-label="Email" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'PasswordInput',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <PasswordInput aria-label="Password" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'Textarea',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <Textarea aria-label="Notes" {...p} />,
    values: q('textarea'),
    described: q('textarea'),
  },
  {
    name: 'Select',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <Select aria-label="Plan" options={OPTS} {...p} />,
    values: q('select'),
    described: q('select'),
  },
  {
    name: 'Checkbox',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <Checkbox label="Agree" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'CheckboxCard',
    message: true,
    size: false,
    forwards: true,
    ui: (p) => <CheckboxCard label="Alerts" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'Radio',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <Radio label="Monthly" name="r" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'RadioGroup',
    message: true,
    size: true,
    forwards: false,
    ui: (p) => <RadioGroup name="plan" options={OPTS} {...p} />,
    values: (c) => [...c.querySelectorAll('[role="radiogroup"], input[type="radio"]')],
    described: q('[role="radiogroup"]'),
  },
  {
    name: 'Toggle',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <Toggle label="Notify" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'Switch',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <Switch label="Notify" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'NumberInput',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <NumberInput aria-label="Seats" {...p} />,
    values: q('[role="spinbutton"]'),
    described: q('[role="spinbutton"]'),
  },
  {
    name: 'PinInput',
    message: false,
    size: true,
    forwards: false,
    ui: (p) => <PinInput length={4} {...p} />,
    values: q('input'),
    described: () => [],
  },
  {
    name: 'TagInput',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <TagInput aria-label="Tags" value={['x']} onChange={() => {}} {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'Combobox',
    message: true,
    size: true,
    forwards: false,
    ui: (p) => <Combobox options={OPTS} {...p} />,
    values: q('[role="combobox"]'),
    described: q('[role="combobox"]'),
  },
  {
    name: 'ColorPicker',
    message: true,
    size: true,
    forwards: false,
    ui: (p) => <ColorPicker defaultValue="#336699" {...p} />,
    values: q('input[aria-label="Hex color value"]'),
    described: q('input[aria-label="Hex color value"], button[aria-label="Pick a color"]'),
  },
  {
    name: 'DatePicker',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <DatePicker aria-label="Due" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'DateRangePicker input',
    message: true,
    size: true,
    forwards: false,
    ui: (p) => <DateRangePicker variant="input" {...p} />,
    values: q('input'),
    described: q('input'),
  },
  {
    name: 'DateRangePicker calendar',
    message: true,
    size: true,
    forwards: false,
    ui: (p) => <DateRangePicker variant="calendar" {...p} />,
    values: q('[data-testid="calendar-trigger"]'),
    described: q('[data-testid="calendar-trigger"]'),
  },
  {
    name: 'SheetSelect',
    message: true,
    size: true,
    forwards: true,
    ui: (p) => <SheetSelect aria-label="Plan" options={OPTS} {...p} />,
    values: (c) => [c.querySelector('button')!],
    described: (c) => [c.querySelector('button')!],
  },
  {
    name: 'ImageUpload single empty',
    message: true,
    size: false,
    forwards: false,
    ui: (p) => <ImageUpload max={1} value={[]} {...p} />,
    values: PICK,
    described: PICK,
  },
  {
    name: 'ImageUpload single with image',
    message: true,
    size: false,
    forwards: false,
    goneWhenDisabled: true,
    ui: (p) => <ImageUpload max={1} value={['https://x.test/a.png']} {...p} />,
    values: (c) => [...c.querySelectorAll('button')].filter((b) => b.textContent === 'Replace'),
    described: (c) => [...c.querySelectorAll('button')].filter((b) => b.textContent === 'Replace'),
  },
  {
    name: 'ImageUpload multiple',
    message: true,
    size: false,
    forwards: false,
    ui: (p) => <ImageUpload max={4} value={['https://x.test/a.png']} {...p} />,
    values: (c) => PICK(c).filter((b) => b.textContent !== 'Replace'),
    described: (c) => PICK(c).filter((b) => b.textContent !== 'Replace'),
  },
]

const describedTokens = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)

/** The rendered error paragraph for `message`. */
function messageElement(container: HTMLElement, message: string) {
  return [...container.querySelectorAll('p')].find((p) => p.textContent === message)
}

const messageArb = fc.oneof(
  fc.constant(undefined),
  fc.constant(''),
  fc.stringMatching(/^[A-Za-z][A-Za-z ]{0,15}$/)
)

// ---------------------------------------------------------------- AC-20, AC-21

describe.each(TABLE_T)('$name', (row) => {
  it('AC-20 [property] aria-invalid="true" iff error is truthy, absent otherwise', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(true, false, undefined),
        messageArb,
        fc.boolean(),
        fc.constantFrom('sm', 'md', 'lg'),
        (error, errorMessage, disabled, size) => {
          const p: Bag = { error, disabled }
          if (row.message) p.errorMessage = errorMessage
          if (row.size) p.size = size
          const { container, unmount } = render(row.ui(p))
          try {
            const values = row.values(container)
            if (!(disabled && row.goneWhenDisabled)) expect(values.length).toBeGreaterThan(0)
            for (const v of values) {
              if (error) expect(v.getAttribute('aria-invalid'), v.outerHTML).toBe('true')
              else expect(v.hasAttribute('aria-invalid'), v.outerHTML).toBe(false)
            }
          } finally {
            unmount()
          }
        }
      ),
      { numRuns: 40 }
    )
  })

  if (!row.message) return

  it('AC-21 [property] message id in every described control; no dangling tokens', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(true, false, undefined),
        messageArb,
        fc.boolean(),
        fc.constantFrom('sm', 'md', 'lg'),
        (error, errorMessage, disabled, size) => {
          const p: Bag = { error, disabled, errorMessage }
          if (row.size) p.size = size
          const { container, unmount } = render(row.ui(p))
          try {
            const described = row.described(container)
            if (!(disabled && row.goneWhenDisabled)) expect(described.length).toBeGreaterThan(0)
            if (errorMessage) {
              const msg = messageElement(container, errorMessage)
              expect(msg, 'message rendered').toBeDefined()
              expect(msg!.id).not.toBe('')
              for (const d of described) expect(describedTokens(d)).toContain(msg!.id)
            } else {
              for (const d of described) {
                // no other describedby source here, so no attribute at all
                expect(d.hasAttribute('aria-describedby'), d.outerHTML).toBe(false)
              }
            }
            for (const d of described)
              for (const t of describedTokens(d))
                expect(document.getElementById(t), `token ${t}`).not.toBeNull()
          } finally {
            unmount()
          }
        }
      ),
      { numRuns: 40 }
    )
  })

  it('AC-22 two instances: unique message ids, each control points at its own', () => {
    const { container } = render(
      <>
        <div data-testid="one">{row.ui({ error: true, errorMessage: 'First wrong' })}</div>
        <div data-testid="two">{row.ui({ error: true, errorMessage: 'Second wrong' })}</div>
      </>
    )
    const one = screen.getByTestId('one')
    const two = screen.getByTestId('two')
    const m1 = messageElement(one, 'First wrong')!
    const m2 = messageElement(two, 'Second wrong')!
    expect(m1.id).not.toBe(m2.id)
    expect(container.querySelectorAll(`[id="${CSS.escape(m1.id)}"]`)).toHaveLength(1)
    for (const d of row.described(one)) {
      expect(describedTokens(d)).toContain(m1.id)
      expect(describedTokens(d)).not.toContain(m2.id)
    }
    for (const d of row.described(two)) {
      expect(describedTokens(d)).toContain(m2.id)
      expect(describedTokens(d)).not.toContain(m1.id)
    }
  })

  it('AC-23 accessible description of the control is the message', () => {
    const { container } = render(row.ui({ error: true, errorMessage: 'Required field' }))
    for (const d of row.described(container)) {
      expect(d).toHaveAccessibleDescription('Required field')
    }
  })

  if (!row.forwards) return

  it('AC-24 consumer aria-invalid wins (false and "grammar")', () => {
    const a = render(row.ui({ error: true, 'aria-invalid': false }))
    for (const v of row.values(a.container)) expect(v.getAttribute('aria-invalid')).toBe('false')
    a.unmount()
    const b = render(row.ui({ error: false, 'aria-invalid': 'grammar' }))
    for (const v of row.values(b.container)) expect(v.getAttribute('aria-invalid')).toBe('grammar')
  })

  it('AC-25 consumer aria-describedby kept first, message id appended once', () => {
    const { container } = render(
      <>
        <span id="hint-1">hint</span>
        {row.ui({ error: true, errorMessage: 'Bad', 'aria-describedby': 'hint-1' })}
      </>
    )
    const msg = messageElement(container, 'Bad')!
    for (const d of row.described(container)) {
      expect(describedTokens(d)).toEqual(['hint-1', msg.id])
    }
  })
})

// ---------------------------------------------------------------- AC-26..29

describe('AC-26 RadioGroup', () => {
  it('radiogroup and every radio are invalid; radiogroup described by the message', () => {
    render(<RadioGroup name="p" options={OPTS} error errorMessage="Pick one" />)
    const group = screen.getByRole('radiogroup')
    expect(group).toHaveAttribute('aria-invalid', 'true')
    for (const r of screen.getAllByRole('radio')) expect(r).toHaveAttribute('aria-invalid', 'true')
    expect(group).toHaveAccessibleDescription('Pick one')
  })
})

describe('AC-27 PinInput', () => {
  it('every cell is invalid', () => {
    render(<PinInput length={6} error />)
    const cells = screen.getAllByRole('textbox')
    expect(cells).toHaveLength(6)
    for (const c of cells) expect(c).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('AC-28 DateRangePicker', () => {
  it('input variant: both inputs invalid and described', () => {
    const { container } = render(<DateRangePicker variant="input" error errorMessage="Range bad" />)
    const inputs = container.querySelectorAll('input')
    expect(inputs).toHaveLength(2)
    for (const i of inputs) {
      expect(i).toHaveAttribute('aria-invalid', 'true')
      expect(i).toHaveAccessibleDescription('Range bad')
    }
  })
  it('calendar variant: trigger invalid and described', () => {
    render(<DateRangePicker variant="calendar" error errorMessage="Range bad" />)
    const t = screen.getByTestId('calendar-trigger')
    expect(t).toHaveAttribute('aria-invalid', 'true')
    expect(t).toHaveAccessibleDescription('Range bad')
  })
})

describe('AC-29 ImageUpload deprecated string error', () => {
  it.each([
    ['single empty', { max: 1, value: [] }, 'Upload'],
    ['single with image', { max: 1, value: ['https://x.test/a.png'] }, 'Replace'],
    ['multiple', { max: 3, value: [] }, null],
  ] as const)('%s: visible pick button invalid and described', (_, props, text) => {
    const { container } = render(
      <ImageUpload {...props} value={[...props.value]} error="Too big" />
    )
    const picks = PICK(container).filter((b) => (text ? b.textContent?.includes(text) : true))
    expect(picks.length).toBeGreaterThan(0)
    for (const b of picks) {
      expect(b).toHaveAttribute('aria-invalid', 'true')
      expect(b).toHaveAccessibleDescription('Too big')
    }
    // the hidden file input never carries aria-invalid (Design 3.2)
    expect(container.querySelector('input[type="file"]')).not.toHaveAttribute('aria-invalid')
  })
  it('error=true with errorMessage', () => {
    const { container } = render(<ImageUpload max={1} value={[]} error errorMessage="Need one" />)
    const [b] = PICK(container)
    expect(b).toHaveAttribute('aria-invalid', 'true')
    expect(b).toHaveAccessibleDescription('Need one')
  })
})

// ---------------------------------------------------------------- AC-30..34

const reachable: [string, (p?: Bag) => ReactElement, (c: HTMLElement) => Element][] = [
  ['native input', (p) => <input {...p} />, (c) => c.querySelector('input')!],
  [
    'native select',
    (p) => (
      <select {...p}>
        <option>a</option>
      </select>
    ),
    (c) => c.querySelector('select')!,
  ],
  ['native textarea', (p) => <textarea {...p} />, (c) => c.querySelector('textarea')!],
  ['Input', (p) => <Input {...p} />, (c) => c.querySelector('input')!],
  ['PasswordInput', (p) => <PasswordInput {...p} />, (c) => c.querySelector('input')!],
  ['Textarea', (p) => <Textarea {...p} />, (c) => c.querySelector('textarea')!],
  ['Select', (p) => <Select options={OPTS} {...p} />, (c) => c.querySelector('select')!],
  ['Checkbox', (p) => <Checkbox {...p} />, (c) => c.querySelector('input')!],
  ['CheckboxCard', (p) => <CheckboxCard label="x" {...p} />, (c) => c.querySelector('input')!],
  ['Radio', (p) => <Radio name="r" {...p} />, (c) => c.querySelector('input')!],
  ['Toggle', (p) => <Toggle {...p} />, (c) => c.querySelector('input')!],
  ['NumberInput', (p) => <NumberInput {...p} />, (c) => c.querySelector('[role="spinbutton"]')!],
  [
    'TagInput',
    (p) => <TagInput value={[]} onChange={() => {}} {...p} />,
    (c) => c.querySelector('input')!,
  ],
  ['DatePicker', (p) => <DatePicker {...p} />, (c) => c.querySelector('input')!],
  ['SheetSelect', (p) => <SheetSelect options={OPTS} {...p} />, (c) => c.querySelector('button')!],
]

describe('AC-30 FormField errorMessage reaches the FormControl child', () => {
  it.each(reachable)('%s', (_, ui, control) => {
    const { container } = render(
      <FormField errorMessage="Field is wrong">
        <FormLabel>Name</FormLabel>
        <FormControl>{ui()}</FormControl>
        <FormMessage />
      </FormField>
    )
    const el = control(container)
    const msg = messageElement(container, 'Field is wrong')!
    expect(msg.id).not.toBe('')
    expect(el).toHaveAttribute('aria-invalid', 'true')
    expect(describedTokens(el)).toContain(msg.id)
    expect(el).toHaveAccessibleDescription(expect.stringContaining('Field is wrong'))
  })

  it('deprecated FormField error string works the same', () => {
    const { container } = render(
      <FormField error="Old wrong">
        <FormControl>
          <input />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const el = container.querySelector('input')!
    expect(el).toHaveAttribute('aria-invalid', 'true')
    expect(el).toHaveAccessibleDescription('Old wrong')
  })
})

describe('AC-31 no FormField errorMessage: nothing injected', () => {
  it.each([undefined, ''])('errorMessage=%j', (errorMessage) => {
    const { container } = render(
      <FormField errorMessage={errorMessage}>
        <FormControl>
          <input />
        </FormControl>
        <FormMessage>static note</FormMessage>
      </FormField>
    )
    const el = container.querySelector('input')!
    expect(el).not.toHaveAttribute('aria-invalid')
    expect(el).not.toHaveAttribute('aria-describedby')
  })

  it('child own error still applies (AC-20)', () => {
    const { container } = render(
      <FormField>
        <FormControl>
          <Input error errorMessage="own" />
        </FormControl>
      </FormField>
    )
    const el = container.querySelector('input')!
    expect(el).toHaveAttribute('aria-invalid', 'true')
    expect(el).toHaveAccessibleDescription('own')
  })
})

describe('AC-32 FormField + child own error/errorMessage', () => {
  it('single aria-invalid, both ids once each, FormMessage first', () => {
    const { container } = render(
      <FormField errorMessage="Outer">
        <FormControl>
          <Input error errorMessage="Inner" />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const el = container.querySelector('input')!
    expect(el.getAttribute('aria-invalid')).toBe('true')
    const outer = messageElement(container, 'Outer')!
    const inner = messageElement(container, 'Inner')!
    expect(describedTokens(el)).toEqual([outer.id, inner.id])
  })
})

describe('AC-33 child explicit aria-* inside FormField', () => {
  it('child aria-invalid wins; child describedby tokens first', () => {
    const { container } = render(
      <FormField errorMessage="Outer">
        <FormControl>
          <input aria-invalid={false} aria-describedby="hint-a hint-b" />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const el = container.querySelector('input')!
    expect(el.getAttribute('aria-invalid')).toBe('false')
    const outer = messageElement(container, 'Outer')!
    expect(describedTokens(el)).toEqual(['hint-a', 'hint-b', outer.id])
  })
  it('same through a component (Input)', () => {
    const { container } = render(
      <FormField errorMessage="Outer">
        <FormControl>
          <Input aria-invalid="grammar" aria-describedby="hint-a" />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const el = container.querySelector('input')!
    expect(el.getAttribute('aria-invalid')).toBe('grammar')
    const outer = messageElement(container, 'Outer')!
    expect(describedTokens(el)).toEqual(['hint-a', outer.id])
  })
})

describe('AC-34 FormMessage ids; FormLabel htmlFor / injected id unchanged', () => {
  it('two FormFields: distinct message ids; label for === control id', () => {
    const { container } = render(
      <>
        <FormField errorMessage="A wrong">
          <FormLabel>A</FormLabel>
          <FormControl>
            <input />
          </FormControl>
          <FormMessage />
        </FormField>
        <FormField errorMessage="B wrong">
          <FormLabel>B</FormLabel>
          <FormControl>
            <input />
          </FormControl>
          <FormMessage />
        </FormField>
      </>
    )
    const [a, b] = [messageElement(container, 'A wrong')!, messageElement(container, 'B wrong')!]
    expect(a.id).not.toBe('')
    expect(b.id).not.toBe('')
    expect(a.id).not.toBe(b.id)
    const labels = container.querySelectorAll('label')
    const inputs = container.querySelectorAll('input')
    for (let i = 0; i < 2; i++) {
      expect(inputs[i].id).not.toBe('')
      expect(labels[i].getAttribute('for')).toBe(inputs[i].id)
    }
    expect(screen.getByRole('textbox', { name: 'A' })).toBe(inputs[0])
  })

  it('FormMessage with children only (no error) still gets an id inside FormField', () => {
    render(
      <FormField>
        <FormMessage>hello</FormMessage>
      </FormField>
    )
    expect(screen.getByText('hello').id).not.toBe('')
  })
})
