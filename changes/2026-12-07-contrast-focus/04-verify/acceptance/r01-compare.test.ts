// contrast-focus round-01 verifier — base (2a75735 product files) vs candidate
// recordings from r01-walk.style.test.tsx: AC-35 (Appendix B frames unchanged
// in ten themes), AC-30 (primary button rest/hover), AC-37 (item hover fills),
// and the "現行行為" side of #15 (Appendix A stops were the browser outline).
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'

const DIR = resolve(
  __dirname,
  '../../changes/2026-12-07-contrast-focus/04-verify/acceptance/results'
)
// The walk writes walk-<tag>-<engine>.json; the committed copies are gzipped
// (each recording is ~2 MB, over the repo's large-file hook).
const load = (tag: string, engine: string) => {
  const p = join(DIR, `walk-${tag}-${engine}.json`)
  if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'))
  if (existsSync(`${p}.gz`)) return JSON.parse(gunzipSync(readFileSync(`${p}.gz`)).toString('utf8'))
  return null
}
interface Stop {
  seg: string
  i: number
  key: string
  active: { style: string }
  themes: Record<string, { activeStyle: string; ind: Record<string, unknown> | null }>
}

describe.each(['chromium', 'webkit'])('%s', (engine) => {
  const base = load('base', engine)
  const cand = load('cand', engine)
  it.runIf(base && cand)(
    'AC-35: every Appendix B stop has the same frame (style, width, offset, colour) in all ten themes',
    () => {
      const B = /^(buttons|fields|choices|nav)\|/
      const b = (base.stops as Stop[]).filter((s) => s.seg === 'page' && B.test(s.key))
      const c = (cand.stops as Stop[]).filter((s) => s.seg === 'page' && B.test(s.key))
      expect(c.map((s) => s.key)).toEqual(b.map((s) => s.key))
      const diffs: string[] = []
      b.forEach((s, i) => {
        for (const theme of Object.keys(s.themes)) {
          const x = JSON.stringify({ a: s.themes[theme].activeStyle, ind: s.themes[theme].ind })
          const y = JSON.stringify({
            a: c[i].themes[theme].activeStyle,
            ind: c[i].themes[theme].ind,
          })
          if (x !== y) diffs.push(`${s.key} ${theme}: ${x} → ${y}`)
        }
      })
      expect(diffs).toEqual([])
    }
  )

  it.runIf(base && cand)(
    'AC-30: primary button background and text, at rest and hovered, unchanged in ten themes',
    () => {
      expect(cand.extra.primaryButton).toEqual(base.extra.primaryButton)
    }
  )

  it.runIf(base && cand)(
    'AC-37: DropdownMenu / Combobox / CommandPalette hover fills unchanged in ten themes',
    () => {
      expect(cand.extra.itemHoverFills).toEqual(base.extra.itemHoverFills)
    }
  )

  it.runIf(base)(
    '現行行為 (base): Appendix A stops on the page were on the browser default outline (Chromium: auto)',
    () => {
      const A = (base.stops as Stop[]).filter((s) => s.seg === 'page' && /^A[\d.]+\|/.test(s.key))
      const auto = A.filter((s) => s.themes['default light'].activeStyle === 'auto')
      // recorded, not asserted to a number: printed into the round file
      // eslint-disable-next-line no-console
      console.log(
        `${engine} base: ${auto.length}/${A.length} Appendix A page stops on the browser outline`
      )
      if (engine === 'chromium') expect(auto.length).toBeGreaterThan(10)
    }
  )
})
