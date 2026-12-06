// AC-18: src/theme/contrast.ts hover luminance vs the browser's resolved hover
// (measured by hover.mjs, path "none"), for the ten preset modes.
//   pnpm exec tsx changes/.../04-verify/acceptance/ac18.ts <hover-all.json>
import fs from 'node:fs'
import { hoverLuminance, primaryHoverLightens } from '../../../../src/theme/contrast'
import { themePresets } from '../../../../src/theme/presets'

const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
let worst = 0
for (const name of ['default', 'violet', 'neutral', 'ocean', 'forest'] as const) {
  for (const mode of ['light', 'dark'] as const) {
    const scenario = `applyTheme:${name}`
    const row = rows.find(
      (r: any) => r.path === 'none' && r.scenario === scenario && r.mode === mode
    )
    const primary = themePresets[name][mode].primary
    const ts = hoverLuminance(primary)
    const br = lum(row.hoverRgb)
    worst = Math.max(worst, Math.abs(ts - br))
    console.log(
      name,
      mode,
      primary,
      'lightens',
      primaryHoverLightens(primary),
      'ts',
      ts.toFixed(4),
      'browser',
      br.toFixed(4),
      'diff',
      Math.abs(ts - br).toFixed(4)
    )
  }
}
console.log('max |diff|', worst.toFixed(4), worst <= 0.005 ? 'PASS' : 'FAIL')
