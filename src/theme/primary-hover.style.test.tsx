import { render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, it, expect } from 'vitest'
import { Button } from '../components/button'
import { applyTheme, themeToCSS } from './apply-theme'
import { hoverLuminance } from './contrast'
import { createTheme } from './create-theme'
import { defaultTheme, themePresets, type ThemePreset } from './presets'
import { themeFileToCSS } from './theme-file'
import {
  channelDistance,
  contrast,
  luminance,
  paintedBackground,
  resolveColor,
  type Rgb,
} from './__fixtures__/browser-color'
import { whileHovered } from './__fixtures__/interaction'
import {
  PRESET_CASES,
  brandCases,
  resetTheme,
  setTheme,
  type ThemeCase,
  type ThemeMode,
} from './__fixtures__/theme-matrix'

// The primary hover (interaction signals, D8): every theme darkens by mixing
// 12% black — exactly as the soot baseline did — except the default light
// theme, whose ink primary barely darkens and so mixes 12% white instead.
//
// "Exactly" is checked against the baseline declaration itself, resolved in
// the same page: a reference element painted with the @theme expression. If
// the @container override reached a case it must not, the button's computed
// string would differ from the reference's.

const DARKEN = 'color-mix(in oklab, var(--color-primary) 88%, black)'
const LIGHTEN = 'color-mix(in oklab, var(--color-primary) 88%, white)'

const extraStyles: HTMLStyleElement[] = []

function addStyle(css: string): void {
  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)
  extraStyles.push(style)
}

const portals: HTMLElement[] = []

/** An element straight under <body>, where a portal (Modal, Popover) mounts. */
function portalProbe(): HTMLElement {
  const probe = document.createElement('div')
  probe.className = 'bg-primary-hover'
  probe.style.cssText = 'width:4px;height:4px'
  document.body.appendChild(probe)
  portals.push(probe)
  return probe
}

// Only the settled hover color matters here, not the 200ms on the way to it.
// The style is scoped to this file's iframe and removed afterwards.
const noTransitions = document.createElement('style')
noTransitions.textContent = '*, *::before, *::after { transition: none !important; }'
beforeAll(() => {
  document.head.appendChild(noTransitions)
})
afterAll(() => {
  noTransitions.remove()
})

afterEach(() => {
  resetTheme()
  for (const style of extraStyles.splice(0)) style.remove()
  for (const probe of portals.splice(0)) probe.remove()
})

interface Reading {
  /** Computed background-color of the primary Button under the real pointer. */
  hover: string
  rest: Rgb
  foreground: Rgb
  /** `bg-primary-hover` deep inside the rendered tree. */
  deep: string
  /** `bg-primary-hover` on a direct child of <body>. */
  portal: string
  /** The @theme expression (darken), resolved on the same kind of element. */
  darken: string
  /** The override's expression (lighten), resolved likewise. */
  lighten: string
}

/** Render the button and probes, optionally inside a `dark` wrapper. */
async function read({ nestedDark = false } = {}): Promise<Reading> {
  render(
    <div className={nestedDark ? 'dark' : undefined}>
      <section>
        <div>
          <Button>Save</Button>
          <div data-testid="deep" className="bg-primary-hover" />
          <div data-testid="darken" style={{ backgroundColor: DARKEN }} />
          <div data-testid="lighten" style={{ backgroundColor: LIGHTEN }} />
        </div>
      </section>
    </div>
  )
  const portal = portalProbe()
  const button = screen.getByRole('button', { name: 'Save' })
  const bg = (element: Element) => getComputedStyle(element).backgroundColor
  const hover = await whileHovered(button, () => {
    const style = getComputedStyle(button)
    // AC-15 in passing: a solid fill, never an opacity change.
    expect(style.opacity).toBe('1')
    expect(resolveColor(style.backgroundColor).alpha).toBe(1)
    return style.backgroundColor
  })
  return {
    hover,
    rest: paintedBackground(button),
    foreground: resolveColor(getComputedStyle(button).color).rgb,
    deep: bg(screen.getByTestId('deep')),
    portal: bg(portal),
    darken: bg(screen.getByTestId('darken')),
    lighten: bg(screen.getByTestId('lighten')),
  }
}

function expectBaseline(reading: Reading): void {
  expect(reading.hover, 'button under the pointer').toBe(reading.darken)
  expect(reading.deep, 'bg-primary-hover, deep').toBe(reading.darken)
  expect(reading.portal, 'bg-primary-hover, child of <body>').toBe(reading.darken)
  expect(reading.darken).not.toBe(reading.lighten)
}

function expectLightened(reading: Reading): void {
  expect(reading.hover, 'button under the pointer').toBe(reading.lighten)
  expect(reading.deep, 'bg-primary-hover, deep').toBe(reading.lighten)
  expect(reading.portal, 'bg-primary-hover, child of <body>').toBe(reading.lighten)
}

/** Put a stylesheet-only theme on the page, the way `theme apply` output is used. */
function useStylesheetTheme(css: string, mode: ThemeMode): void {
  addStyle(css)
  if (mode === 'dark') document.documentElement.classList.add('dark')
}

describe('default light: the primary hover lightens', () => {
  const expected: Rgb = [59, 55, 52]

  async function expectSootLight(reading: Reading) {
    expectLightened(reading)
    const hover = resolveColor(reading.hover).rgb
    expect(channelDistance(hover, expected), `hover ${hover}`).toBeLessThanOrEqual(1)
    expect(reading.rest).toEqual([36, 32, 30])
    const ratio = (luminance(hover) + 0.05) / (luminance(reading.rest) + 0.05)
    expect(ratio, 'hover / rest luminance').toBeGreaterThanOrEqual(1.3)
    expect(
      contrast(reading.foreground, hover),
      'primary-foreground on hover'
    ).toBeGreaterThanOrEqual(4.5)
  }

  it('with the stylesheet alone', async () => {
    await expectSootLight(await read())
  })

  it('with applyTheme(defaultTheme) on <html>', async () => {
    applyTheme(defaultTheme)
    await expectSootLight(await read())
  })

  it('also inside a nested .dark, whose fill is still the default light ink', async () => {
    // --color-primary resolves on :root (soot F-1), so the nested button keeps
    // the light fill; the hover follows that fill.
    const reading = await read({ nestedDark: true })
    expectLightened(reading)
    expect(reading.rest).toEqual([36, 32, 30])
  })
})

describe('every other theme: the primary hover is the baseline, verbatim', () => {
  const others: ThemeCase[] = [
    ...PRESET_CASES.filter((themed) => themed.id !== 'default light'),
    ...brandCases('#2563eb'),
    ...brandCases('#4263EB'),
    ...brandCases('#10b981'),
  ]

  it.each(others)('$id with applyTheme()', async (themed) => {
    setTheme(themed)
    expectBaseline(await read())
  })

  const stylesheetThemes: Array<[string, ThemePreset]> = [
    ...(['violet', 'neutral', 'ocean', 'forest'] as const).map(
      (name) => [name, themePresets[name]] as [string, ThemePreset]
    ),
    ...['#2563eb', '#4263EB', '#10b981'].map(
      (primary) => [primary, createTheme({ primary })] as [string, ThemePreset]
    ),
  ]
  const modes: ThemeMode[] = ['light', 'dark']
  const stylesheetCases = stylesheetThemes.flatMap(([id, theme]) =>
    modes.map((mode) => ({ id: `${id} ${mode}`, theme, mode }))
  )

  it.each(stylesheetCases)('$id from a themeToCSS() :root rule', async ({ theme, mode }) => {
    useStylesheetTheme(themeToCSS(theme), mode)
    expectBaseline(await read())
  })

  it.each(stylesheetCases.filter(({ id }) => id.startsWith('#')))(
    '$id from themeFileToCSS() (CLI theme apply)',
    async ({ id, mode }) => {
      useStylesheetTheme(themeFileToCSS({ primary: id.split(' ')[0] }), mode)
      expectBaseline(await read())
    }
  )

  it('nested .dark under the default dark theme', async () => {
    document.documentElement.classList.add('dark')
    expectBaseline(await read({ nestedDark: true }))
  })

  it('nested .dark under applyTheme(violet)', async () => {
    applyTheme(themePresets.violet)
    expectBaseline(await read({ nestedDark: true }))
  })

  it('nested .dark under a themeToCSS(violet) rule', async () => {
    useStylesheetTheme(themeToCSS(themePresets.violet), 'light')
    expectBaseline(await read({ nestedDark: true }))
  })

  it('a primary that is the same color written differently keeps the darkening', async () => {
    // The condition compares tokens; the safe direction is the baseline.
    addStyle(':root { --primary: 24deg 10% 13%; }')
    expectBaseline(await read())
  })
})

describe('a consumer override of --color-primary-hover on :root wins (AC-16)', () => {
  const override = ':root { --color-primary-hover: rgb(1, 2, 3); }'

  it('in the default light theme', async () => {
    addStyle(override)
    const reading = await read()
    expect(reading.hover).toBe('rgb(1, 2, 3)')
    expect(reading.deep).toBe('rgb(1, 2, 3)')
    expect(reading.portal).toBe('rgb(1, 2, 3)')
  })

  it('in the violet theme', async () => {
    applyTheme(themePresets.violet)
    addStyle(override)
    const reading = await read()
    expect(reading.hover).toBe('rgb(1, 2, 3)')
    expect(reading.portal).toBe('rgb(1, 2, 3)')
  })

  const overrideCases = [
    { where: 'in the default light theme', brand: '' },
    {
      where: 'with a brand color on --color-primary',
      brand: ':root { --color-primary: #2563eb; }',
    },
  ]

  /** `bg` resolved on an element under <body>, the way the override's value is. */
  function resolvedOnPage(bg: string): string {
    const probe = portalProbe()
    probe.style.backgroundColor = bg
    return getComputedStyle(probe).backgroundColor
  }

  it.each(overrideCases)(
    'a value other than the default darkening (85 percent) wins $where',
    async ({ brand }) => {
      const custom = 'color-mix(in oklab, var(--color-primary) 85%, black)'
      addStyle(`${brand} :root { --color-primary-hover: ${custom}; }`)
      const reading = await read()
      const expected = resolvedOnPage(custom)
      expect(expected).not.toBe(reading.darken)
      expect(expected).not.toBe(reading.lighten)
      expect(reading.hover).toBe(expected)
      expect(reading.deep).toBe(expected)
      expect(reading.portal).toBe(expected)
    }
  )

  // Known limitation (revision 4, GitHub #18): the probe compares colors, so an
  // override that resolves to the library's own darkening cannot be told apart
  // from no override, and the default light theme still lightens. A fix for
  // #18 should flip these to expectBaseline() deliberately.
  it.each(overrideCases)(
    'known limitation (#18): an override equal to the default darkening is not detected and stays lightened $where',
    async ({ brand }) => {
      addStyle(`${brand} :root { --color-primary-hover: ${DARKEN}; }`)
      expectLightened(await read())
    }
  )
})

// The documented remedy for a brand color set straight on --color-primary
// (Tailwind's `@theme { --color-primary: … }` lands on :root the same way):
// also set --primary to that color's HSL channels. Condition one then fails,
// so the hover is the usual darkening and white text keeps AA.
describe('a brand color on --color-primary with --primary set too keeps the darkening', () => {
  it.each([
    { name: 'its HSL channels', channels: '221 83% 53%' },
    { name: 'any non-default value', channels: '0 0% 0%' },
  ])('#2563eb with --primary set to $name', async ({ channels }) => {
    addStyle(`:root { --color-primary: #2563eb; --primary: ${channels}; }`)
    const reading = await read()
    expectBaseline(reading)
    expect(reading.rest).toEqual([37, 99, 235])
    const hover = resolveColor(reading.hover).rgb
    expect(
      contrast(reading.foreground, hover),
      'primary-foreground on hover'
    ).toBeGreaterThanOrEqual(4.5)
  })
})

describe('the destructive hover is untouched', () => {
  it.each([
    { id: 'default light', theme: defaultTheme, mode: 'light' as const },
    { id: 'default dark', theme: defaultTheme, mode: 'dark' as const },
  ])('$id', async (themed) => {
    setTheme(themed)
    render(
      <>
        <Button variant="destructive">Delete</Button>
        <div
          data-testid="darken"
          style={{ backgroundColor: 'color-mix(in oklab, var(--color-destructive) 88%, black)' }}
        />
      </>
    )
    const button = screen.getByRole('button', { name: 'Delete' })
    const hover = await whileHovered(button, () => {
      expect(getComputedStyle(button).opacity).toBe('1')
      return getComputedStyle(button).backgroundColor
    })
    expect(hover).toBe(getComputedStyle(screen.getByTestId('darken')).backgroundColor)
  })
})

describe('contrast.ts agrees with the browser (AC-18)', () => {
  it.each(PRESET_CASES)('$id', async (themed) => {
    setTheme(themed)
    const reading = await read()
    const painted = luminance(resolveColor(reading.hover).rgb)
    expect(Math.abs(painted - hoverLuminance(themed.tokens.primary))).toBeLessThanOrEqual(0.005)
  })
})
