import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

// Test helper (`unit` project): reads component source for the three ways a
// focus indicator goes wrong without any test of a rendered component
// noticing (interaction-signals Design, invariant I-3 / AC-08):
//
//   translucent-ring   `ring-ring/40`, `outline-ring/30` — a `ring` color with
//                      opacity, which composites to under 3:1 on every preset
//   focus-shadow       `focus-visible:ring-1` and the like — an indicator drawn
//                      as a box-shadow, which forced-colors mode removes
//   outline-removed    `outline-none` / `outline-hidden` with no `outline-*`
//                      focus class in the same string to put one back
//
// It works on class tokens, not on rendered output, so it also covers
// components no browser spec renders. The price is that it only understands
// class names written out in the source: a class assembled from pieces at run
// time (`'ring-' + color`) is invisible to it.

export const COMPONENTS_DIR = resolve(__dirname, '../../components')

export type FocusFindingRule = 'translucent-ring' | 'focus-shadow' | 'outline-removed'

export interface FocusFinding {
  rule: FocusFindingRule
  /** Path relative to `src/components`, forward slashes. */
  file: string
  /** 1-based line. */
  line: number
  /** The class as written, variants included. */
  token: string
}

export interface ComponentSource {
  file: string
  text: string
}

/** Every component source file: `.tsx` under `src/components`, minus stories and tests. */
export function componentSources(dir = COMPONENTS_DIR): ComponentSource[] {
  const sources: ComponentSource[] = []
  const walk = (current: string) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (/\.tsx$/.test(entry.name) && !/\.(stories|test)\.tsx$/.test(entry.name)) {
        sources.push({
          file: relative(dir, path).split('\\').join('/'),
          text: readFileSync(path, 'utf8'),
        })
      }
    }
  }
  walk(dir)
  return sources.sort((a, b) => a.file.localeCompare(b.file))
}

/** Variants under which a class only applies while something has focus. */
const FOCUS_VARIANTS = new Set([
  'focus',
  'focus-visible',
  'focus-within',
  'peer-focus',
  'peer-focus-visible',
  'group-focus',
  'group-focus-visible',
  'group-focus-within',
  'has-[:focus]',
  'has-[:focus-visible]',
])

/** `hover:focus-visible:ring-1` → `{ variants: ['hover', 'focus-visible'], utility: 'ring-1' }`. */
export function splitClass(token: string): { variants: string[]; utility: string } {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of token) {
    if (char === '[' || char === '(') depth++
    else if (char === ']' || char === ')') depth--
    if (char === ':' && depth === 0) {
      parts.push(current)
      current = ''
    } else current += char
  }
  parts.push(current)
  const utility = parts.pop() ?? ''
  return { variants: parts, utility: utility.replace(/^!|!$/g, '') }
}

const isFocusVariant = (variant: string) =>
  // `has-[input:focus-visible]`: a focus variant scoped to one kind of descendant.
  FOCUS_VARIANTS.has(variant) || /^has-\[[^\]]*:focus(-visible)?\]$/.test(variant)

/** A class that draws an outline while something has focus: `focus-visible:outline-2`. */
function drawsFocusOutline(token: string): boolean {
  const { variants, utility } = splitClass(token)
  return variants.some(isFocusVariant) && /^outline-(\d|\[)/.test(utility)
}

/** String literals of a source text, with the line each starts on. */
function stringLiterals(text: string): { value: string; line: number }[] {
  const literals: { value: string; line: number }[] = []
  const pattern = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g
  for (const match of text.matchAll(pattern)) {
    literals.push({
      value: match[1] ?? match[2] ?? match[3] ?? '',
      line: text.slice(0, match.index).split('\n').length,
    })
  }
  return literals
}

/** All findings in one source text. */
export function scanFocusSource(text: string, file = '<inline>'): FocusFinding[] {
  const findings: FocusFinding[] = []
  for (const literal of stringLiterals(text)) {
    const tokens = literal.value.split(/\s+/).filter(Boolean)
    const restoresOutline = tokens.some(drawsFocusOutline)
    for (const token of tokens) {
      const { variants, utility } = splitClass(token)
      const add = (rule: FocusFindingRule) =>
        findings.push({ rule, file, line: literal.line, token })
      if (/^(ring|outline)-ring\/\d/.test(utility)) add('translucent-ring')
      if (variants.some(isFocusVariant) && /^ring(-|$)/.test(utility)) add('focus-shadow')
      if (/^outline-(none|hidden)$/.test(utility) && !restoresOutline) add('outline-removed')
    }
  }
  return findings
}

/** Findings for every component source file, keyed by file. Files with none are absent. */
export function scanComponents(sources = componentSources()): Map<string, FocusFinding[]> {
  const byFile = new Map<string, FocusFinding[]>()
  for (const { file, text } of sources) {
    const findings = scanFocusSource(text, file)
    if (findings.length > 0) byFile.set(file, findings)
  }
  return byFile
}
