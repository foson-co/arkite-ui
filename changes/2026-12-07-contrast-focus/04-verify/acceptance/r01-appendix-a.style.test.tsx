// contrast-focus round-01 independent verifier — Appendix A (#15):
// AC-01 (frame + colour = --ring), AC-02 (≥ 3:1 on the surface the frame lies
// on), AC-03 (offset per geometry; the four side midpoints read off a real
// screenshot), AC-05 (pointer click: no frame), AC-06 (forced colors), across
// the ten preset themes. Runs in Chromium (repo style-browser project) and
// WebKit (vitest.r01.config.ts).
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import {
  PRESET_CASES,
  resetTheme,
  setTheme,
  type Surface,
} from '../theme/__fixtures__/theme-matrix'
import { whileHovered, withForcedColors } from '../theme/__fixtures__/interaction'
import { useToastStore } from '../components/toast/toast-store'
import { CATALOG, ROW_SELECTED_SCENE, type Row } from './r01-catalog'
import {
  IS_WEBKIT,
  OFFSET,
  cssColor,
  describe as describeEl,
  effectiveOpacity,
  fourSides,
  isLibraryFrame,
  outline,
  over,
  park,
  ratio,
  settleAll,
  surfaceAt,
  tabUntil,
} from './r01-lib'
import { channelDistance, type Rgb } from '../theme/__fixtures__/browser-color'

afterEach(async () => {
  cleanup()
  useToastStore.getState().clearToasts()
  resetTheme()
  await park()
})

const WHITE: Rgb = [255, 255, 255]

async function mount(row: Row, surface: Surface) {
  await page.viewport(1000, 700)
  render(row.scene(surface))
  if (row.open) await row.open()
  await park()
  const target = row.target()
  if (!target) throw new Error(`row ${row.n}: target not found`)
  await tabUntil(target)
  return target
}

/** AC-01/AC-02 readings for the focused `target` in the current theme. */
function measure(row: Row, target: HTMLElement, label: string): string[] {
  const problems: string[] = []
  const o = outline(target)
  const expected = row.exception === 'image' ? WHITE : cssColor('hsl(var(--ring))')
  if (!isLibraryFrame(o)) problems.push(`${label}: not a library frame ${JSON.stringify(o)}`)
  if (channelDistance(o.rgb, expected) > 1)
    problems.push(`${label}: outline ${o.rgb} ≠ expected ${expected}`)
  if (row.exception === 'image') return problems // AC-07 measures the scrim
  const surface = row.geometry === 'inset' ? surfaceAt(target) : surfaceAt(target, { behind: true })
  const painted = over({ rgb: o.rgb, alpha: o.alpha * effectiveOpacity(target) }, surface)
  const c = ratio(painted, surface)
  if (c < 3)
    problems.push(
      `${label}: contrast ${c.toFixed(2)} on ${surface} (opacity ${effectiveOpacity(target)})`
    )
  return problems
}

describe.each(CATALOG)('Appendix A row $n — $file $what', (row) => {
  it.each(row.surfaces)('AC-01/02/03/06 on %s, ten themes', async (surface) => {
    const target = await mount(row, surface)
    const problems: string[] = []

    // AC-03: geometry and four visible sides (default light; geometry is theme-independent)
    const o = outline(target)
    expect(o.offset, `row ${row.n} offset`).toBe(OFFSET[row.geometry])
    const color = row.exception === 'image' ? WHITE : cssColor('hsl(var(--ring))')
    const sides = await fourSides(target, color)
    const hidden = sides.filter((s) => !s.ok)
    if (hidden.length) problems.push(`AC-03 sides not drawn: ${JSON.stringify(hidden)}`)

    // AC-01 / AC-02 across the ten themes; focus stays put while the theme changes
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      // transition-colors animates outline-color on a theme switch; read the settled value
      await settleAll()
      if (document.activeElement !== target) problems.push(`${themed.id}: focus moved`)
      problems.push(...measure(row, target, `${themed.id}`))
      if (row.geometry === 'inset' && row.insetStates?.includes('hover')) {
        await whileHovered(target, () => {
          problems.push(...measure(row, target, `${themed.id} hover`))
        })
      }
    }
    resetTheme()

    // AC-06: forced colors keeps a solid ≥ 2px outline
    await withForcedColors(() => {
      const f = outline(target)
      if (f.style !== 'solid' || f.width < 2)
        problems.push(`AC-06 forced-colors: ${JSON.stringify(f)}`)
    })

    expect(problems, describeEl(target)).toEqual([])
  })
})

describe('AC-02 inset: DataTable clickable row while selected (primary/5 on card)', () => {
  it('ten themes, ≥ 3:1 on the selected fill', async () => {
    render(ROW_SELECTED_SCENE('card'))
    await park()
    const row = document.querySelector('tr[aria-selected="true"], tr.bg-primary\\/5') as HTMLElement
    const tr =
      row ??
      (Array.from(document.querySelectorAll('tbody tr')).find((r) =>
        r.textContent?.includes('Alpha')
      ) as HTMLElement)
    await tabUntil(tr)
    const problems: string[] = []
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      await settleAll()
      const o = outline(tr)
      const fill = surfaceAt(tr)
      const c = ratio(o.rgb, fill)
      if (!isLibraryFrame(o) || c < 3) problems.push(`${themed.id}: ${c.toFixed(2)} on ${fill}`)
    }
    expect(problems).toEqual([])
  })
})

describe('AC-02 Toast buttons on the four soft surfaces and card', () => {
  it.each(['default', 'success', 'warning', 'destructive', 'info'] as const)(
    '%s toast: action and close ≥ 3:1, ten themes',
    async (variant) => {
      const { Toast } = await import('../components/toast/Toast')
      render(
        <Toast
          id="t"
          title="Saved"
          variant={variant}
          duration={0}
          onClose={() => {}}
          action={{ label: 'Undo', onClick: () => {} }}
        />
      )
      const problems: string[] = []
      for (const name of [/undo/i, /close/i]) {
        const target = Array.from(document.querySelectorAll('button')).find((b) =>
          name.test(b.textContent ?? '')
        )!
        await tabUntil(target)
        for (const themed of PRESET_CASES) {
          setTheme(themed)
          await settleAll()
          const o = outline(target)
          const surface = surfaceAt(target, { behind: true })
          const c = ratio(
            over({ rgb: o.rgb, alpha: o.alpha * effectiveOpacity(target) }, surface),
            surface
          )
          if (!isLibraryFrame(o) || c < 3)
            problems.push(`${variant} ${name} ${themed.id}: ${c.toFixed(2)}`)
        }
        resetTheme()
      }
      expect(problems).toEqual([])
    }
  )

  it.each(['default', 'success', 'warning', 'destructive', 'info'] as const)(
    '%s AnimatedToast: action and close ≥ 3:1, ten themes',
    async (variant) => {
      const { AnimatedToastContainer } = await import('../components/motion/AnimatedToast')
      const { showAnimatedToast } = await import('./r01-catalog')
      render(<AnimatedToastContainer />)
      showAnimatedToast(variant)
      await new Promise((r) => setTimeout(r, 400))
      const problems: string[] = []
      for (const name of [/undo/i, /close/i]) {
        const target = Array.from(document.querySelectorAll('button')).find((b) =>
          name.test(b.textContent ?? '')
        )!
        await tabUntil(target)
        for (const themed of PRESET_CASES) {
          setTheme(themed)
          await settleAll()
          const o = outline(target)
          const surface = surfaceAt(target, { behind: true })
          const c = ratio(
            over({ rgb: o.rgb, alpha: o.alpha * effectiveOpacity(target) }, surface),
            surface
          )
          if (!isLibraryFrame(o) || c < 3)
            problems.push(
              `${variant} ${name} ${themed.id}: ${c.toFixed(2)} op ${effectiveOpacity(target)}`
            )
        }
        resetTheme()
      }
      expect(problems).toEqual([])
    }
  )
})

describe('AC-05: pointer click on Appendix A buttons and links shows no frame', () => {
  const clickables = CATALOG.filter((r) => r.clickable)
  it.each(clickables)('row $n $what', async (row) => {
    render(row.scene(row.surfaces[0]))
    if (row.open) await row.open()
    await park()
    const target = row.target()
    // links would navigate: keep the frame from going anywhere
    const stop = (e: Event) => e.preventDefault()
    target.addEventListener('click', stop, { capture: false })
    await userEvent.click(target)
    await park()
    if (!target.isConnected || document.activeElement !== target) {
      // The click closed a popup or moved focus elsewhere (or WebKit does not
      // focus buttons on click): nothing focused to show a frame.
      return
    }
    expect(outline(target).style, IS_WEBKIT ? 'webkit' : 'chromium').toBe('none')
  })
})
