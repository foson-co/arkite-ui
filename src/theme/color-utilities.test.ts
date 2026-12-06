// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { compile } from 'tailwindcss'
import { describe, it, expect } from 'vitest'

/**
 * A utility that names a colour the theme does not define (`bg-popover` when
 * there is no `--color-popover`) is not an error anywhere: Tailwind emits no
 * rule for it, the class sits in the DOM, and the element keeps whatever it
 * had before — for a floating panel, a transparent background.
 *
 * This asks Tailwind itself: every colour-shaped utility written in `src` is
 * compiled against the shipped stylesheet and has to produce a rule.
 */

const SRC = resolve(__dirname, '..')
const ENTRY = resolve(__dirname, '../styles/index.css')

/** Utility families whose value is (or can be) a theme colour. */
const COLOR_UTILITY =
  /^(?:bg|text|border(?:-[xytrbl])?|ring|ring-offset|outline|fill|stroke|from|via|to|divide|decoration|caret|accent|placeholder|shadow)-[a-z][a-z0-9-]*(?:\/[0-9.]+)?$/

/**
 * Tokens the pattern above matches that are not Tailwind classes at all.
 * Add to this only for strings that are never used as a class name.
 */
const NOT_A_CLASS = new Set([
  'from-error', // `--from-error`, a codemod CLI flag
  'border-box', // CSS keyword
  'accent-color', // CSS property name
  'outline-color', // CSS property name
  'outline-style', // CSS property name
  'outline-width', // CSS property name
  'outline-offset', // CSS property name
])

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    // Test fixtures are not shipped and talk about CSS, not in class names.
    if (entry.isDirectory()) {
      if (entry.name !== '__fixtures__') sourceFiles(path, out)
    } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) out.push(path)
  }
  return out
}

/** Colour-shaped utilities in `src`, variants stripped, with the files that use them. */
function colorUtilities(): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>()
  for (const file of sourceFiles(SRC)) {
    for (const [token] of readFileSync(file, 'utf8').matchAll(/[^\s"'`{}()<>,;]+/g)) {
      const utility = token.split(':').pop()!.replace(/^!/, '')
      if (!COLOR_UTILITY.test(utility) || NOT_A_CLASS.has(utility)) continue
      if (!found.has(utility)) found.set(utility, new Set())
      found.get(utility)!.add(relative(SRC, file))
    }
  }
  return found
}

async function compileStylesheet() {
  const require = createRequire(import.meta.url)
  return compile(readFileSync(ENTRY, 'utf8'), {
    base: dirname(ENTRY),
    from: ENTRY,
    loadStylesheet: async (id, base) => {
      if (id === 'tailwindcss') {
        const path = require.resolve('tailwindcss/index.css')
        return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
      }
      if (id.startsWith('.')) {
        const path = resolve(base, id)
        return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
      }
      // Other packages (animation utilities) define no colours.
      return { path: id, base, content: '' }
    },
  })
}

describe('colour utilities in src', () => {
  it('rejects a utility whose colour the theme does not define', async () => {
    // The check itself: a made-up colour compiles to nothing, a real one does.
    const compiler = await compileStylesheet()
    const empty = compiler.build([])
    expect(compiler.build(['bg-no-such-surface'])).toBe(empty)
    expect(compiler.build(['bg-card'])).not.toBe(empty)
  })

  it('all compile to a rule', async () => {
    const compiler = await compileStylesheet()
    const utilities = colorUtilities()
    // Guards against the scan silently matching nothing.
    expect(utilities.has('bg-card')).toBe(true)

    const undefinedUtilities: string[] = []
    let css = compiler.build([])
    for (const [utility, files] of utilities) {
      // `build` accumulates: an unknown candidate leaves the output unchanged.
      const next = compiler.build([utility])
      if (next === css) undefinedUtilities.push(`${utility} (${[...files].join(', ')})`)
      css = next
    }
    expect(undefinedUtilities).toEqual([])
  })
})
