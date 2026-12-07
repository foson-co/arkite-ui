// hover-signals round-03 independent verifier — AC-30 (g), AC-32 (g), AC-37,
// AC-38 (rev 4): the documents carry the four-line re-resolve recipe exactly
// as the AC states it, explain `initial`, and no longer recommend the rev 3
// recipe. Runs in the `unit` project from src/__verify_r01__/ (r01-run.sh).
// Written from the AC text, not from the documents.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const REPO = resolve(__dirname, '../..')
const read = (f: string) => readFileSync(resolve(REPO, f), 'utf8')

/** AC-38's four declarations, in order. */
const RECIPE = [
  '--primary-hover-mix: initial',
  '--color-primary: hsl(var(--primary))',
  '--color-primary-foreground: hsl(var(--primary-foreground))',
  '--color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%))',
]
/** The rev 3 recipe's direction line (no fallback). */
const REV3 = /--color-primary-hover-mix:\s*hsl\(var\(--primary-hover-mix\)\)/

const flat = (s: string) => s.replace(/\s+/g, ' ')
/** All declarations of a `--primary-hover-mix: initial` block, in order. */
function recipesIn(text: string): string[][] {
  const out: string[][] = []
  const t = flat(text)
  let i = t.indexOf('--primary-hover-mix: initial')
  while (i !== -1) {
    const tail = t.slice(i, i + 400)
    // prose mentions (e.g. "starting with `--primary-hover-mix: initial`") are
    // not a recipe; a recipe continues with another declaration
    if (!/^--primary-hover-mix: initial;/.test(tail)) {
      i = t.indexOf('--primary-hover-mix: initial', i + 1)
      continue
    }
    const decls = tail
      .split(';')
      .map((d) => d.replace(/[`{}]/g, '').trim())
      .slice(0, 4)
    out.push(decls)
    i = t.indexOf('--primary-hover-mix: initial', i + 1)
  }
  return out
}

const DOCS = {
  'DESIGN.md': read('DESIGN.md'),
  'MIGRATION.md': read('MIGRATION.md'),
  'src/stories/docs/ThemeSystem.mdx': read('src/stories/docs/ThemeSystem.mdx'),
  'llms-full.txt': read('llms-full.txt'),
}

describe('round-03: the re-resolve recipe in the documents (AC-30 g, AC-32 g, AC-37)', () => {
  for (const [name, text] of Object.entries(DOCS)) {
    it(`${name}: every recipe occurrence is AC-38's four lines verbatim`, () => {
      const found = recipesIn(text)
      expect(found.length, 'at least one full recipe').toBeGreaterThan(0)
      for (const r of found) expect(r).toEqual(RECIPE)
    })
    it(`${name}: the rev 3 recipe (no fallback) is gone`, () => {
      expect(REV3.test(text)).toBe(false)
    })
    it(`${name}: says what \`initial\` is for (blocks inheriting the page's direction)`, () => {
      const t = flat(text)
      const i = t.indexOf('initial` ')
      expect(i, '`initial` explained').toBeGreaterThan(-1)
      // explanation mentions inheriting / the page and a theme without the key
      expect(/initial[^.]{0,200}(inherit|繼承)/.test(t), 'initial ... inherit / 繼承').toBe(true)
    })
  }

  it('MIGRATION.md v0.24.x -> v0.25.0 contains the recipe as a copyable CSS block', () => {
    const m = DOCS['MIGRATION.md']
    const sec = m.slice(m.indexOf('v0.24.x → v0.25.0'))
    const block = /```css\n\s*(\.tenant \{[\s\S]*?\})\n\s*```/g
    const blocks = [...sec.matchAll(block)].map((x) => x[1])
    const recipe = blocks.find((b) => b.includes('initial'))
    expect(recipe).toBeDefined()
    const decls = recipe!
      .replace(/^\.tenant \{|\}$/g, '')
      .split(';')
      .map((d) => d.trim())
      .filter(Boolean)
    expect(decls).toEqual(RECIPE)
  })

  it('ThemeSystem.mdx contains the recipe as a copyable CSS block', () => {
    const m = DOCS['src/stories/docs/ThemeSystem.mdx']
    const recipe = [...m.matchAll(/```css\n(\.tenant \{[\s\S]*?\})\n```/g)]
      .map((x) => x[1])
      .find((b) => b.includes('initial'))
    expect(recipe).toBeDefined()
    const decls = recipe!
      .replace(/^\.tenant \{|\}$/g, '')
      .split(';')
      .map((d) => d.trim())
      .filter(Boolean)
    expect(decls).toEqual(RECIPE)
  })

  it('the changeset names initial and the fallback direction line, no rev 3 line', () => {
    const c = read('.changeset/hover-signals.md')
    expect(c).toContain('--primary-hover-mix: initial')
    expect(c).toContain('--color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%))')
    expect(REV3.test(c)).toBe(false)
  })

  it('no document recommends --primary-hover-mix alone on a subtree (AC-37 IF)', () => {
    for (const [name, text] of Object.entries(DOCS)) {
      expect(flat(text), name).toMatch(
        /`--primary-hover-mix`[^.]{0,40}(subtree|子樹)[^.]{0,40}(no effect|沒有作用)/
      )
    }
  })
})
