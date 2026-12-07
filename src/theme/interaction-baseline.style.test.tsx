import { render, screen } from '@testing-library/react'
import { afterAll, afterEach, describe, it, expect, inject } from 'vitest'
import { commands } from 'vitest/browser'
import { Button } from '../components/button'
import {
  channelDistance,
  paintedBackground,
  resolveColor,
  rgbString,
  tokenColor,
} from './__fixtures__/browser-color'
import baseline from './__fixtures__/interaction-baseline.json'
import { whileHovered } from './__fixtures__/interaction'
import { SELECTED_STATE_SCENES, recordComputed } from './__fixtures__/selected-states'
import {
  PRESET_CASES,
  THEME_MODES,
  brandCases,
  resetTheme,
  setTheme,
} from './__fixtures__/theme-matrix'
import { themePresets } from './presets'

// How two things looked before the interaction-signals change touched any
// component, frozen in __fixtures__/interaction-baseline.json:
//
//   hover      the primary Button's fill at rest and under a real pointer, for
//              the five presets and two brand themes, light and dark (AC-34)
//   selected   the selected states that already have a non-color signal and
//              must stay exactly as they are (D14, AC-35)
//
// A normal run compares the current build against the fixture. The fixture is
// written — from a commit, never from uncommitted product edits — with:
//
//   UPDATE_INTERACTION_BASELINE=1 pnpm vitest run --project style-browser \
//     src/theme/interaction-baseline.style.test.tsx
//
// Only do that at the commit the change branched from (or after a rebase, at
// the new one). Regenerating later would freeze the change's own output and
// leave this file agreeing with whatever it is given.

const FIXTURE = 'src/theme/__fixtures__/interaction-baseline.json'
const source = inject('interactionBaselineSource')
const updating = source !== ''

interface HoverRecord {
  rest: string
  hover: string
}
interface Baseline {
  hover: Record<string, HoverRecord>
  selected: Record<string, Record<string, Record<string, string>>>
}
const frozen = baseline as unknown as Baseline
const captured: Baseline = { hover: {}, selected: {} }

const HOVER_CASES = [...PRESET_CASES, ...brandCases('#2563eb'), ...brandCases('#4263EB')]

/**
 * D8 (revision 2) lightens the primary hover of the default light theme only,
 * so that one case is recorded for reference and deliberately not compared.
 * Every other case is the AC-34 list: its hover fill must not move at all.
 */
const HOVER_REDEFINED_BY_D8 = ['default light']

/**
 * Hover signals (#17): createTheme() gives these two dark modes
 * primary-hover-mix: 0 0% 100%, so their hover lightens on purpose. Their rest
 * fill is still compared; the hover is covered by primary-hover.style.test.tsx.
 * Listed row by row — the fixture itself is never regenerated on a change branch.
 */
const HOVER_REDEFINED_BY_17 = ['#2563eb dark', '#4263EB dark']

/**
 * contrast-focus #11 (0.25.0) darkens the control border token `input` in
 * every theme. In these scenes a value painted in the 0.24 `input` color is
 * expected in the new one instead; every other value of every row must still
 * equal the fixture. Listed scene by scene — the fixture is never regenerated
 * on a change branch.
 */
const INPUT_REDEFINED_BY_11 = [
  'segmented-control',
  'view-toggle',
  'checkbox',
  'radio',
  'switch',
  'checkbox-card',
  'pagination',
  'data-table',
]
const INPUT_024 = { light: '35 10% 80%', dark: '24 7% 25%' }

/** A fixture row with the 0.24 `input` color swapped for the current one. */
function withCurrentInput(row: string, mode: 'light' | 'dark'): string {
  const before = rgbString(tokenColor(INPUT_024[mode]))
  const after = rgbString(tokenColor(themePresets.default[mode].input))
  return row.split(before).join(after)
}

afterEach(() => {
  resetTheme()
})

afterAll(async () => {
  if (!updating) return
  const fixture = {
    _source: {
      what: 'Computed styles before the interaction-signals change. Do not edit by hand.',
      commit: source,
      browser: navigator.userAgent,
      command: `UPDATE_INTERACTION_BASELINE=1 pnpm vitest run --project style-browser src/theme/interaction-baseline.style.test.tsx`,
    },
    ...captured,
  }
  await commands.writeFile(FIXTURE, `${JSON.stringify(fixture, null, 2)}\n`)
})

describe('primary button hover fill', () => {
  it.each(HOVER_CASES)('$id', async (themed) => {
    setTheme(themed)
    render(<Button>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })

    const rest = paintedBackground(button)
    const hover = await whileHovered(button, () => {
      const style = getComputedStyle(button)
      // AC-15 in passing: the hover is a solid fill, never an opacity change.
      expect(style.opacity).toBe('1')
      expect(resolveColor(style.backgroundColor).alpha).toBe(1)
      return paintedBackground(button)
    })
    captured.hover[themed.id] = { rest: rgbString(rest), hover: rgbString(hover) }
    expect(channelDistance(hover, rest), 'hover changes the fill').toBeGreaterThan(0)

    if (updating || HOVER_REDEFINED_BY_D8.includes(themed.id)) return
    const expected = frozen.hover[themed.id]
    expect(expected, `no baseline for "${themed.id}"`).toBeDefined()
    expect(rgbString(rest)).toBe(expected.rest)
    if (HOVER_REDEFINED_BY_17.includes(themed.id)) {
      expect(rgbString(hover), 'deliberately different (#17)').not.toBe(expected.hover)
      return
    }
    // AC-34 (revision 2): identical, not within one step. The fixture holds the
    // painted 8-bit color; the computed string is compared against the @theme
    // expression in primary-hover.style.test.tsx.
    expect(rgbString(hover)).toBe(expected.hover)
  })
})

describe('selected states that must not change', () => {
  const scenes = Object.entries(SELECTED_STATE_SCENES).flatMap(([id, scene]) =>
    THEME_MODES.map((mode) => ({ id, mode, scene }))
  )

  it.each(scenes)('$id ($mode)', ({ id, mode, scene }) => {
    setTheme({ theme: themePresets.default, mode })
    render(<div data-testid="scene">{scene}</div>)
    const record = recordComputed(screen.getByTestId('scene'))
    captured.selected[id] = { ...captured.selected[id], [mode]: record }

    if (updating) return
    const expected = frozen.selected[id]?.[mode]
    expect(expected, `no baseline for ${id} (${mode})`).toBeDefined()
    if (!INPUT_REDEFINED_BY_11.includes(id)) {
      expect(record).toEqual(expected)
      return
    }
    const swapped = Object.fromEntries(
      Object.entries(expected!).map(([key, row]) => [key, withCurrentInput(row, mode)])
    )
    expect(record).toEqual(swapped)
    expect(swapped, 'the scene paints the 0.24 input color somewhere').not.toEqual(expected)
  })
})
