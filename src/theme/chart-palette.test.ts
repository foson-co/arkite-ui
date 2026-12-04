import { describe, it, expect } from 'vitest'
import { contrastRatio, hslLuminance } from './contrast'
import { cssVars, hslToRgb, readStylesheet } from './__fixtures__/css-vars'

/**
 * The chart palette is not part of `ThemeTokens`, so no preset test sees it.
 * It still has to work as a palette: five series a reader can tell apart, a
 * first series that is not mistaken for "warning" or "error", and marks that
 * stand out from the surface they are drawn on.
 *
 * "Tell apart" is measured as CIEDE2000 (ΔE00), the perceptual color
 * difference; WCAG contrast only compares lightness and cannot see that an
 * ochre and an amber of similar lightness are nearly the same color.
 */

type Lab = [number, number, number]

/** sRGB (0..1, gamma-encoded) → CIE L*a*b*, D65 white point. */
function rgbToLab([r, g, b]: [number, number, number]): Lab {
  const lin = [r, g, b].map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  const x = (0.4124564 * lin[0] + 0.3575761 * lin[1] + 0.1804375 * lin[2]) / 0.95047
  const y = 0.2126729 * lin[0] + 0.7151522 * lin[1] + 0.072175 * lin[2]
  const z = (0.0193339 * lin[0] + 0.119192 * lin[1] + 0.9503041 * lin[2]) / 1.08883
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 / 116) * t + 16 / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}

/** CIEDE2000 color difference (Sharma, Wu & Dalal 2005), kL = kC = kH = 1. */
function deltaE00([L1, a1, b1]: Lab, [L2, a2, b2]: Lab): number {
  const rad = Math.PI / 180
  const meanC = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2
  const G = 0.5 * (1 - Math.sqrt(meanC ** 7 / (meanC ** 7 + 25 ** 7)))
  const a1p = (1 + G) * a1
  const a2p = (1 + G) * a2
  const C1p = Math.hypot(a1p, b1)
  const C2p = Math.hypot(a2p, b2)
  const hue = (b: number, a: number) =>
    b === 0 && a === 0 ? 0 : (Math.atan2(b, a) / rad + 360) % 360
  const h1p = hue(b1, a1p)
  const h2p = hue(b2, a2p)

  const dLp = L2 - L1
  const dCp = C2p - C1p
  let dhp = 0
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p
    if (dhp > 180) dhp -= 360
    else if (dhp < -180) dhp += 360
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad)

  const Lp = (L1 + L2) / 2
  const Cp = (C1p + C2p) / 2
  let hp = h1p + h2p
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hp = (h1p + h2p) / 2
    else hp = h1p + h2p < 360 ? (h1p + h2p + 360) / 2 : (h1p + h2p - 360) / 2
  }

  const T =
    1 -
    0.17 * Math.cos((hp - 30) * rad) +
    0.24 * Math.cos(2 * hp * rad) +
    0.32 * Math.cos((3 * hp + 6) * rad) -
    0.2 * Math.cos((4 * hp - 63) * rad)
  const SL = 1 + (0.015 * (Lp - 50) ** 2) / Math.sqrt(20 + (Lp - 50) ** 2)
  const SC = 1 + 0.045 * Cp
  const SH = 1 + 0.015 * Cp * T
  const RC = 2 * Math.sqrt(Cp ** 7 / (Cp ** 7 + 25 ** 7))
  const RT = -Math.sin(2 * (30 * Math.exp(-(((hp - 275) / 25) ** 2))) * rad) * RC

  return Math.sqrt(
    (dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH)
  )
}

const difference = (a: string, b: string) => deltaE00(rgbToLab(hslToRgb(a)), rgbToLab(hslToRgb(b)))

/** Below this two colors start to read as "the same series" at chart sizes. */
const MIN_DELTA_E = 15
/** WCAG 1.4.11: graphical objects need 3:1 against what they sit on. */
const WCAG_NON_TEXT = 3

describe('ΔE00 implementation', () => {
  // Reference pairs from the published CIEDE2000 test data (Sharma et al.,
  // table 1), chosen to cover the hue-rotation term, a near-neutral pair
  // either side of the hue wrap, and a large difference.
  it.each([
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, 2.5, 0], [50, 0, -2.5], 4.3065],
    [[50, 2.5, 0], [73, 25, -18], 27.1492],
    [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
  ] as Array<[Lab, Lab, number]>)('matches the reference value for %j vs %j', (a, b, expected) => {
    expect(deltaE00(a, b)).toBeCloseTo(expected, 4)
    expect(deltaE00(b, a)).toBeCloseTo(expected, 4)
  })
})

describe('default theme: chart palette', () => {
  const css = readStylesheet()

  for (const [mode, selector] of [
    ['light', ':root'],
    ['dark', '.dark'],
  ] as const) {
    const vars = cssVars(css, selector)
    const charts = [1, 2, 3, 4, 5].map((n) => [`chart-${n}`, vars[`chart-${n}`]] as const)

    it(`${mode}: any two series are at least ΔE00 ${MIN_DELTA_E} apart`, () => {
      for (let i = 0; i < charts.length; i++) {
        for (let j = i + 1; j < charts.length; j++) {
          const [nameA, a] = charts[i]
          const [nameB, b] = charts[j]
          const delta = difference(a, b)
          expect(
            delta,
            `${mode} ${nameA} (${a}) vs ${nameB} (${b}) = ΔE00 ${delta.toFixed(1)}`
          ).toBeGreaterThanOrEqual(MIN_DELTA_E)
        }
      }
    })

    // The first series is ochre. Amber means "warning" and red means "error"
    // everywhere else in the library; a default chart must not say either.
    it(`${mode}: chart-1 is not mistaken for warning or destructive`, () => {
      for (const status of ['warning', 'destructive'] as const) {
        const delta = difference(vars['chart-1'], vars[status])
        expect(
          delta,
          `${mode} chart-1 (${vars['chart-1']}) vs ${status} (${vars[status]}) = ΔE00 ${delta.toFixed(1)}`
        ).toBeGreaterThanOrEqual(MIN_DELTA_E)
      }
    })

    it(`${mode}: the two retuned series reach 3:1 on background and card`, () => {
      for (const chart of ['chart-1', 'chart-3'] as const) {
        for (const surface of ['background', 'card'] as const) {
          const ratio = contrastRatio(hslLuminance(vars[chart]), hslLuminance(vars[surface]))
          expect(
            ratio,
            `${mode} ${chart} (${vars[chart]}) on ${surface} (${vars[surface]}) = ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(WCAG_NON_TEXT)
        }
      }
    })
  }
})
