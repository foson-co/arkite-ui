import { useLayoutEffect, type CSSProperties, type ReactNode } from 'react'
import type { Meta, StoryFn } from '@storybook/react-vite'
import {
  applyDarkTheme,
  applyTheme,
  createTheme,
  defaultTheme,
  themePresets,
  type ThemePreset,
} from '../../theme'
import { Button, type ButtonVariant } from '../../components/button'

/**
 * Side-by-side rest and hover for the four hover-signal issues (#20, #17, #13,
 * #9), one story per theme. The "hover" column paints the hover class at rest
 * so a screenshot shows both; a real pointer gives the same color.
 */
const meta: Meta = {
  title: 'Foundation/Hover Signals',
  parameters: { layout: 'padded' },
}

export default meta

/**
 * Put a theme and mode on <html> for the story, and undo it afterwards.
 * `null` is the default theme. It is applied like any other: the global
 * decorator (.storybook/preview.ts) has already written the toolbar's theme
 * inline on <html> — the default light tokens in Storybook's default state —
 * and inline tokens beat the `.dark` rule, so toggling the class alone would
 * leave a "dark" story painting light.
 */
function useThemeOnPage(theme: ThemePreset | null, mode: 'light' | 'dark') {
  useLayoutEffect(() => {
    const root = document.documentElement
    const tokens = theme ?? defaultTheme
    root.classList.toggle('dark', mode === 'dark')
    if (mode === 'dark') applyDarkTheme(tokens)
    else applyTheme(tokens)
    return () => {
      root.classList.remove('dark')
      for (const name of Array.from(root.style)) {
        if (name.startsWith('--')) root.style.removeProperty(name)
      }
    }
  }, [theme, mode])
}

const hoverClass: Record<string, string> = {
  primary: 'bg-primary-hover',
  gradient: 'bg-primary-hover',
  secondary: 'bg-secondary-hover',
  outline: 'bg-secondary-hover text-secondary-foreground',
  ghost: 'bg-secondary-hover text-secondary-foreground',
}

function Pair({ variant, label }: { variant: ButtonVariant; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Button variant={variant}>{label}</Button>
      <Button variant={variant} className={hoverClass[variant]}>
        {label} (hover)
      </Button>
    </div>
  )
}

function Row({ issue, title, children }: { issue: string; title: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[12rem_1fr] items-center gap-4 border-b py-4">
      <div>
        <div className="text-sm font-medium">{issue}</div>
        <div className="text-muted-foreground text-xs">{title}</div>
      </div>
      <div className="flex flex-wrap items-center gap-6">{children}</div>
    </div>
  )
}

/**
 * A brand on a wrapper, written the way DESIGN.md recommends: the fill, its
 * text color, and the hover direction together. Without the foreground the
 * page's (dark text in dark mode) would sit on the blue; without the
 * direction a createTheme() dark mode that lightens would lighten the blue
 * under white text.
 */
const brandWrapper = {
  '--color-primary': '#2563eb',
  '--color-primary-foreground': 'white',
  '--color-primary-hover-mix': 'black',
} as CSSProperties

function Comparison({ theme, mode }: { theme: ThemePreset | null; mode: 'light' | 'dark' }) {
  useThemeOnPage(theme, mode)
  return (
    <div className="bg-background text-foreground p-4">
      <Row
        issue="#20"
        title="Brand color on a wrapper (--color-primary: #2563eb, white text, darkening hover)"
      >
        <div style={brandWrapper}>
          <Pair variant="primary" label="Save" />
        </div>
      </Row>
      <Row issue="#17" title="Primary button">
        <Pair variant="primary" label="Save" />
      </Row>
      <Row issue="#13" title="Secondary, outline, ghost">
        <Pair variant="secondary" label="Secondary" />
        <Pair variant="outline" label="Outline" />
        <Pair variant="ghost" label="Ghost" />
      </Row>
      <Row issue="#9" title='variant="gradient" (deprecated) next to primary'>
        <Pair variant="gradient" label="Gradient" />
        <Pair variant="primary" label="Primary" />
      </Row>
    </div>
  )
}

export const DefaultLight: StoryFn = () => <Comparison theme={null} mode="light" />
export const DefaultDark: StoryFn = () => <Comparison theme={null} mode="dark" />
export const Violet: StoryFn = () => <Comparison theme={themePresets.violet} mode="light" />
export const BrandDark: StoryFn = () => (
  <Comparison theme={createTheme({ primary: '#2563eb' })} mode="dark" />
)
BrandDark.storyName = "createTheme('#2563eb') dark"
