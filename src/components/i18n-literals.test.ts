import { describe, it, expect } from 'vitest'
import { componentSources, type ComponentSource } from '../theme/__fixtures__/focus-source-scan'

// Source-level guard for built-in accessibility strings (a11y-remaining
// Design 3.8, invariant I-3). Every default string a component renders
// resolves through the locale object (`src/locale/types.ts`); a hard-coded
// English name is read out in English under every locale, and no test of a
// rendered component notices. This reads every component file, so a new one
// cannot bring the pattern back.
//
// It understands three shapes written out in the source:
//
//   sr-only     <span className="… sr-only …">Close</span>
//   aria-label  aria-label="Close" / aria-label={'Close'} / aria-label={`Close`}
//   title       title="Close" / title={'Close'}
//
// Comments (JSDoc examples included) are not scanned. A literal assembled at
// run time is invisible to it. A line that must keep a
// literal on purpose carries `// i18n-ignore` (or `{/* i18n-ignore */}`) on
// the line itself or the line above.

interface AllowedLiteral {
  /** Path from the repo root, forward slashes. */
  file: string
  literal: string
  reason: string
}

/**
 * Literals allowed to stay for now. An entry is a change-design decision, not
 * something to add here quietly (same rule as `a11y-overrides.test.ts`). The
 * last test fails once the literal is gone, so an entry cannot outlive the fix.
 */
const ALLOWED: AllowedLiteral[] = []

type LiteralRule = 'sr-only' | 'aria-label' | 'title'

interface LiteralFinding {
  rule: LiteralRule
  /** Path from the repo root, forward slashes. */
  file: string
  /** 1-based line. */
  line: number
  literal: string
}

/** A literal worth reporting: it has a Latin letter in it, so it is words, not punctuation. */
const isEnglish = (text: string) => /[A-Za-z]/.test(text)

const PATTERNS: { rule: LiteralRule; regex: RegExp }[] = [
  {
    // The element's class string holds `sr-only`; its first child is text.
    rule: 'sr-only',
    regex:
      /className=(?:"[^"]*\bsr-only\b[^"]*"|\{'[^']*\bsr-only\b[^']*'\})[^>]*>\s*([^<{}]+?)\s*(?=[<{])/g,
  },
  {
    rule: 'aria-label',
    regex: /\baria-label=(?:"([^"]*)"|\{'([^']*)'\}|\{"([^"]*)"\}|\{`([^`$]*)`\})/g,
  },
  {
    rule: 'title',
    regex: /\stitle=(?:"([^"]*)"|\{'([^']*)'\}|\{"([^"]*)"\}|\{`([^`$]*)`\})/g,
  },
]

const lineOf = (text: string, index: number) => text.slice(0, index).split('\n').length

function ignored(lines: string[], line: number) {
  return [lines[line - 1], lines[line - 2]].some((l) => l?.includes('i18n-ignore'))
}

/**
 * Blank out block comments and whole-line `//` comments, keeping every newline
 * so line numbers still match. JSDoc `@example` code is documentation, not a
 * rendered string — `aria-label="Quick actions"` in an example must not count.
 *
 * Walks the text once and tracks `'…'`, `"…"` and `` `…` `` (with escapes and
 * `${…}` expressions), so a `/*` or `//` inside a string — `accept =
 * 'image/*'`, `'https://…'` — never starts a comment. A regex cannot do this:
 * it would blank everything from `'image/*'` to the next comment close and
 * the scan would silently skip that code.
 *
 * A `'` or `"` string ends at the end of its line at the latest (a JS string
 * cannot cross one), so a stray apostrophe in JSX text (`<p>Don't</p>`) only
 * affects its own line.
 */
function stripComments(text: string): string {
  const blank = (s: string) => s.replace(/[^\n]/g, ' ')
  const startsLine = (index: number) =>
    /^[ \t]*$/.test(text.slice(text.lastIndexOf('\n', index - 1) + 1, index))
  let out = ''
  let quote: "'" | '"' | '`' | null = null
  // One entry per open `${`: the `{` depth inside that expression.
  const expressions: number[] = []
  let i = 0
  while (i < text.length) {
    const c = text[i]
    const next = text[i + 1]
    if (quote === null) {
      if (c === '/' && next === '*') {
        const close = text.indexOf('*/', i + 2)
        const end = close === -1 ? text.length : close + 2
        out += blank(text.slice(i, end))
        i = end
        continue
      }
      if (c === '/' && next === '/') {
        // Skipped either way so its quotes are not tracked; only blanked when
        // it is the whole line (`//` in JSX text, e.g. a URL, is not a comment).
        const newline = text.indexOf('\n', i)
        const end = newline === -1 ? text.length : newline
        const comment = text.slice(i, end)
        out += startsLine(i) ? blank(comment) : comment
        i = end
        continue
      }
      if (c === "'" || c === '"' || c === '`') quote = c
      else if (expressions.length > 0 && c === '{') expressions[expressions.length - 1]++
      else if (expressions.length > 0 && c === '}') {
        if (expressions[expressions.length - 1] === 0) {
          expressions.pop()
          quote = '`'
        } else expressions[expressions.length - 1]--
      }
      out += c
      i++
      continue
    }
    if (c === '\\') {
      out += text.slice(i, i + 2)
      i += 2
      continue
    }
    if (c === quote || (c === '\n' && quote !== '`')) quote = null
    else if (quote === '`' && c === '$' && next === '{') {
      expressions.push(0)
      quote = null
      out += '${'
      i += 2
      continue
    }
    out += c
    i++
  }
  return out
}

/** Every hard-coded English accessibility string in one component source. */
function scanLiterals({ file, text }: ComponentSource): LiteralFinding[] {
  const path = `src/components/${file}`
  const lines = text.split('\n')
  const code = stripComments(text)
  const findings: LiteralFinding[] = []
  for (const { rule, regex } of PATTERNS) {
    for (const match of code.matchAll(regex)) {
      const literal = match.slice(1).find((group) => group !== undefined)
      if (literal === undefined || !isEnglish(literal)) continue
      const line = lineOf(text, match.index)
      if (ignored(lines, line)) continue
      findings.push({ rule, file: path, line, literal: literal.trim() })
    }
  }
  return findings.sort((a, b) => a.line - b.line)
}

const isAllowed = (finding: LiteralFinding) =>
  ALLOWED.some((entry) => entry.file === finding.file && entry.literal === finding.literal)

describe('i18n literals (a11y-remaining AC-11)', () => {
  const sources = componentSources()
  const findings = sources.flatMap(scanLiterals)

  it('reads the component sources', () => {
    // A scan that finds no files passes everything; make sure it is looking.
    expect(sources.length).toBeGreaterThan(50)
    expect(sources.some((s) => s.file === 'toast/Toast.tsx')).toBe(true)
  })

  it('no component hard-codes an English sr-only text, aria-label or title', () => {
    expect(findings.filter((f) => !isAllowed(f))).toEqual([])
  })

  it('every allowed literal is still there (remove the entry once it is fixed)', () => {
    const stale = ALLOWED.filter(
      (entry) => !findings.some((f) => f.file === entry.file && f.literal === entry.literal)
    )
    expect(stale, 'stale ALLOWED entries: the literal is gone, delete the entry').toEqual([])
  })

  describe('the scanner', () => {
    const scan = (text: string) => scanLiterals({ file: 'x/X.tsx', text })

    it('finds each shape', () => {
      expect(
        scan(
          [
            '<span className="sr-only">Close</span>',
            '<span className="ml-1 sr-only">',
            '  Open menu',
            '</span>',
            '<button aria-label="Remove">',
            "<button aria-label={'Next page'}>",
            '<button aria-label={`Previous`}>',
            '<button title="Copy">',
          ].join('\n')
        ).map((f) => [f.rule, f.line, f.literal])
      ).toEqual([
        ['sr-only', 1, 'Close'],
        ['sr-only', 2, 'Open menu'],
        ['aria-label', 5, 'Remove'],
        ['aria-label', 6, 'Next page'],
        ['aria-label', 7, 'Previous'],
        ['title', 8, 'Copy'],
      ])
    })

    it('leaves locale strings, expressions, non-words and ignored lines alone', () => {
      expect(
        scan(
          [
            '<span className="sr-only">{locale.toast.close}</span>',
            '<button aria-label={locale.pagination.next}>',
            '<button aria-label={`${label} ${index}`}>',
            '<span className="sr-only">:</span>',
            '<button title={title}>',
            '// i18n-ignore',
            '<button aria-label="Kept">',
          ].join('\n')
        )
      ).toEqual([])
    })

    it('skips comments but keeps line numbers for code after them', () => {
      expect(
        scan(
          [
            '/**',
            ' * <PopoverContent aria-label="Quick actions">…</PopoverContent>',
            ' */',
            '// <button title="Copy">',
            '<button aria-label="Remove">',
            '/* aria-label="Inline" */ <button title="Shown">',
          ].join('\n')
        ).map((f) => [f.rule, f.line, f.literal])
      ).toEqual([
        ['aria-label', 5, 'Remove'],
        ['title', 6, 'Shown'],
      ])
    })

    it('does not start a comment at /* or // inside a string (round-01 F2)', () => {
      expect(
        scan(
          [
            "const accept = 'image/*'",
            '<button aria-label="Remove">',
            "const docs = 'https://example.com'",
            '<button title="Copy">',
            "const glob = \"*/*\" + `${a}/*${b}` + 'it\\'s /*'",
            '<span className="sr-only">Close</span>',
            '/* aria-label="Inside a real comment" */',
            '<button aria-label="Next page">',
          ].join('\n')
        ).map((f) => [f.rule, f.line, f.literal])
      ).toEqual([
        ['aria-label', 2, 'Remove'],
        ['title', 4, 'Copy'],
        ['sr-only', 6, 'Close'],
        ['aria-label', 8, 'Next page'],
      ])
    })

    it('still skips comments after a stray apostrophe in JSX text', () => {
      expect(
        scan(
          [
            "<p>Don't panic</p>",
            '/* <button aria-label="Hidden"> */',
            '<button aria-label="Shown">',
          ].join('\n')
        ).map((f) => [f.rule, f.line, f.literal])
      ).toEqual([['aria-label', 3, 'Shown']])
    })
  })
})
