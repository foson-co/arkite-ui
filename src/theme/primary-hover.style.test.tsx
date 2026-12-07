import { render, screen } from '@testing-library/react'
import type { CSSProperties } from 'react'
import { afterAll, afterEach, beforeAll, describe, it, expect } from 'vitest'
import { Button } from '../components/button'
import { applyDarkTheme, applyTheme, themeToCSS } from './apply-theme'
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
// Hover signals: createTheme() modes that need it mix white (#17), and the
// hover is recalculated for a brand color set inside <body> (#20).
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

/** `bg` resolved on an element under <body>, the way the override's value is. */
function resolvedOnPage(bg: string): string {
  const probe = portalProbe()
  probe.style.backgroundColor = bg
  return getComputedStyle(probe).backgroundColor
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

/**
 * Render the button and probes, optionally inside a `dark` wrapper, and
 * optionally into a given container (a child of <body>, like an app's #root).
 */
async function read({
  nestedDark = false,
  container,
}: { nestedDark?: boolean; container?: HTMLElement } = {}): Promise<Reading> {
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
    </div>,
    { container }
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

/** createTheme() themes whose dark mode lightens its hover (#17, AC-15). */
const LIGHTENED_BY_17 = ['#2563eb dark', '#4263EB dark']

describe('every other theme: the primary hover is the baseline, verbatim', () => {
  const others: ThemeCase[] = [
    ...PRESET_CASES.filter((themed) => themed.id !== 'default light'),
    ...brandCases('#2563eb'),
    ...brandCases('#4263EB'),
    ...brandCases('#10b981'),
  ].filter((themed) => !LIGHTENED_BY_17.includes(themed.id))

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
  const stylesheetCases = stylesheetThemes
    .flatMap(([id, theme]) => modes.map((mode) => ({ id: `${id} ${mode}`, theme, mode })))
    .filter(({ id }) => !LIGHTENED_BY_17.includes(id))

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
})

it('the default ink written differently (24deg 10% 13%) still lightens: the painted color is compared', async () => {
  // Hover signals (#20): the queries compare the painted primary with the ink,
  // no longer the --primary token (0.24.0 darkened here).
  addStyle(':root { --primary: 24deg 10% 13%; }')
  expectLightened(await read())
})

// #17: in dark mode createTheme('#2563eb') and createTheme('#4263EB') get a
// black foreground that drops below AA on the darkened hover, so the theme
// carries primary-hover-mix: 0 0% 100% and the hover lightens instead.
describe('createTheme() dark modes that lighten their hover (#17)', () => {
  const ways: Array<[string, (primary: string) => void]> = [
    ['applyDarkTheme()', (primary) => setTheme({ theme: createTheme({ primary }), mode: 'dark' })],
    [
      'a themeToCSS() :root rule',
      (primary) => useStylesheetTheme(themeToCSS(createTheme({ primary })), 'dark'),
    ],
    [
      'themeFileToCSS() (CLI theme apply)',
      (primary) => useStylesheetTheme(themeFileToCSS({ primary }), 'dark'),
    ],
  ]
  const cases = ['#2563eb', '#4263EB'].flatMap((primary) =>
    ways.map(([how, apply]) => ({ id: `${primary} dark with ${how}`, primary, apply }))
  )

  it.each(cases)('$id', async ({ apply, primary }) => {
    apply(primary)
    const reading = await read()
    expectLightened(reading)
    const hover = resolveColor(reading.hover).rgb
    expect(
      contrast(reading.foreground, hover),
      'primary-foreground on hover'
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('switching back to a theme without the key drops the lightening', async () => {
    setTheme({ theme: createTheme({ primary: '#2563eb' }), mode: 'dark' })
    applyDarkTheme(themePresets.violet)
    expect(document.documentElement.style.getPropertyValue('--primary-hover-mix')).toBe('')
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

  // With a brand on --color-primary the painted primary is not the default
  // ink, so the lightening never applies (revision 5, #18) and an override
  // equal to the default darkening is simply the darkening.
  it('an override equal to the default darkening, with a brand color on --color-primary, is the darkening', async () => {
    addStyle(`:root { --color-primary: #2563eb; --color-primary-hover: ${DARKEN}; }`)
    const reading = await read()
    expectBaseline(reading)
    expect(reading.rest).toEqual([37, 99, 235])
  })

  // Known limitation (revision 5, narrowed from #18): the probe compares
  // colors, so on the default ink an override that resolves to the library's
  // own darkening cannot be told apart from no override, and stays lightened.
  it('known limitation: on the default ink, an override equal to the default darkening is not detected and stays lightened', async () => {
    addStyle(`:root { --color-primary-hover: ${DARKEN}; }`)
    expectLightened(await read())
  })
})

// A brand color set on --color-primary, wherever the consumer writes it, keeps
// the darkening (revision 5, F-3 / #18): the condition compares the painted
// primary, not the --primary variable, so it holds even where the library's
// own unlayered `:root { --primary }` wins. `@layer theme` is where Tailwind's
// `@theme { --color-primary: … }` lands; a style placed before the library
// stylesheet loses every unlayered tie to it.
describe('a brand color set on --color-primary keeps the darkening', () => {
  const brand = '--color-primary: #2563eb;'
  const both = `${brand} --primary: 221 83% 53%;`

  it.each([
    { where: 'on :root', css: `:root { ${brand} }` },
    { where: 'in @layer theme (Tailwind @theme)', css: `@layer theme { :root { ${brand} } }` },
    { where: 'in @layer base', css: `@layer base { :root { ${brand} } }` },
    { where: 'before the library stylesheet', css: `:root { ${brand} }`, before: true },
    { where: 'on :root with --primary too', css: `:root { ${both} }` },
    { where: 'on :root with any other --primary', css: `:root { ${brand} --primary: 0 0% 0%; }` },
    {
      where: 'with --primary too, both in @layer theme',
      css: `@layer theme { :root { ${both} } }`,
    },
    { where: 'with --primary too, both in @layer base', css: `@layer base { :root { ${both} } }` },
    {
      where: 'with --primary too, before the library stylesheet',
      css: `:root { ${both} }`,
      before: true,
    },
    {
      where: 'with --primary set to the default ink channels',
      css: `:root { ${brand} --primary: 24 10% 13%; }`,
    },
  ])('#2563eb $where', async ({ css, before }) => {
    addStyle(css)
    if (before) document.head.prepend(extraStyles[extraStyles.length - 1])
    const reading = await read()
    expectBaseline(reading)
    expect(reading.rest).toEqual([37, 99, 235])
    const hover = resolveColor(reading.hover).rgb
    expect(
      contrast(reading.foreground, hover),
      'primary-foreground on hover'
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('on <body>: the hover computed on :root stays the darkened ink, never a lightened brand', async () => {
    // As in the soot baseline, --color-primary-hover resolves on :root, so a
    // brand on <body> does not reach the hover. The probe sits on <body> and
    // sees the brand, so the lightening does not apply either.
    addStyle('body { --color-primary: #2563eb; }')
    const reading = await read()
    const darkenedInk = resolvedOnPage('color-mix(in oklab, hsl(24 10% 13%) 88%, black)')
    expect(reading.rest).toEqual([37, 99, 235])
    expect(reading.hover).toBe(darkenedInk)
    expect(reading.portal).toBe(darkenedInk)
  })

  it("the default ink's own sRGB (#24201d) is a brand, not the default", async () => {
    // hsl(24 10% 13%) is not an 8-bit color; the nearest hex paints a
    // different color, so it keeps the baseline.
    addStyle(':root { --color-primary: #24201d; }')
    const reading = await read()
    expectBaseline(reading)
    expect(reading.rest).toEqual([36, 32, 29])
  })
})

// Hover signals (#20; F-4 of 0.24.0 fixed): a brand color set on
// --color-primary of an element inside <body> gets a hover computed from that
// brand on every descendant. 0.24.0 showed the brand *lightened* (white text
// 3.83:1) under an app's #root.
describe('a brand color on an element inside <body> (#20)', () => {
  /** A child of <body>, like an app's #root, carrying `css` from a <style>. */
  function scope(id: string, css: string): HTMLElement {
    const element = document.createElement('div')
    element.id = id
    document.body.appendChild(element)
    portals.push(element)
    addStyle(css)
    return element
  }
  const darkenedInk = () => resolvedOnPage('color-mix(in oklab, hsl(24 10% 13%) 88%, black)')

  it('#root { --color-primary: #2563eb }: descendants darken the brand, white text at AA', async () => {
    const root = scope('root', '#root { --color-primary: #2563eb; }')
    const reading = await read({ container: root })
    expect(reading.rest).toEqual([37, 99, 235])
    expect(reading.hover, 'button under the pointer').toBe(reading.darken)
    expect(reading.deep, 'bg-primary-hover, deep').toBe(reading.darken)
    const hover = resolveColor(reading.hover).rgb
    expect(
      contrast(reading.foreground, hover),
      'primary-foreground on hover'
    ).toBeGreaterThanOrEqual(4.5)
    expect(reading.hover).not.toBe(darkenedInk())
    // Outside #root the page is still the default ink, lightened.
    expect(reading.portal, 'bg-primary-hover, another child of <body>').toBe(
      resolvedOnPage(LIGHTEN)
    )
  })

  it('also with --primary and --color-primary: hsl(var(--primary)) on the scope', async () => {
    const root = scope(
      'root',
      '#root { --primary: 221 83% 53%; --color-primary: hsl(var(--primary)); }'
    )
    const reading = await read({ container: root })
    expect(reading.hover).toBe(reading.darken)
    expect(reading.deep).toBe(reading.darken)
  })

  it('nested scopes each get their own brand; the portal keeps the :root brand', async () => {
    const root = scope(
      'root',
      ':root { --color-primary: #2563eb; } #root { --color-primary: #10b981; } .section { --color-primary: #dc2626; }'
    )
    const section = document.createElement('div')
    section.className = 'section'
    root.appendChild(section)
    const reading = await read({ container: section })
    expect(reading.hover).toBe(resolvedOnPage('color-mix(in oklab, #dc2626 88%, black)'))
    expect(reading.portal).toBe(resolvedOnPage('color-mix(in oklab, #2563eb 88%, black)'))
    const inRoot = document.createElement('div')
    inRoot.className = 'bg-primary-hover'
    root.appendChild(inRoot)
    expect(getComputedStyle(inRoot).backgroundColor).toBe(
      resolvedOnPage('color-mix(in oklab, #10b981 88%, black)')
    )
  })

  it('a scope painting the default ink lightens, like the page', async () => {
    const root = scope('root', '#root { --color-primary: hsl(24 10% 13%); }')
    expectLightened(await read({ container: root }))
  })

  it('a subtree brand under a theme that sets primary-hover-mix mixes toward it', async () => {
    setTheme({ theme: createTheme({ primary: '#2563eb' }), mode: 'dark' })
    const root = scope('root', '#root { --color-primary: #10b981; }')
    const reading = await read({ container: root })
    expect(reading.hover).toBe(resolvedOnPage('color-mix(in oklab, #10b981 88%, white)'))
  })
})

describe('where the consumer overrides --color-primary-hover (#20)', () => {
  const override = 'rgb(200, 30, 30)'

  it('on <body>: wins for everything inside, the default light theme included', async () => {
    addStyle(`body { --color-primary-hover: ${override}; }`)
    const reading = await read()
    expect(reading.hover).toBe(override)
    expect(reading.deep).toBe(override)
    expect(reading.portal).toBe(override)
  })

  it('on #root: wins inside #root only', async () => {
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
    portals.push(root)
    addStyle(`#root { --color-primary-hover: ${override}; }`)
    const reading = await read({ container: root })
    expect(reading.hover).toBe(override)
    expect(reading.deep).toBe(override)
    expect(reading.portal).toBe(resolvedOnPage(LIGHTEN))
  })

  it('on :root: wins under a subtree brand too', async () => {
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
    portals.push(root)
    addStyle(`:root { --color-primary-hover: ${override}; } #root { --color-primary: #2563eb; }`)
    const reading = await read({ container: root })
    expect(reading.hover).toBe(override)
    expect(reading.deep).toBe(override)
  })
})

// Known limitation (hover signals, AC-09): the direction comes from the
// parent. A brand color set on the element that paints the hover — here the
// Button itself — is seen by its children, not by it, so in the default light
// theme that Button's hover is the brand *lightened*. The docs say to set the
// brand on a wrapper. This asserts today's behaviour so that a future fix
// flips it on purpose.
describe('known limitation: a brand color on the hovered element itself', () => {
  it('<Button style={{ --color-primary: #2563eb }}> in the default light theme lightens the brand', async () => {
    render(
      <div>
        <Button style={{ '--color-primary': '#2563eb' } as CSSProperties}>Brand</Button>
      </div>
    )
    const button = screen.getByRole('button', { name: 'Brand' })
    const hover = await whileHovered(button, () => getComputedStyle(button).backgroundColor)
    expect(channelDistance(resolveColor(hover).rgb, [64, 120, 240]), hover).toBeLessThanOrEqual(1)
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

describe('contrast.ts agrees with the browser', () => {
  it.each([...PRESET_CASES, ...brandCases('#2563eb'), ...brandCases('#10b981')])(
    '$id',
    async (themed) => {
      setTheme(themed)
      const reading = await read()
      const painted = luminance(resolveColor(reading.hover).rgb)
      const computed = hoverLuminance(themed.tokens.primary, themed.tokens['primary-hover-mix'])
      expect(Math.abs(painted - computed)).toBeLessThanOrEqual(0.005)
    }
  )
})
