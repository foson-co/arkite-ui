// hover-signals independent verifier — documents for the subtree theme.
// round-05 (rev 6): the scope is "an element inside <body>"; <html> and <body>
// write tokens only as in 0.24.0; portals are outside; only the three primary
// values change (AC-30 (g), AC-32 (g) rev 6 additions). The rev 5 "other than
// <html>" wording must be gone.
// round-03 asserted rev 4's four-line recipe; round-04 rewrites it for rev 5
// (AC-30 (g), AC-32 (g), AC-37, AC-38, AC-39 (c)): the four-line recipe is gone
// everywhere, `applyTheme(theme, el)` / `applyDarkTheme(theme, el)` are
// documented as writing the three --color-primary* literals on a non-<html>
// element, and the plain-CSS block has exactly those three literal
// declarations, whose values equal the preset they say they are.
// Runs in the `unit` project from src/__verify_r01__/ (r01-run.sh). Written
// from the AC text, not from the documents.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { themePresets } from '../theme/presets'

const REPO = resolve(__dirname, '../..')
const read = (f: string) => readFileSync(resolve(REPO, f), 'utf8')
const flat = (s: string) => s.replace(/\s+/g, ' ')

const migration = read('MIGRATION.md')
const mig025 = migration.slice(
  migration.indexOf('## v0.24.x → v0.25.0'),
  migration.indexOf('## v0.23.x → v0.24.0')
)
const DOCS = {
  'DESIGN.md': read('DESIGN.md'),
  'MIGRATION.md v0.25.0': mig025,
  'src/stories/docs/ThemeSystem.mdx': read('src/stories/docs/ThemeSystem.mdx'),
  'llms-full.txt': read('llms-full.txt'),
}
const CHANGESET = read('.changeset/hover-signals.md')

const v = themePresets.violet.light
const VIOLET_LIGHT = [
  `--color-primary: hsl(${v.primary})`,
  `--color-primary-foreground: hsl(${v['primary-foreground']})`,
  `--color-primary-hover-mix: hsl(${v['primary-hover-mix'] ?? '0 0% 0%'})`,
]
const declsOf = (block: string) =>
  block
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^[^{]*\{|\}\s*$/g, '')
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)

describe('round-04 (rev 5): no rev 4 recipe anywhere (AC-30 g, AC-32 g)', () => {
  for (const [name, text] of Object.entries({ ...DOCS, changeset: CHANGESET }))
    it(`${name}: no \`--primary-hover-mix: initial\`, no rev 3 line, no hsl(var(--primary)) re-resolve recipe`, () => {
      expect(text).not.toMatch(/--primary-hover-mix:\s*initial/)
      expect(text).not.toMatch(/--color-primary-hover-mix:\s*hsl\(var\(--primary-hover-mix/)
      expect(text).not.toMatch(/--color-primary-foreground:\s*hsl\(var\(--primary-foreground\)\)/)
    })
})

describe('round-05 (rev 6): applyTheme(theme, el) documented as writing three literals inside <body>', () => {
  for (const [name, text] of Object.entries(DOCS)) {
    const t = flat(text)
    it(`${name}: names both functions with el, the three properties, and black without the key`, () => {
      expect(t).toContain('applyTheme(theme, el)')
      expect(t).toContain('applyDarkTheme(theme, el)')
      for (const p of [
        '--color-primary`',
        '--color-primary-foreground',
        '--color-primary-hover-mix',
      ])
        expect(t).toContain(p)
      // literal / 字面
      expect(t).toMatch(/literal|字面/)
      // black when no primary-hover-mix
      expect(t).toMatch(/(black|0 0% 0%)[^.。]{0,60}|[^.。]{0,60}(black|0 0% 0%)/)
      // rev 5's scope wording is gone: "other than <html>" would include <body>
      expect(t).not.toMatch(
        /applyTheme\(theme, el\)[^.。]{0,120}(other than `<html>`|`<html>` 以外的元素)/
      )
    })
    it(`${name}: (rev 6) the subtree theme goes on an element inside <body>, e.g. #root`, () => {
      expect(t).toMatch(/(element|元素)[^.。]{0,10}inside `<body>`|`<body>` 內的元素/)
      expect(t).toContain('#root')
    })
    it(`${name}: (rev 6) on <html> and on <body> it writes the theme tokens only, as in 0.24.0`, () => {
      expect(t).toMatch(
        /On `<html>` and on `<body>`[^.]{0,30}(tokens only|theme's tokens only)[^.]{0,20}(as before v0\.25\.0|as in v0\.24)|套在 `<html>` 或 `<body>`[^。]{0,10}時只寫主題 token、不寫這三個值，與 0\.24\.0 相同/
      )
    })
    it(`${name}: (rev 6) portals on <body> (Modal, Popover, Toast) are outside the subtree and keep the page's primary and hover`, () => {
      expect(t).toMatch(
        /portals mounted on `<body>` \(Modal, Popover, Toast\) are outside[^.]{0,40}(keep the page's primary and hover)|portal（Modal、Popover、Toast 等）不在 `el` 的子樹內，維持頁面的主色與 hover/
      )
    })
    it(`${name}: (rev 6) only the three primary values change; ring, input, background, borders, secondary keep the page`, () => {
      expect(t).toMatch(/Only these three change|只換這三個值/)
      expect(t).toMatch(
        /other token \(`ring`, `input`, background, borders, `secondary` …\) keeps the page's value|其他 token（`ring`、`input`、背景、邊框、`secondary` 等）仍沿用頁面/
      )
    })
    it(`${name}: no own CSS needed; another theme replaces; removing the inline props restores`, () => {
      expect(t).toMatch(/No CSS of your own|不必自己寫 CSS|without any CSS|no CSS of your own/)
      expect(t).toMatch(/replaces all three|覆蓋這三個值|replaces the three/)
      expect(t).toMatch(/remove those inline properties|移除這三個 inline 屬性|`style` attribute/)
    })
    it(`${name}: \`--primary-hover-mix\` on a subtree has no effect; nested .dark keeps the direction (AC-37 IF)`, () => {
      expect(t).toMatch(
        /`--primary-hover-mix`[^.。]{0,40}(subtree|子樹)[^.。]{0,40}(no effect|沒有作用)/
      )
    })
  }
})

describe('round-04 (rev 5): the plain-CSS block (AC-39 (c) recipe)', () => {
  const blocks = (text: string) =>
    [...text.matchAll(/```css\n([\s\S]*?)```/g)]
      .map((m) => m[1])
      .filter((b) => b.includes('.tenant'))

  for (const name of ['MIGRATION.md v0.25.0', 'src/stories/docs/ThemeSystem.mdx'] as const)
    it(`${name}: a copyable .tenant block with exactly the violet light literals`, () => {
      const b = blocks(DOCS[name]).find((x) => x.includes('--color-primary-foreground'))
      expect(b, 'css block').toBeDefined()
      expect(b).toMatch(/violet/)
      expect(declsOf(b!)).toEqual(VIOLET_LIGHT)
    })

  for (const name of ['DESIGN.md', 'llms-full.txt'] as const)
    it(`${name}: the inline .tenant example equals the violet light literals`, () => {
      const t = flat(DOCS[name])
      const m = t.match(/`(\.tenant \{[^`]*\})`/)
      expect(m, '.tenant example').not.toBeNull()
      expect(declsOf(m![1])).toEqual(VIOLET_LIGHT)
    })

  it('MIGRATION.md v0.25.0 lists the applyTheme(theme, el) change against 0.24.0 as a numbered change', () => {
    expect(flat(mig025)).toMatch(/\| 7 \| \*\*`applyTheme\(theme, el\)`/)
    expect(flat(mig025)).toMatch(/0\.24\.0 只寫原始 token/)
    // rev 6: item 7 is scoped to elements inside <body>; <html> / <body> unchanged
    expect(flat(mig025)).toMatch(
      /\| 7 \| \*\*`applyTheme\(theme, el\)`／`applyDarkTheme\(theme, el\)` 套在 `<body>` 內的元素時/
    )
    expect(flat(mig025)).toMatch(/套在 `<html>`（預設）或 `<body>` 時行為不變/)
  })

  it('the changeset describes the new subtree behaviour', () => {
    const c = flat(CHANGESET)
    expect(c).toContain('applyTheme(theme, el)')
    // rev 6: inside <body>, and <html> / <body> unchanged
    expect(c).toMatch(/applyTheme\(theme, el\)[^.]{0,80}inside `<body>`/)
    expect(c).toMatch(/On `<html>` and on `<body>` itself nothing changes/)
    expect(c).toMatch(/--color-primary-hover-mix/)
    expect(c).toMatch(/literal/)
  })
})
