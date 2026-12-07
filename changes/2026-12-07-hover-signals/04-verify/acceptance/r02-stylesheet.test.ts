// hover-signals round-02 independent verifier — AC-08 (rev 3) source assertions.
// Runs in the `unit` project from src/__verify_r01__/ (copied by r01-run.sh).
// Written from the AC-08 text, not from the implementation.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const REPO = resolve(__dirname, '../..')
const code = readFileSync(resolve(REPO, 'src/styles/index.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
)
const norm = (s: string) =>
  s.replace(/\s+/g, ' ').trim().replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')

/** Every declaration with its block ancestry (outermost first) and the block's prelude. */
function declarations() {
  const out: { name: string; value: string; stack: string[] }[] = []
  const stack: string[] = []
  let buf = ''
  let depth = 0 // parentheses: a ';' or '{' inside (...) is not structural
  for (const ch of code) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (depth > 0) {
      buf += ch
      continue
    }
    if (ch === '{') {
      stack.push(norm(buf))
      buf = ''
    } else if (ch === '}') {
      const t = buf.trim()
      if (/^--[\w-]+\s*:/.test(t)) push(t)
      stack.pop()
      buf = ''
    } else if (ch === ';') {
      push(buf.trim())
      buf = ''
    } else buf += ch
  }
  function push(t: string) {
    const m = t.match(/^(--[\w-]+)\s*:([\s\S]*)$/)
    if (m) out.push({ name: m[1], value: norm(m[2]), stack: [...stack] })
  }
  return out
}
const decls = declarations()
const containers = decls.filter((d) => d.stack.some((s) => s.startsWith('@container style(')))

describe('AC-08 (rev 3): --color-primary-hover-mix resolves once on :root', () => {
  it('declared exactly once, outside @theme, in a block whose selector is exactly :root, with the AC value', () => {
    const mix = decls.filter((d) => d.name === '--color-primary-hover-mix')
    expect(mix).toHaveLength(1)
    expect(mix[0].stack).toEqual([':root'])
    expect(mix[0].value).toBe('hsl(var(--primary-hover-mix, 0 0% 0%))')
  })

  it('no other var(--primary-hover-mix read anywhere in the stylesheet', () => {
    expect(code.match(/var\(\s*--primary-hover-mix\b/g)).toHaveLength(1)
  })

  it('no declaration of a property named exactly --primary-hover-mix', () => {
    expect(decls.filter((d) => d.name === '--primary-hover-mix')).toEqual([])
  })

  it('@theme --color-primary-hover darkens toward var(--color-primary-hover-mix)', () => {
    const t = decls.filter((d) => d.name === '--color-primary-hover' && d.stack[0] === '@theme')
    expect(t).toHaveLength(1)
    expect(t[0].value).toBe(
      'color-mix(in oklab, var(--color-primary) 88%, var(--color-primary-hover-mix))'
    )
  })

  it('both @container rules: the query darkening form and the re-declared darkening read var(--color-primary-hover-mix)', () => {
    const preludes = [
      ...new Set(containers.map((d) => d.stack.find((s) => s.startsWith('@container'))!)),
    ]
    expect(preludes).toHaveLength(2)
    const darken = 'color-mix(in oklab, var(--color-primary) 88%, var(--color-primary-hover-mix))'
    for (const p of preludes) expect(p).toContain(darken)
    const redecl = containers.filter(
      (d) => d.name === '--color-primary-hover' && !/white\)?$/.test(d.value)
    )
    expect(redecl).toHaveLength(1)
    expect(redecl[0].value).toBe(darken)
  })

  it('every --color-primary-hover declaration except @theme sits inside @container style(...); no relative color / if()', () => {
    const all = decls.filter((d) => d.name === '--color-primary-hover')
    expect(all.filter((d) => d.stack[0] === '@theme')).toHaveLength(1)
    for (const d of all.filter((d) => d.stack[0] !== '@theme'))
      expect(d.stack.some((s) => s.startsWith('@container style('))).toBe(true)
    expect(code).not.toMatch(/\bfrom\s+(var|hsl|#|rgb)/)
    expect(code).not.toMatch(/\bif\(/)
  })
})
