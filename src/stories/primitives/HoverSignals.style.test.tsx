import { cleanup, render } from '@testing-library/react'
import type { StoryFn } from '@storybook/react-vite'
import { afterEach, describe, expect, it } from 'vitest'
import { applyTheme, createTheme, defaultTheme, themePresets, type ThemeTokens } from '../../theme'
import { contrast, resolveColor } from '../../theme/__fixtures__/browser-color'
import { resetTheme } from '../../theme/__fixtures__/theme-matrix'
import { BrandDark, DefaultDark, DefaultLight, Violet } from './HoverSignals.stories'

// Verify round-01 FIX-2 (hover signals, AC-34): each "Foundation/Hover
// Signals" story must show its own theme and mode in Storybook's default
// state. The global decorator in .storybook/preview.ts has already written the
// default light tokens inline on <html> by the time the story renders; inline
// tokens beat the `.dark` rule, so a story that only toggles the class (as
// DefaultDark did) still paints light.

/** What .storybook/preview.ts does with the default globals (theme default, mode light). */
function decoratorDefaults(): void {
  document.documentElement.classList.remove('dark')
  applyTheme(themePresets.default)
}

/** `hsl(<channels>)` as the browser computes it for an element on this page. */
function resolvedOnPage(channels: string): string {
  const probe = document.createElement('div')
  probe.style.backgroundColor = `hsl(${channels})`
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).backgroundColor
  probe.remove()
  return computed
}

afterEach(() => {
  cleanup()
  resetTheme()
})

const stories: Array<{
  name: string
  story: StoryFn
  mode: 'light' | 'dark'
  tokens: ThemeTokens
}> = [
  { name: 'DefaultLight', story: DefaultLight, mode: 'light', tokens: defaultTheme.light },
  { name: 'DefaultDark', story: DefaultDark, mode: 'dark', tokens: defaultTheme.dark },
  { name: 'Violet', story: Violet, mode: 'light', tokens: themePresets.violet.light },
  {
    name: 'BrandDark',
    story: BrandDark,
    mode: 'dark',
    tokens: createTheme({ primary: '#2563eb' }).dark,
  },
]

describe('Foundation/Hover Signals stories show their own theme under the default globals', () => {
  it.each(stories)('$name paints its theme in $mode mode', ({ story, mode, tokens }) => {
    decoratorDefaults()
    const { container } = render(<>{story({}, {} as never)}</>)
    const html = document.documentElement
    expect(html.classList.contains('dark'), '<html> carries .dark').toBe(mode === 'dark')
    expect(getComputedStyle(html).getPropertyValue('--primary').trim(), '--primary').toBe(
      tokens.primary
    )
    const frame = container.firstElementChild as HTMLElement
    expect(frame.classList.contains('bg-background')).toBe(true)
    expect(getComputedStyle(frame).backgroundColor, 'story frame').toBe(
      resolvedOnPage(tokens.background)
    )
  })

  // Verify observation O-3: the #20 row's wrapper set only --color-primary,
  // so dark modes put the page's dark foreground on the blue.
  it.each(stories)('$name: the #20 brand row is readable at rest and in hover', ({ story }) => {
    decoratorDefaults()
    const { container } = render(<>{story({}, {} as never)}</>)
    const row = container.querySelector('.border-b') as HTMLElement
    const buttons = Array.from(row.querySelectorAll('button'))
    expect(buttons.map((button) => button.textContent)).toEqual(['Save', 'Save (hover)'])
    for (const button of buttons) {
      const style = getComputedStyle(button)
      expect(
        contrast(resolveColor(style.color).rgb, resolveColor(style.backgroundColor).rgb),
        `${button.textContent}: text on fill`
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('DefaultDark paints the default dark page color', () => {
    decoratorDefaults()
    const { container } = render(<>{DefaultDark({}, {} as never)}</>)
    expect(getComputedStyle(container.firstElementChild as HTMLElement).backgroundColor).toBe(
      'rgb(22, 20, 19)'
    )
  })
})
