// FIX-1 (round-01) impact model — EXPECTED TO FAIL on 2425b90.
// A theme delivered as CSS rules (themeToCSS / themeFileToCSS / `theme apply`)
// writes `.dark { --primary-hover-mix: … }`. In a light page, a nested `.dark`
// element picks up the dark mode's mix, while the painted primary and its
// foreground stay the light ones (--color-primary(-foreground) resolve on
// :root). The per-element re-declaration then mixes the LIGHT primary toward
// the DARK mode's direction. This test models that combination with
// contrast.ts for every createTheme() input and asserts AA, which the browser
// measurement (compare.mjs, AC-15 nested .dark) shows failing for #2563eb
// (4.08) and #4263EB (3.90).
// Run: copy to src/__verify_fix1__/ and `pnpm exec vitest run --project unit src/__verify_fix1__`.
import { describe, expect, it } from 'vitest'
import { createTheme } from '../theme/create-theme'
import { contrastRatio, hslLuminance, mixLuminance } from '../theme/contrast'

const HEX3 = Array.from({ length: 4096 }, (_, i) => '#' + i.toString(16).padStart(3, '0'))
const WHITE = '0 0% 100%'

describe('FIX-1: light page + nested .dark + CSS-delivered createTheme()', () => {
  it('primary-foreground on the hover inside the nested .dark stays >= 4.5 (and is no worse than v0.24.0)', () => {
    const regressions: string[] = [] // AA in v0.24.0 (darkened), below AA now
    let stillFailing = 0 // below AA in both (light-only inputs: nested .dark keeps darkening)
    for (const primary of [...HEX3, '#2563eb', '#4263EB']) {
      const t = createTheme({ primary })
      if (!('primary-hover-mix' in t.dark)) continue
      const fill = t.light.primary
      const fg = hslLuminance(t.light['primary-foreground'])
      const now = contrastRatio(
        fg,
        mixLuminance(fill, 0.88, t.dark['primary-hover-mix'] === WHITE ? 'white' : 'black')
      )
      const v024 = contrastRatio(fg, mixLuminance(fill, 0.88, 'black'))
      if (now < 4.5 && v024 >= 4.5)
        regressions.push(`${primary} ${v024.toFixed(2)} -> ${now.toFixed(2)}`)
      else if (now < 4.5) stillFailing++
    }
    console.log(
      `FIX-1 regressions: ${regressions.length}; e.g. ${regressions.slice(0, 5).join(', ')}; ` +
        `still failing (not a regression): ${stillFailing}`
    )
    expect(regressions).toEqual([])
  })
})
