import { cleanup, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import type { ReactElement } from 'react'
import { afterEach, describe, it, expect } from 'vitest'
import { Button } from '../components/button/Button'
import { Card } from '../components/card/Card'
import { Checkbox } from '../components/checkbox/Checkbox'
import { CheckboxCard } from '../components/checkbox/CheckboxCard'
import { ColorPicker } from '../components/color-picker/ColorPicker'
import { Combobox } from '../components/combobox/Combobox'
import { CopyButton, CopyInput } from '../components/copy-button/CopyButton'
import { FilterBarSearch } from '../components/filter-bar/FilterBar'
import { Input } from '../components/input/Input'
import { NumberInput } from '../components/number-input/NumberInput'
import { PinInput } from '../components/pin-input/PinInput'
import { Radio } from '../components/radio/Radio'
import { SearchInput } from '../components/search-input/SearchInput'
import { Select } from '../components/select/Select'
import { SheetSelect } from '../components/sheet-select/SheetSelect'
import { TagInput } from '../components/tag-input/TagInput'
import { Textarea } from '../components/textarea/Textarea'
import { Toggle } from '../components/toggle/Toggle'
import { channelDistance, resolveColor, tokenColor, type Rgb } from './__fixtures__/browser-color'
import {
  clickAndPark,
  readOutline,
  settle,
  tabTo,
  withForcedColors,
} from './__fixtures__/interaction'
import {
  PRESET_CASES,
  SURFACES,
  SurfaceBlock,
  brandCases,
  resetTheme,
  setTheme,
} from './__fixtures__/theme-matrix'

// The focus indicator of the controls that share `utils/focus.ts`: buttons,
// text fields, and the checkbox family. Every reading here follows a real Tab
// key and is taken at once — a frame that fades in over a transition fails.
//
// The source scan in focus-source.test.ts keeps faint and shadow-drawn rings
// out of every component file; this checks what the shared recipe compiles to
// on the components themselves.

const DEFAULT_LIGHT = PRESET_CASES.find((themed) => themed.id === 'default light')!.tokens
const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]

/** The element that draws the frame, given the element that takes focus. */
type Indicator = (focused: HTMLElement) => Element
const itself: Indicator = (focused) => focused
const nextSibling: Indicator = (focused) => focused.nextElementSibling!
const parent: Indicator = (focused) => focused.parentElement!
const enclosingLabel: Indicator = (focused) => focused.closest('label')!

const borderColor = (element: Element): Rgb =>
  resolveColor(getComputedStyle(element).borderTopColor).rgb

afterEach(() => {
  resetTheme()
})

describe('focus frame: structure and geometry', () => {
  interface Case {
    name: string
    ui: ReactElement
    /** The element Tab lands on. */
    focused: () => HTMLElement
    indicator: Indicator
    /** `outline-offset` in px: 2 stands clear of the element, 0 sits on its edge. */
    offset: 0 | 2
  }

  const cases: Case[] = [
    {
      name: 'Button',
      ui: <Button>Save</Button>,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 2,
    },
    {
      name: 'Button variant="link"',
      ui: <Button variant="link">Details</Button>,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 2,
    },
    {
      name: 'CopyButton',
      ui: <CopyButton value="x" />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 2,
    },
    {
      name: 'CopyInput field',
      ui: <CopyInput value="token" />,
      focused: () => screen.getByRole('textbox'),
      indicator: itself,
      offset: 2,
    },
    {
      name: 'CopyInput button',
      ui: <CopyInput value="token" />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 2,
    },
    {
      name: 'Card with onClick',
      ui: <Card onClick={() => {}}>Open</Card>,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 2,
    },
    {
      name: 'Input',
      ui: <Input aria-label="Name" />,
      focused: () => screen.getByRole('textbox'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'Textarea',
      ui: <Textarea aria-label="Notes" />,
      focused: () => screen.getByRole('textbox'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'Select',
      ui: <Select aria-label="Plan" options={OPTIONS} />,
      focused: () => screen.getByRole('combobox'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'NumberInput',
      ui: <NumberInput aria-label="Seats" />,
      focused: () => screen.getByLabelText('Seats'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'SearchInput',
      ui: <SearchInput aria-label="Search" />,
      focused: () => screen.getByRole('searchbox'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'SearchInput clear button',
      ui: <SearchInput aria-label="Search" defaultValue="invoice" />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'FilterBarSearch',
      ui: <FilterBarSearch placeholder="Filter" />,
      focused: () => screen.getByRole('searchbox'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'SheetSelect trigger',
      ui: <SheetSelect aria-label="Plan" options={OPTIONS} />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'PinInput cell',
      ui: <PinInput length={4} />,
      focused: () => screen.getAllByRole('textbox')[0],
      indicator: itself,
      offset: 0,
    },
    {
      name: 'Combobox trigger',
      ui: <Combobox options={OPTIONS} />,
      focused: () => screen.getByRole('combobox'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'TagInput (frame on the box)',
      ui: <TagInput aria-label="Tags" value={['billing']} onChange={() => {}} />,
      focused: () => screen.getByRole('textbox'),
      indicator: parent,
      offset: 0,
    },
    {
      name: 'TagInput remove button',
      ui: <TagInput aria-label="Tags" value={['billing']} onChange={() => {}} />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'ColorPicker trigger',
      ui: <ColorPicker defaultValue="#336699" />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
      offset: 0,
    },
    {
      name: 'ColorPicker hex field (frame on the row)',
      ui: <ColorPicker defaultValue="#336699" />,
      focused: () => screen.getByRole('textbox'),
      indicator: parent,
      offset: 0,
    },
    {
      name: 'ColorPicker swatch',
      ui: <ColorPicker defaultValue="#336699" presets={['#cc0000']} />,
      focused: () => screen.getAllByRole('button')[1],
      indicator: itself,
      offset: 2,
    },
    {
      name: 'Checkbox',
      ui: <Checkbox label="Remember me" />,
      focused: () => screen.getByRole('checkbox'),
      indicator: nextSibling,
      offset: 2,
    },
    {
      name: 'Radio',
      ui: <Radio label="Monthly" name="billing" />,
      focused: () => screen.getByRole('radio'),
      indicator: nextSibling,
      offset: 2,
    },
    {
      name: 'CheckboxCard',
      ui: <CheckboxCard label="Email alerts" />,
      focused: () => screen.getByRole('checkbox'),
      indicator: enclosingLabel,
      offset: 2,
    },
    {
      name: 'Toggle',
      ui: <Toggle label="Notifications" />,
      focused: () => screen.getByRole('switch'),
      indicator: enclosingLabel,
      offset: 2,
    },
  ]

  it.each(cases)(
    '$name: 2px solid opaque ring-colored outline, at once',
    async ({ ui, focused, indicator, offset }) => {
      render(<SurfaceBlock surface="background">{ui}</SurfaceBlock>)
      const target = focused()
      const frame = indicator(target)
      expect(readOutline(frame).style).toBe('none')

      await tabTo(target)
      const outline = readOutline(frame)
      expect(outline).toMatchObject({ style: 'solid', width: 2, offset, alpha: 1 })
      expect(outline.color).toEqual(tokenColor(DEFAULT_LIGHT.ring))
      // Drawn as an outline, not as a ring-colored shadow that forced-colors drops.
      expect(getComputedStyle(frame).boxShadow).not.toContain('173, 102, 31')
    }
  )
})

describe('focus frame: one focused element, one frame', () => {
  // The TagInput box frames itself for its text input only. A tag's remove
  // button inside the box draws its own frame; the box must not draw a second
  // one around it (Verify round-01, O-2).
  it('TagInput remove button: the button is framed, the box is not', async () => {
    const { container } = render(
      <SurfaceBlock surface="background">
        <TagInput aria-label="Tags" value={['billing', 'support']} onChange={() => {}} />
      </SurfaceBlock>
    )
    const box = screen.getByRole('textbox').parentElement!
    const remove = screen.getByRole('button', { name: /billing/ })

    await tabTo(remove)
    expect(readOutline(box).style).toBe('none')
    const outline = readOutline(remove)
    expect(outline).toMatchObject({ style: 'solid', width: 2, offset: 0, alpha: 1 })
    expect(outline.color).toEqual(tokenColor(DEFAULT_LIGHT.ring))
    const framed = [...container.querySelectorAll('*')].filter(
      (element) => getComputedStyle(element).outlineStyle !== 'none'
    )
    expect(framed).toEqual([remove])

    // Focus moving on to the text input brings the box frame back.
    await tabTo(screen.getByRole('textbox'))
    expect(readOutline(box)).toMatchObject({ style: 'solid', width: 2, offset: 0, alpha: 1 })
    expect(readOutline(remove).style).toBe('none')
  })
})

describe('focus frame: contrast on every preset and surface', () => {
  // 5 presets × 2 modes × 4 surfaces × the three representative controls.
  it.each(PRESET_CASES)('$id: Button, Input and Checkbox are at least 3:1', async (themed) => {
    setTheme(themed)
    render(
      <>
        {SURFACES.map((surface) => (
          <SurfaceBlock key={surface} surface={surface}>
            <Button>{`${surface} button`}</Button>
            <div style={{ height: 12 }} />
            <Input aria-label={`${surface} input`} />
            <div style={{ height: 12 }} />
            <Checkbox aria-label={`${surface} checkbox`} />
          </SurfaceBlock>
        ))}
      </>
    )
    const ring = tokenColor(themed.tokens.ring)
    for (const surface of SURFACES) {
      const button = screen.getByRole('button', { name: `${surface} button` })
      const input = screen.getByRole('textbox', { name: `${surface} input` })
      const checkbox = screen.getByRole('checkbox', { name: `${surface} checkbox` })
      const targets: [string, HTMLElement, Element][] = [
        ['Button', button, button],
        ['Input', input, input],
        ['Checkbox', checkbox, nextSibling(checkbox)],
      ]
      for (const [name, target, frame] of targets) {
        await tabTo(target)
        const outline = readOutline(frame)
        const where = `${name} on ${surface}`
        expect(outline, where).toMatchObject({ style: 'solid', width: 2, alpha: 1 })
        expect(outline.color, where).toEqual(ring)
        expect(outline.surface, where).toEqual(tokenColor(themed.tokens[surface]))
        expect(outline.contrast, where).toBeGreaterThanOrEqual(3)
      }
    }
  })
})

describe('focus frame: only for keyboard focus', () => {
  it('a pointer click on a button-like control draws no frame', async () => {
    render(
      <SurfaceBlock surface="background">
        <Button>Save</Button>
        <CopyButton value="x" />
        <Card onClick={() => {}}>Open</Card>
      </SurfaceBlock>
    )
    for (const control of screen.getAllByRole('button')) {
      await clickAndPark(control)
      expect(document.activeElement).toBe(control)
      expect(readOutline(control).style).toBe('none')
      expect(getComputedStyle(control).boxShadow).not.toContain('173, 102, 31')
    }
  })

  it('a pointer click on a checkbox, radio or switch draws no frame', async () => {
    render(
      <SurfaceBlock surface="background">
        <Checkbox aria-label="Remember me" />
        <Radio aria-label="Monthly" name="billing" />
        <Toggle aria-label="Notifications" />
      </SurfaceBlock>
    )
    const checkbox = screen.getByRole('checkbox')
    const radio = screen.getByRole('radio')
    const toggle = screen.getByRole('switch')
    const controls: [HTMLElement, Element][] = [
      [checkbox, nextSibling(checkbox)],
      [radio, nextSibling(radio)],
      [toggle, enclosingLabel(toggle)],
    ]
    for (const [input, frame] of controls) {
      await clickAndPark(frame)
      expect(document.activeElement).toBe(input)
      expect(readOutline(frame).style).toBe('none')
    }
  })

  it('a pointer click on a text field draws the same frame as Tab', async () => {
    render(
      <SurfaceBlock surface="background">
        <Input aria-label="Name" />
        <Textarea aria-label="Notes" />
        <PinInput length={2} />
      </SurfaceBlock>
    )
    for (const field of screen.getAllByRole('textbox')) {
      await clickAndPark(field)
      expect(readOutline(field)).toMatchObject({ style: 'solid', width: 2, offset: 0, alpha: 1 })
    }
  })
})

describe('focus frame: error state', () => {
  // The frame stays in the ring color; the error is the destructive border.
  //
  // The frame is read at once, like every frame here. The border is read only
  // after the field's `transition-colors` has settled: straight after Tab it is
  // still at its starting value — the destructive border of the field at rest —
  // so a field whose border turns `primary` on focus would pass unseen.
  interface ErrorCase {
    name: string
    ui: ReactElement
    focused: () => HTMLElement
    indicator: Indicator
  }
  const cases: ErrorCase[] = [
    {
      name: 'Input',
      ui: <Input aria-label="Name" error />,
      focused: () => screen.getByRole('textbox'),
      indicator: itself,
    },
    {
      name: 'Textarea',
      ui: <Textarea aria-label="Notes" error />,
      focused: () => screen.getByRole('textbox'),
      indicator: itself,
    },
    {
      name: 'Select',
      ui: <Select aria-label="Plan" options={OPTIONS} error />,
      focused: () => screen.getByRole('combobox'),
      indicator: itself,
    },
    {
      name: 'NumberInput',
      ui: <NumberInput aria-label="Seats" error />,
      focused: () => screen.getByLabelText('Seats'),
      indicator: itself,
    },
    {
      name: 'Combobox',
      ui: <Combobox options={OPTIONS} error />,
      focused: () => screen.getByRole('combobox'),
      indicator: itself,
    },
    {
      name: 'SheetSelect',
      ui: <SheetSelect aria-label="Plan" options={OPTIONS} error />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
    },
    {
      name: 'PinInput',
      ui: <PinInput length={4} error />,
      focused: () => screen.getAllByRole('textbox')[0],
      indicator: itself,
    },
    {
      name: 'TagInput',
      ui: <TagInput aria-label="Tags" value={[]} onChange={() => {}} error />,
      focused: () => screen.getByRole('textbox'),
      indicator: parent,
    },
    {
      name: 'ColorPicker trigger',
      ui: <ColorPicker defaultValue="#336699" error />,
      focused: () => screen.getByRole('button'),
      indicator: itself,
    },
    {
      name: 'ColorPicker hex field',
      ui: <ColorPicker defaultValue="#336699" error />,
      focused: () => screen.getByRole('textbox'),
      indicator: parent,
    },
  ]

  it.each(cases)(
    '$name: ring-colored frame, destructive border',
    async ({ ui, focused, indicator }) => {
      render(<SurfaceBlock surface="background">{ui}</SurfaceBlock>)
      const target = focused()
      const frame = indicator(target)
      await tabTo(target)
      const outline = readOutline(frame)
      expect(outline).toMatchObject({ style: 'solid', width: 2, alpha: 1 })
      expect(outline.color).toEqual(tokenColor(DEFAULT_LIGHT.ring))
      await settle(frame)
      expect(borderColor(frame)).toEqual(tokenColor(DEFAULT_LIGHT.destructive))
      expect(getComputedStyle(frame).boxShadow).toBe('none')
    }
  )
})

describe('focus frame: forced colors', () => {
  it('keeps a solid 2px outline when the system repaints colors', async () => {
    render(
      <SurfaceBlock surface="background">
        <Button>Save</Button>
        <Input aria-label="Name" />
        <SearchInput aria-label="Search" defaultValue="invoice" />
        <Checkbox aria-label="Remember me" />
        <Toggle aria-label="Notifications" />
      </SurfaceBlock>
    )
    const checkbox = screen.getByRole('checkbox')
    const toggle = screen.getByRole('switch')
    const targets: [HTMLElement, Element][] = [
      [screen.getByRole('button', { name: 'Save' }), screen.getByRole('button', { name: 'Save' })],
      [screen.getByRole('textbox'), screen.getByRole('textbox')],
      [screen.getByRole('searchbox'), screen.getByRole('searchbox')],
      [checkbox, nextSibling(checkbox)],
      [toggle, enclosingLabel(toggle)],
    ]
    await withForcedColors(async () => {
      for (const [target, frame] of targets) {
        await tabTo(target)
        const outline = readOutline(frame)
        expect(outline.style).toBe('solid')
        expect(outline.width).toBeGreaterThanOrEqual(2)
      }
    })
  })
})

describe('ColorPicker: selected is not focused', () => {
  it('marks the current swatch in primary and frames the focused one in ring', async () => {
    render(
      <SurfaceBlock surface="background">
        <ColorPicker defaultValue="#cc0000" presets={['#cc0000', '#00aa55']} />
      </SurfaceBlock>
    )
    const [, selected, other] = screen.getAllByRole('button')
    const primary = tokenColor(DEFAULT_LIGHT.primary)
    const ring = tokenColor(DEFAULT_LIGHT.ring)

    expect(readOutline(other).style).toBe('none')
    const mark = readOutline(selected)
    expect(mark).toMatchObject({ style: 'solid', width: 2, offset: 1, alpha: 1 })
    expect(mark.color).toEqual(primary)
    expect(borderColor(selected)).toEqual(primary)
    expect(getComputedStyle(selected).boxShadow).toBe('none')

    await tabTo(selected)
    const focused = readOutline(selected)
    expect(focused).toMatchObject({ style: 'solid', width: 2, offset: 2, alpha: 1 })
    expect(focused.color).toEqual(ring)

    await tabTo(other)
    expect(readOutline(other)).toMatchObject({ style: 'solid', width: 2, offset: 2 })
    expect(readOutline(other).color).toEqual(ring)
    expect(readOutline(selected).color).toEqual(primary)
  })
})

describe('focus frame: createTheme() themes', () => {
  // The structure holds for any brand color and the frame is that theme's own
  // `ring`. Since 0.25.0 createTheme() derives that ring from the primary,
  // deepened where the primary is under 3:1 (contrast-focus D1); the
  // derivation is covered by create-theme.test.ts, the painting here.
  it('Button and Input take the theme ring as it is', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 0xffffff }),
        fc.constantFrom(0, 1),
        async (value, mode) => {
          const themed = brandCases(`#${value.toString(16).padStart(6, '0')}`)[mode]
          cleanup()
          setTheme(themed)
          render(
            <SurfaceBlock surface="background">
              <Button>Save</Button>
              <Input aria-label="Name" />
            </SurfaceBlock>
          )
          const ring = tokenColor(themed.tokens.ring)
          for (const target of [screen.getByRole('button'), screen.getByRole('textbox')]) {
            await tabTo(target)
            const outline = readOutline(target)
            expect(outline).toMatchObject({ style: 'solid', width: 2, alpha: 1 })
            expect(channelDistance(outline.color, ring)).toBeLessThanOrEqual(1)
          }
        }
      ),
      { numRuns: 25 }
    )
  })
})
