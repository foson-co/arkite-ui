import { useLayoutEffect, type CSSProperties } from 'react'
import type { Meta, StoryFn } from '@storybook/react-vite'
import { applyDarkTheme, applyTheme, themePresets, type ThemePresetName } from '../../theme'
import { Button } from '../../components/button'
import { Checkbox } from '../../components/checkbox'
import { Input } from '../../components/input'
import { Radio } from '../../components/radio'
import { SegmentedControl } from '../../components/segmented-control'
import { Toggle } from '../../components/toggle'

/**
 * Control borders before and after 0.25.0 (#11): the `input` token draws input
 * borders, unchecked Checkbox and Radio, the off Switch track, outline
 * buttons and the SegmentedControl frame. 0.25.0 moves it to 3:1 on
 * `background` and `card`. One story per preset and mode; the left column
 * paints the 0.24.0 value (by overriding `--color-input` on the column), the
 * right column the current one.
 */
const meta: Meta = {
  title: 'Foundation/Control Borders',
  parameters: { layout: 'padded' },
}

export default meta

/** `input` as shipped in 0.24.0, for the comparison column only. */
const INPUT_0_24: Record<ThemePresetName, { light: string; dark: string }> = {
  default: { light: '35 10% 80%', dark: '24 7% 25%' },
  violet: { light: '220 13% 91%', dark: '220 15% 22%' },
  neutral: { light: '220 13% 91%', dark: '220 15% 20%' },
  ocean: { light: '210 18% 90%', dark: '210 18% 20%' },
  forest: { light: '150 12% 90%', dark: '150 15% 20%' },
}

function useThemeOnPage(name: ThemePresetName, mode: 'light' | 'dark') {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', mode === 'dark')
    if (mode === 'dark') applyDarkTheme(themePresets[name])
    else applyTheme(themePresets[name])
    return () => {
      root.classList.remove('dark')
      for (const property of Array.from(root.style)) {
        if (property.startsWith('--')) root.style.removeProperty(property)
      }
    }
  }, [name, mode])
}

const SEGMENTS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

function Controls() {
  return (
    <div className="flex flex-col gap-3">
      <Input aria-label="Empty input" placeholder="Empty input" />
      <div className="flex items-center gap-6">
        <Checkbox label="Checkbox" />
        <Radio label="Radio" name="control-borders" />
        <Toggle aria-label="Switch" />
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline">Outline</Button>
        <SegmentedControl options={SEGMENTS} defaultValue="day" aria-label="Range" />
      </div>
    </div>
  )
}

function Column({ title, style }: { title: string; style?: CSSProperties }) {
  return (
    <div className="flex flex-col gap-3" style={style}>
      <p className="text-muted-foreground text-xs font-medium">{title}</p>
      <div className="bg-background rounded-md border p-4">
        <p className="text-muted-foreground mb-2 text-xs">on background</p>
        <Controls />
      </div>
      <div className="bg-card rounded-md border p-4">
        <p className="text-muted-foreground mb-2 text-xs">on card</p>
        <Controls />
      </div>
    </div>
  )
}

function Comparison({ name, mode }: { name: ThemePresetName; mode: 'light' | 'dark' }) {
  useThemeOnPage(name, mode)
  const before = INPUT_0_24[name][mode]
  const after = themePresets[name][mode].input
  return (
    <div className="bg-background text-foreground grid w-[760px] grid-cols-2 gap-6 p-4">
      <Column
        title={`0.24.0 — input ${before}`}
        style={{ '--color-input': `hsl(${before})` } as CSSProperties}
      />
      <Column title={`0.25.0 — input ${after}`} />
    </div>
  )
}

const story = (name: ThemePresetName, mode: 'light' | 'dark'): StoryFn => {
  const Story: StoryFn = () => <Comparison name={name} mode={mode} />
  Story.storyName = `${name} ${mode}`
  return Story
}

export const DefaultLight: StoryFn = story('default', 'light')
export const DefaultDark: StoryFn = story('default', 'dark')
export const VioletLight: StoryFn = story('violet', 'light')
export const VioletDark: StoryFn = story('violet', 'dark')
export const NeutralLight: StoryFn = story('neutral', 'light')
export const NeutralDark: StoryFn = story('neutral', 'dark')
export const OceanLight: StoryFn = story('ocean', 'light')
export const OceanDark: StoryFn = story('ocean', 'dark')
export const ForestLight: StoryFn = story('forest', 'light')
export const ForestDark: StoryFn = story('forest', 'dark')
