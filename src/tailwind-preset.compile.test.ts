// @vitest-environment node
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { compile } from 'tailwindcss'
import { describe, it, expect } from 'vitest'
import arkiteConfig from './tailwind-preset'

/**
 * Where `rounded-lg/md/sm` resolve, per way of loading the library — compiled
 * by Tailwind itself, not inferred from the config object.
 *
 * - `styles.css` (with or without `@config` the preset): the utilities read
 *   `var(--radius-lg/md/sm)`, which `@theme` declares on `:root`. They resolve
 *   there once and are inherited, so a nested `--radius` override changes none
 *   of them.
 * - The deprecated preset alone (`@import 'tailwindcss'` + `@config`, no
 *   `styles.css`): Tailwind writes the expressions into the utilities
 *   themselves, so they resolve on each element and a nested `--radius` does
 *   change them.
 *
 * DESIGN.md (Radius), README.md (JS preset) and ThemeSystem.mdx describe
 * exactly this difference. If this test fails, the preset's output changed:
 * update those three in the same change — do not just update the expectations.
 */

const ENTRY = resolve(__dirname, 'styles/index.css')
const PRESET = resolve(__dirname, 'tailwind-preset.ts')
const STEPS = ['rounded-lg', 'rounded-md', 'rounded-sm']

/** The `--radius-md` / `--radius-sm` expressions `@theme` declares (and the preset copies). */
const MD = 'max(calc(var(--radius) - 2px), min(var(--radius), 2px))'
const SM = 'max(calc(var(--radius) - 4px), min(var(--radius), 2px))'

const require = createRequire(import.meta.url)

function sheet(path: string) {
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
}

async function build(css: string): Promise<string> {
  const compiler = await compile(css, {
    base: __dirname,
    from: resolve(__dirname, 'input.css'),
    loadStylesheet: async (id, base) => {
      if (id === 'tailwindcss') return sheet(require.resolve('tailwindcss/index.css'))
      if (id.startsWith('.') || id.startsWith('/')) return sheet(resolve(base, id))
      // Other packages (animation utilities) define no radius.
      return { path: id, base, content: '' }
    },
    loadModule: async (id, base) => {
      // Only the preset is ever `@config`-ed here; load it from source so the
      // result does not depend on whether `dist` was built.
      if (resolve(base, id) !== PRESET) throw new Error(`Unexpected module: ${id}`)
      return { path: PRESET, base: dirname(PRESET), module: arkiteConfig }
    },
  })
  return compiler.build(STEPS)
}

/** `.rounded-<step> { border-radius: … }` → `{ lg: '…', md: '…', sm: '…' }`. */
function utilities(css: string): Record<string, string> {
  const found: Record<string, string> = {}
  for (const m of css.matchAll(/\.rounded-(lg|md|sm)\s*\{\s*border-radius:\s*([^;]+);\s*\}/g)) {
    found[m[1]] = m[2].trim()
  }
  return found
}

/** `--radius-<step>: …;` declarations anywhere in the output. */
function radiusVars(css: string): Record<string, string> {
  const found: Record<string, string> = {}
  for (const m of css.matchAll(/--radius-(lg|md|sm):\s*([^;]+);/g)) found[m[1]] = m[2].trim()
  return found
}

describe('rounded-lg/md/sm as Tailwind compiles them', () => {
  it('with the deprecated preset alone, read --radius directly in each utility', async () => {
    const css = await build(`@import 'tailwindcss';\n@config '${PRESET}';`)
    expect(utilities(css)).toEqual({ lg: 'var(--radius)', md: MD, sm: SM })
    // Nothing to inherit from: the preset declares no --radius-* (and no --radius).
    expect(radiusVars(css)).toEqual({})
    expect(css).not.toMatch(/--radius:/)
  })

  it('the preset alone uses the very expressions @theme declares for md and sm', async () => {
    const preset = utilities(await build(`@import 'tailwindcss';\n@config '${PRESET}';`))
    const theme = radiusVars(await build(`@import '${ENTRY}';`))
    expect(preset.md).toBe(theme.md)
    expect(preset.sm).toBe(theme.sm)
  })

  it.each([
    ['styles.css only', `@import '${ENTRY}';`],
    ['styles.css plus @config the preset', `@import '${ENTRY}';\n@config '${PRESET}';`],
  ])('with %s, read the --radius-* resolved on :root', async (_, input) => {
    const css = await build(input)
    expect(utilities(css)).toEqual({
      lg: 'var(--radius-lg)',
      md: 'var(--radius-md)',
      sm: 'var(--radius-sm)',
    })
    expect(radiusVars(css)).toEqual({ lg: 'var(--radius)', md: MD, sm: SM })
  })
})
