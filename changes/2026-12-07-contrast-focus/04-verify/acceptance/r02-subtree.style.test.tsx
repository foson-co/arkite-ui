// contrast-focus round-02 — interaction with hover-signals rev 5: a theme
// applied to a subtree with applyTheme(theme, el) / applyDarkTheme(theme, el)
// writes --color-primary / -foreground / -hover-mix on that element, but
// --color-link, --color-ring, --color-input and the surfaces still resolve on
// :root. This records, per page theme × subtree theme × mode, what the
// subtree's link text, focus outline and input border paint, and asserts the
// contrast guarantees B gives (ring ≥ 3 on the surface it sits on, link ≥ 4.5,
// input ≥ 3). It also records whether the link follows the subtree's theme.
// The record is printed as one `[r02-subtree]` JSON line.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Button } from '../components/button'
import { Input } from '../components/input/Input'
import { Sidebar, SidebarContent, SidebarItem } from '../components/sidebar/Sidebar'
import { applyDarkTheme, applyTheme } from '../theme/apply-theme'
import { createTheme } from '../theme/create-theme'
import { themePresets, type ThemePreset } from '../theme/presets'
import { resetTheme } from '../theme/__fixtures__/theme-matrix'
import { resolveColor, type Rgb } from '../theme/__fixtures__/browser-color'
import { cssColor, outline, park, pressTab, ratio, surfaceAt, tabUntil } from './r01-lib'

afterEach(async () => {
  cleanup()
  resetTheme()
  await park()
})

const PAGES: Array<[string, ThemePreset]> = [
  ['default', themePresets.default],
  ['violet', themePresets.violet],
  ['ocean', themePresets.ocean],
]
const SUBS: Array<[string, ThemePreset]> = [
  ['#10b981', createTheme({ primary: '#10b981' })],
  ['#f59e0b', createTheme({ primary: '#f59e0b' })],
  ['#2563eb', createTheme({ primary: '#2563eb' })],
  ['violet', themePresets.violet],
  ['forest', themePresets.forest],
]

const hsl = (t: string) => cssColor(`hsl(${t})`)
const k = (c: Rgb) => c.join(',')

describe('subtree applyTheme(theme, el): link / ring / input inside the subtree', () => {
  it('page preset × subtree theme × light/dark', async () => {
    const rows: Record<string, unknown>[] = []
    const problems: string[] = []
    for (const [pageName, page] of PAGES)
      for (const [subName, sub] of SUBS)
        for (const mode of ['light', 'dark'] as const) {
          resetTheme()
          if (mode === 'dark') {
            document.documentElement.classList.add('dark')
            applyDarkTheme(page)
          } else applyTheme(page)
          render(
            <div className="bg-background p-4" data-testid="sub">
              <Button variant="link">Sub link</Button>
              <Button>Sub primary</Button>
              <Input aria-label="Sub input" placeholder="x" />
              <Sidebar>
                <SidebarContent>
                  <SidebarItem active>Sub active</SidebarItem>
                </SidebarContent>
              </Sidebar>
            </div>
          )
          const el = screen.getByTestId('sub')
          if (mode === 'dark') applyDarkTheme(sub, el)
          else applyTheme(sub, el)
          await new Promise((r) => requestAnimationFrame(() => r(null)))
          const pageT = page[mode]
          const subT = sub[mode]
          const link = screen.getByRole('button', { name: 'Sub link' })
          const linkRgb = resolveColor(getComputedStyle(link).color).rgb
          const side = screen.getByText('Sub active').closest('a,button') as HTMLElement
          const sideRgb = resolveColor(getComputedStyle(side).color).rgb
          const btn = screen.getByRole('button', { name: 'Sub primary' })
          await tabUntil(btn)
          await new Promise((r) => setTimeout(r, 250))
          const ringBtn = outline(btn)
          const input = screen.getByRole('textbox', { name: 'Sub input' })
          // unfocused border (AC-25); focused, Input paints border-primary under the ring
          const inputBorder = resolveColor(getComputedStyle(input).borderTopColor).rgb
          await tabUntil(input)
          await new Promise((r) => setTimeout(r, 250))
          const ringInput = outline(input)
          const bg = surfaceAt(el)
          const sideBg = surfaceAt(side)
          const row = {
            page: pageName,
            sub: subName,
            mode,
            linkPainted: k(linkRgb),
            linkIsPageLink: k(linkRgb) === k(hsl(pageT.link ?? pageT.primary)),
            linkIsSubLink: k(linkRgb) === k(hsl(subT.link ?? subT.primary)),
            linkContrast: +ratio(linkRgb, bg).toFixed(2),
            sidebarContrast: +ratio(sideRgb, sideBg).toFixed(2),
            ringIsPageRing: k(ringBtn.rgb) === k(hsl(pageT.ring)),
            ringIsSubRing: k(ringBtn.rgb) === k(hsl(subT.ring)),
            ringContrast: +ratio(ringBtn.rgb, bg).toFixed(2),
            inputRingContrast: +ratio(ringInput.rgb, bg).toFixed(2),
            inputBorderContrast: +ratio(inputBorder, bg).toFixed(2),
            primaryFill:
              k(resolveColor(getComputedStyle(btn).backgroundColor).rgb) === k(hsl(subT.primary)),
          }
          rows.push(row)
          const id = `${pageName} page / ${subName} subtree / ${mode}`
          if (row.linkContrast < 4.5) problems.push(`${id}: link ${row.linkContrast}`)
          if (row.sidebarContrast < 4.5) problems.push(`${id}: sidebar ${row.sidebarContrast}`)
          if (row.ringContrast < 3) problems.push(`${id}: ring ${row.ringContrast}`)
          if (row.inputRingContrast < 3) problems.push(`${id}: input ring ${row.inputRingContrast}`)
          if (row.inputBorderContrast < 3)
            problems.push(`${id}: input border ${row.inputBorderContrast}`)
          cleanup()
          await pressTab().catch(() => {})
        }
    console.info('[r02-subtree]', JSON.stringify(rows))
    expect(problems).toEqual([])
  }, 300_000)
})
