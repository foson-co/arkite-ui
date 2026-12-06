import { render, screen } from '@testing-library/react'
import { afterEach, describe, it, expect } from 'vitest'
import { contrastRatio, hslLuminance } from './contrast'
import {
  channelDistance,
  paintedBackground,
  resolveColor,
  tokenColor,
} from './__fixtures__/browser-color'
import {
  clickAndPark,
  readOutline,
  tabTo,
  whileHovered,
  withForcedColors,
} from './__fixtures__/interaction'
import {
  PRESET_CASES,
  SURFACES,
  SurfaceBlock,
  resetTheme,
  setTheme,
} from './__fixtures__/theme-matrix'

// Checks of the measuring tools in theme/__fixtures__ (interaction.ts,
// browser-color.ts, theme-matrix.tsx), not of any component. Every element
// below is a bare probe carrying the classes written in this file, so a red
// test here means the harness is wrong — real Tab no longer produces
// `:focus-visible`, Tailwind stopped compiling an `outline-*` variant, the
// contrast read from the browser drifted from the arithmetic in contrast.ts —
// and every focus, hover and forced-colors spec built on it would be measuring
// nothing.

// The focus recipe from the interaction-signals Design (3.1), spelled out so
// Tailwind compiles it from this file whether or not a component uses it yet.
const OUTSET =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-md px-3 py-1'
const TIGHT =
  'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring rounded-md px-3 py-1'

afterEach(() => {
  resetTheme()
})

describe('real keyboard focus', () => {
  it('Tab produces :focus-visible and a readable outline', async () => {
    render(
      <SurfaceBlock surface="background">
        <button className={OUTSET}>First</button>
        <button className={TIGHT}>Second</button>
      </SurfaceBlock>
    )
    const first = screen.getByRole('button', { name: 'First' })
    const second = screen.getByRole('button', { name: 'Second' })

    expect(readOutline(first).style).toBe('none')

    await tabTo(first)
    expect(first.matches(':focus-visible')).toBe(true)
    const outset = readOutline(first)
    expect(outset).toMatchObject({ style: 'solid', width: 2, offset: 2, alpha: 1 })
    // --ring of the default theme, light: hsl(30 70% 40%)
    expect(outset.color).toEqual([173, 102, 31])
    expect(outset.surface).toEqual([255, 255, 255])

    await tabTo(second)
    expect(readOutline(second)).toMatchObject({ style: 'solid', width: 2, offset: 0 })
    expect(readOutline(first).style).toBe('none')
  })

  it('a pointer click focuses a button without :focus-visible', async () => {
    render(<button className={OUTSET}>Clicked</button>)
    const button = screen.getByRole('button', { name: 'Clicked' })
    await clickAndPark(button)
    expect(document.activeElement).toBe(button)
    expect(button.matches(':focus-visible')).toBe(false)
    expect(readOutline(button).style).toBe('none')
  })

  it('a pointer click on a text input is :focus-visible', async () => {
    render(<input aria-label="Name" className={TIGHT} />)
    const input = screen.getByRole('textbox', { name: 'Name' })
    await clickAndPark(input)
    expect(input.matches(':focus-visible')).toBe(true)
    expect(readOutline(input)).toMatchObject({ style: 'solid', width: 2, offset: 0 })
  })

  it('reads the indicator from a sibling or an ancestor of a hidden input', async () => {
    render(
      <>
        <div>
          <input type="checkbox" aria-label="Peer" className="peer sr-only" />
          <span
            data-testid="peer-box"
            className="peer-focus-visible:outline-ring block h-4 w-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
          />
        </div>
        <label
          data-testid="within-box"
          className="has-[:focus-visible]:outline-ring block has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-0"
        >
          <input type="checkbox" aria-label="Within" className="sr-only" />
        </label>
      </>
    )
    await tabTo(screen.getByRole('checkbox', { name: 'Peer' }))
    expect(readOutline(screen.getByTestId('peer-box'))).toMatchObject({
      style: 'solid',
      width: 2,
      offset: 2,
    })
    await tabTo(screen.getByRole('checkbox', { name: 'Within' }))
    expect(readOutline(screen.getByTestId('within-box'))).toMatchObject({
      style: 'solid',
      width: 2,
      offset: 0,
    })
    expect(readOutline(screen.getByTestId('peer-box')).style).toBe('none')
  })

  it('reports a translucent 1px ring as the contrast a user gets', async () => {
    // What components draw today (`ring-ring/40 ring-1`), moved to `outline`
    // so it can be read: 40% ochre over white is 1.70:1, not the 4.46:1 of the
    // opaque token (Proposal, appendix A.1).
    render(
      <SurfaceBlock surface="background">
        <button className="focus-visible:outline-ring/40 focus-visible:outline-1">Faint</button>
      </SurfaceBlock>
    )
    const button = screen.getByRole('button', { name: 'Faint' })
    await tabTo(button)
    const outline = readOutline(button)
    expect(outline.width).toBe(1)
    expect(outline.alpha).toBeCloseTo(0.4, 2)
    expect(outline.contrast).toBeCloseTo(1.7, 1)
  })
})

describe('theme and surface matrix', () => {
  // 5 presets × 2 modes × 4 surfaces. The expected number comes from the
  // token values through contrast.ts; the measured one from the browser's
  // computed colors. They must agree, or one of the two paths is wrong.
  it.each(PRESET_CASES)('$id: measured outline contrast equals the arithmetic', async (themed) => {
    setTheme(themed)
    render(
      <>
        {SURFACES.map((surface) => (
          <SurfaceBlock key={surface} surface={surface}>
            <button className={OUTSET}>{surface}</button>
          </SurfaceBlock>
        ))}
      </>
    )
    for (const surface of SURFACES) {
      const button = screen.getByRole('button', { name: surface })
      await tabTo(button)
      const outline = readOutline(button)
      expect(outline.color, `${surface}: outline is --ring`).toEqual(tokenColor(themed.tokens.ring))
      expect(outline.surface, `${surface}: surface color`).toEqual(
        tokenColor(themed.tokens[surface])
      )
      const expected = contrastRatio(
        hslLuminance(themed.tokens.ring),
        hslLuminance(themed.tokens[surface])
      )
      // Rounding both colors to 8 bits moves the ratio by well under 1%.
      expect(Math.abs(outline.contrast / expected - 1), `${surface}: contrast`).toBeLessThan(0.01)
    }
  })

  it('resetTheme() returns to the stylesheet defaults', () => {
    setTheme(PRESET_CASES.find((c) => c.id === 'violet dark')!)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    resetTheme()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()).toBe(
      '24 10% 13%'
    )
  })
})

describe('real pointer hover', () => {
  it('reads the settled hover color and leaves the pointer parked', async () => {
    render(
      <button className="bg-primary hover:bg-primary-hover transition-colors duration-200">
        Hover
      </button>
    )
    const button = screen.getByRole('button', { name: 'Hover' })
    const rest = paintedBackground(button)
    expect(rest).toEqual([36, 32, 30])

    const hovered = await whileHovered(button, () => paintedBackground(button))
    expect(channelDistance(hovered, rest)).toBeGreaterThan(0)
    // The token, read where it is declared, is what the hovered button paints.
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--color-primary-hover)'
    document.body.appendChild(probe)
    const token = resolveColor(getComputedStyle(probe).backgroundColor).rgb
    probe.remove()
    expect(hovered).toEqual(token)

    expect(button.matches(':hover')).toBe(false)
    expect(paintedBackground(button)).toEqual(rest)
  })
})

describe('forced-colors emulation', () => {
  it('keeps an outline and drops a box-shadow ring', async () => {
    render(
      <>
        <button className={OUTSET}>Outline</button>
        <button className="focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none">
          Shadow
        </button>
      </>
    )
    const outlined = screen.getByRole('button', { name: 'Outline' })
    const shadowed = screen.getByRole('button', { name: 'Shadow' })

    await tabTo(shadowed)
    expect(getComputedStyle(shadowed).boxShadow).not.toBe('none')

    await withForcedColors(async () => {
      // The pattern components use today: no indicator at all in this mode.
      expect(getComputedStyle(shadowed).boxShadow).toBe('none')
      expect(readOutline(shadowed).style).toBe('none')

      await tabTo(outlined)
      expect(readOutline(outlined)).toMatchObject({ style: 'solid', width: 2, offset: 2 })
    })

    expect(matchMedia('(forced-colors: active)').matches).toBe(false)
  })
})
