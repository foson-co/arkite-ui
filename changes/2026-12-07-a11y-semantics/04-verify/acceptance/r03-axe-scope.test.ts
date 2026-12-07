// Verify round 03, AC-36 rev 2: axe's label-title-only may be turned off only on the Checkbox
// `Error` and Toggle `WithError` stories, only that one rule, and nothing else in the a11y
// configuration may change from 0.24.0 (Tokens and CommandPalette meta overrides existed there).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const modules = import.meta.glob('../stories/**/*.stories.tsx', { eager: true }) as Record<
  string,
  Record<string, { parameters?: { a11y?: unknown } } | undefined>
>

function a11yOverrides() {
  const out: Record<string, unknown> = {}
  for (const [file, mod] of Object.entries(modules)) {
    const short = file.replace('../stories/', '')
    for (const [name, exp] of Object.entries(mod)) {
      const a11y =
        (exp && typeof exp === 'object') || typeof exp === 'function'
          ? exp?.parameters?.a11y
          : undefined
      if (a11y !== undefined) out[`${short}#${name}`] = a11y
    }
  }
  return out
}

describe('AC-36: label-title-only is disabled only where the false positive was proven', () => {
  it('the a11y overrides across all stories are 0.24.0 plus exactly the two story-level ones', () => {
    const got = a11yOverrides()
    const strip = (v: unknown) => JSON.parse(JSON.stringify(v))
    expect(Object.keys(modules).length).toBeGreaterThan(40)
    expect(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, strip(v)]))).toEqual({
      'tokens/Tokens.stories.tsx#default': {
        config: { rules: [{ id: 'color-contrast', enabled: false }] },
      },
      'overlay/CommandPalette.stories.tsx#default': {
        config: { rules: [{ id: 'aria-required-children', enabled: false }] },
      },
      'form/Checkbox.stories.tsx#Error': {
        config: { rules: [{ id: 'label-title-only', enabled: false }] },
      },
      'primitives/Toggle.stories.tsx#WithError': {
        config: { rules: [{ id: 'label-title-only', enabled: false }] },
      },
    })
  })

  it('.storybook configuration does not disable any axe rule globally', () => {
    const dir = join(process.cwd(), '.storybook')
    for (const f of readdirSync(dir)) {
      const text = readFileSync(join(dir, f), 'utf8')
      expect(text, f).not.toMatch(/label-title-only|enabled:\s*false|rules\s*:/)
    }
    const preview = readFileSync(join(dir, 'preview.ts'), 'utf8')
    expect(preview).toMatch(/a11y:\s*\{\s*test:\s*'error-based',?\s*\}/)
  })

  it('each disabling story carries the false-positive comment with the evidence path', () => {
    for (const f of ['form/Checkbox.stories.tsx', 'primitives/Toggle.stories.tsx']) {
      const text = readFileSync(join(process.cwd(), 'src/stories', f), 'utf8')
      const at = text.indexOf("id: 'label-title-only'")
      const before = text.slice(Math.max(0, at - 400), at)
      expect(before, f).toMatch(/False positive/)
      expect(before, f).toMatch(/04-verify\/round-02-fix\.md/)
    }
  })
})
