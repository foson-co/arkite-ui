import type { HTMLAttributes } from 'react'
import { applyDarkTheme, applyTheme } from '../apply-theme'
import { createTheme } from '../create-theme'
import { themePresets, type ThemePreset, type ThemePresetName, type ThemeTokens } from '../presets'

export type ThemeMode = 'light' | 'dark'

export const THEME_MODES: readonly ThemeMode[] = ['light', 'dark']

/** The four surfaces a focus outline is guaranteed against (Proposal, "四種底色"). */
export const SURFACES = ['background', 'card', 'muted', 'secondary'] as const
export type Surface = (typeof SURFACES)[number]

export interface ThemeCase {
  /** `"violet dark"`, `"#2563eb light"` — use as the test title. */
  id: string
  theme: ThemePreset
  mode: ThemeMode
  /** The tokens in effect for this case. */
  tokens: ThemeTokens
}

function cases(label: string, theme: ThemePreset): ThemeCase[] {
  return THEME_MODES.map((mode) => ({ id: `${label} ${mode}`, theme, mode, tokens: theme[mode] }))
}

/** The five built-in presets × light and dark — ten cases. */
export const PRESET_CASES: ThemeCase[] = (Object.keys(themePresets) as ThemePresetName[]).flatMap(
  (name) => cases(name, themePresets[name])
)

/** `createTheme({ primary })` × light and dark. */
export function brandCases(primary: string): ThemeCase[] {
  return cases(primary, createTheme({ primary }))
}

const root = () => document.documentElement

/**
 * Test helper (`style-browser` only): put a theme and a mode on `<html>`, the
 * way a consumer does — `applyTheme()` for the tokens, the `dark` class for
 * the mode.
 *
 * It has to be `<html>`: `--color-*` and `--radius-*` are declared on `:root`
 * and resolve their `var()` there, so a theme applied to a wrapper `<div>`
 * changes the raw tokens for that subtree and leaves every `--color-*` but
 * the three `applyTheme()` writes there (`--color-primary`,
 * `--color-primary-foreground`, `--color-primary-hover-mix`) painting the
 * root's colors.
 *
 * Always pair with `resetTheme()` in `afterEach`.
 */
export function setTheme({ theme, mode }: Pick<ThemeCase, 'theme' | 'mode'>): void {
  resetTheme()
  if (mode === 'dark') {
    root().classList.add('dark')
    applyDarkTheme(theme)
  } else {
    applyTheme(theme)
  }
}

/** Undo `setTheme()`: back to the stylesheet's own `:root`, light. */
export function resetTheme(): void {
  const { style, classList } = root()
  classList.remove('dark')
  for (const name of Array.from(style)) {
    if (name.startsWith('--')) style.removeProperty(name)
  }
}

/**
 * Test helper: a block painted in one of the four surface tokens, with room
 * around its children so an outline offset by 2px lands on the surface and
 * not on whatever is outside it.
 */
export function SurfaceBlock({
  surface,
  style,
  ...props
}: HTMLAttributes<HTMLDivElement> & { surface: Surface }) {
  return (
    <div
      data-surface={surface}
      style={{ backgroundColor: `hsl(var(--${surface}))`, padding: 24, ...style }}
      {...props}
    />
  )
}
