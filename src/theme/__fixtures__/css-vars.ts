import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** Test helper: the shipped stylesheet, as text. */
export const STYLES_DIR = resolve(__dirname, '../../styles')

export function readStylesheet(file = 'index.css'): string {
  return readFileSync(resolve(STYLES_DIR, file), 'utf8')
}

/**
 * Test helper: the custom properties declared directly in a top-level block
 * (`:root`, `.dark`, `@theme`) of a stylesheet, as written — no cascade, no
 * `var()` resolution. That is deliberate: these tests compare the source text
 * of the default theme against its TypeScript mirror, value for value.
 *
 * The block ends at the first `}` in column 0, which is how every top-level
 * block in `styles/index.css` is formatted (Prettier enforces it).
 */
export function cssVars(
  css: string,
  selector: ':root' | '.dark' | '@theme'
): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`)
  if (start < 0) throw new Error(`No top-level "${selector} {" block found`)
  const open = css.indexOf('{', start)
  const body = css.slice(open + 1, css.indexOf('\n}', open))
  const vars: Record<string, string> = {}
  for (const match of body.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm)) {
    vars[match[1]] = match[2].trim()
  }
  return vars
}

/** `"H S% L%"` → `[h, s, l]` with s and l in percent. */
export function parseHsl(hsl: string): [number, number, number] {
  const match = hsl.match(/^(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/)
  if (!match) throw new Error(`Not an "H S% L%" triplet: ${JSON.stringify(hsl)}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

/** `"H S% L%"` → sRGB channels in 0..1. */
export function hslToRgb(hsl: string): [number, number, number] {
  const [h, sPct, lPct] = parseHsl(hsl)
  const s = sPct / 100
  const l = lPct / 100
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let rgb: [number, number, number]
  if (h < 60) rgb = [c, x, 0]
  else if (h < 120) rgb = [x, c, 0]
  else if (h < 180) rgb = [0, c, x]
  else if (h < 240) rgb = [0, x, c]
  else if (h < 300) rgb = [x, 0, c]
  else rgb = [c, 0, x]
  return [rgb[0] + m, rgb[1] + m, rgb[2] + m]
}

/** `"H S% L%"` → `#rrggbb` (lowercase), rounding each channel like a browser does. */
export function hslToHex(hsl: string): string {
  return `#${hslToRgb(hsl)
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`
}
