import { describe, it, expect, beforeAll } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'

// Guard for the scope of axe rule overrides in stories (a11y-semantics AC-36
// rev 2). The storybook project runs axe on every story, but it cannot notice
// a rule being turned off more widely than it should be: a global disable in
// .storybook, or a story-level one that grows from `label-title-only` to the
// whole `label` rule, leaves every story green. This reads the overrides
// themselves.
//
// `label-title-only` is off only on Checkbox `Error` and Toggle `WithError`,
// where it is a proven axe false positive (axe reads only the first
// `<label for>`, the drawn box or track; the accessible name is unchanged).
// Tokens and CommandPalette carried their overrides before 0.25.0. Adding a
// new override is a decision for a change's design, not something to add to
// EXPECTED quietly.

const root = resolve(__dirname, '../..')
const STORIES_DIR = __dirname
const STORYBOOK_DIR = resolve(root, '.storybook')

type StoryModule = Record<string, { parameters?: { a11y?: unknown } } | undefined>

// Story files relative to src/stories, e.g. `form/Checkbox.stories.tsx`.
const storyFiles = readdirSync(STORIES_DIR, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.stories.tsx'))
  .map((f) => f.split(sep).join('/'))
  .sort()

const modules: Record<string, StoryModule> = {}
// Importing every story module takes a few seconds locally and far longer on a
// loaded CI runner, past the default 10s hook timeout.
beforeAll(async () => {
  const loaded = await Promise.all(storyFiles.map((f) => import(`./${f}`)))
  storyFiles.forEach((f, i) => {
    modules[f] = loaded[i] as StoryModule
  })
}, 120_000)

const labelTitleOnlyOff = { config: { rules: [{ id: 'label-title-only', enabled: false }] } }

const EXPECTED: Record<string, unknown> = {
  'tokens/Tokens.stories.tsx#default': {
    config: { rules: [{ id: 'color-contrast', enabled: false }] },
  },
  'overlay/CommandPalette.stories.tsx#default': {
    config: { rules: [{ id: 'aria-required-children', enabled: false }] },
  },
  'form/Checkbox.stories.tsx#Error': labelTitleOnlyOff,
  'primitives/Toggle.stories.tsx#WithError': labelTitleOnlyOff,
}

/** Every `parameters.a11y` on a story or a meta default export, keyed `file#export`. */
function a11yOverrides(): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [short, mod] of Object.entries(modules)) {
    for (const [name, exp] of Object.entries(mod)) {
      const a11y =
        (exp && typeof exp === 'object') || typeof exp === 'function'
          ? exp?.parameters?.a11y
          : undefined
      // JSON round-trip drops functions and undefined so the shape compares cleanly.
      if (a11y !== undefined) out[`${short}#${name}`] = JSON.parse(JSON.stringify(a11y))
    }
  }
  return out
}

describe('story a11y overrides', () => {
  it('are exactly the two pre-0.25 ones plus label-title-only on two stories', () => {
    expect(storyFiles.length).toBeGreaterThan(40)
    expect(Object.keys(modules)).toEqual(storyFiles)
    expect(a11yOverrides()).toEqual(EXPECTED)
  })

  it('.storybook does not disable any axe rule globally', () => {
    for (const f of readdirSync(STORYBOOK_DIR)) {
      const text = readFileSync(resolve(STORYBOOK_DIR, f), 'utf8')
      expect(text, f).not.toMatch(/label-title-only|enabled:\s*false|rules\s*:/)
    }
    const preview = readFileSync(resolve(STORYBOOK_DIR, 'preview.ts'), 'utf8')
    // 'error' is the addon's own value for "violations fail the test"; the
    // former 'error-based' only worked by falling through to the default.
    expect(preview).toMatch(/a11y:\s*\{[^}]*test:\s*'error',?\s*\}/)
  })

  it('each label-title-only disable says why, with the evidence path', () => {
    for (const f of ['form/Checkbox.stories.tsx', 'primitives/Toggle.stories.tsx']) {
      const text = readFileSync(resolve(root, 'src/stories', f), 'utf8')
      const at = text.indexOf("id: 'label-title-only'")
      expect(at, f).toBeGreaterThan(-1)
      const before = text.slice(Math.max(0, at - 400), at)
      expect(before, f).toMatch(/False positive/)
      expect(before, f).toMatch(/04-verify\/round-02-fix\.md/)
    }
  })
})
