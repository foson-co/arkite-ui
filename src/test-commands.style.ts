// Node-side pieces of the `style-browser` vitest project only, wired up in
// vitest.config.ts: a browser command (called from a spec through `commands`
// in `vitest/browser`, run next to the Playwright page hosting the test) and a
// `provide` value. Never part of the package — tsup builds from its entry list,
// and `files` in package.json does not include this file.
import { execFileSync } from 'node:child_process'
import type { BrowserCommand } from 'vitest/node'
// Adds `page` (the Playwright Page) to the command context type.
import type {} from '@vitest/browser-playwright'

export interface EmulatedMedia {
  /** `'active'` is Windows High Contrast; `null` restores the real setting. */
  forcedColors?: 'active' | 'none' | null
  colorScheme?: 'light' | 'dark' | 'no-preference' | null
  reducedMotion?: 'reduce' | 'no-preference' | null
}

/**
 * Playwright's `page.emulateMedia()`. A media feature cannot be switched from
 * inside the page, and `forced-colors` is the one that removes every
 * `box-shadow` — so "is there still a focus indicator in High Contrast" can
 * only be asked through this.
 *
 * The emulation is set on the page, not on the test's iframe, and outlives the
 * test: always restore it (`withForcedColors` in
 * theme/__fixtures__/interaction.ts does).
 */
export const emulateMedia: BrowserCommand<[options: EmulatedMedia]> = async (context, options) => {
  if (context.provider.name !== 'playwright') {
    throw new Error(`emulateMedia needs the playwright provider, got ${context.provider.name}`)
  }
  await context.page.emulateMedia(options)
}

/**
 * Product paths whose state decides what `interaction-baseline.json` records.
 * The fixture is only ever written from a commit, never from edits on top of
 * one.
 */
const BASELINE_PRODUCT_PATHS = [
  'src/components',
  'src/styles',
  'src/utils',
  'src/theme/presets.ts',
  'src/theme/create-theme.ts',
  'src/theme/apply-theme.ts',
]

/**
 * `provide` value for the `style-browser` project. Empty in a normal run, which
 * makes theme/interaction-baseline.style.test.tsx compare against the fixture.
 * With `UPDATE_INTERACTION_BASELINE=1` it is the commit the fixture is being
 * written from, and that spec rewrites the fixture instead.
 */
export function interactionBaselineSource(): string {
  if (process.env.UPDATE_INTERACTION_BASELINE !== '1') return ''
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim()
  const dirty = git('status', '--porcelain', '--', ...BASELINE_PRODUCT_PATHS)
    .split('\n')
    .filter((line) => line !== '' && !/\.(test|stories)\.tsx?$/.test(line))
  if (dirty.length > 0) {
    throw new Error(
      `UPDATE_INTERACTION_BASELINE: product files differ from HEAD, commit or stash first:\n${dirty.join('\n')}`
    )
  }
  return git('rev-parse', '--short', 'HEAD')
}

declare module 'vitest' {
  interface ProvidedContext {
    interactionBaselineSource: string
  }
}

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateMedia: (options: EmulatedMedia) => Promise<void>
  }
}
