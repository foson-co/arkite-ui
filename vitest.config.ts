import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { configDefaults, defineConfig } from 'vitest/config'

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'

import { playwright } from '@vitest/browser-playwright'

import tailwindcss from '@tailwindcss/vite'

import { emulateMedia, interactionBaselineSource } from './src/test-commands.style'
import { getAXName } from './src/test-commands.ax'

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    projects: [
      // Unit tests (jsdom)
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
          // Computed-style specs need a real stylesheet and a real layout
          // engine; jsdom has neither. They run in `style-browser` only.
          exclude: [...configDefaults.exclude, 'src/**/*.style.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['./src/test-setup.ts'],
          // GitLab's shared runners are disabled, so CI runs on whichever
          // self-hosted box the pipeline is currently routed to — measured at
          // ~8x slower per operation than a dev machine, with harder stalls
          // under contention. The 5s default turned that into red jobs on
          // green code: a different test each run, none reproducible locally.
          // Deliberately generous, and not pinned to one runner's speed —
          // this is headroom for the machine, not licence for slow tests.
          testTimeout: 20_000,
          coverage: {
            provider: 'v8',
            include: ['src/components/**', 'src/hooks/**', 'src/stores/**'],
            exclude: ['src/stories/**', 'src/**/*.stories.tsx'],
            reporter: ['text', 'html', 'json-summary'],
          },
        },
      },
      // Keyboard interaction specs re-run in a real browser — jsdom's
      // focus and key semantics differ from Chromium's, so the APG specs
      // must hold in both. Same files as the unit run, real DOM truth.
      {
        extends: true,
        // Same as style-browser below: the keyboard specs import dependencies
        // (fast-check, the CDP commands) a cached pre-bundle may not have seen,
        // and a mid-run re-optimize reloads and fails whole files.
        optimizeDeps: { force: true },
        test: {
          name: 'keyboard-browser',
          include: ['src/**/*.keyboard.test.tsx'],
          // One file at a time: these specs drive real input and assert where
          // focus lands. Files running side by side in the same browser steal
          // focus from each other and fail at random under load (0.26.0:
          // reproduced parallel, gone when serial).
          fileParallelism: false,
          // Same runner, same reasoning as `unit` above.
          testTimeout: 20_000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
            // Chromium's own accessible name, over CDP: src/test-commands.ax.ts.
            commands: { getAXName },
          },
          setupFiles: ['./src/test-setup.ts'],
        },
      },
      // Computed-style specs: the only project that loads the real stylesheet.
      // `unit` and `keyboard-browser` render components with no CSS at all, so
      // "this corner is 2px" or "this card has no shadow" cannot be asserted
      // there — a class name in the DOM says nothing about the rule Tailwind
      // compiled for it (a bare `rounded` is a fixed 0.25rem, not a token).
      {
        extends: true,
        plugins: [tailwindcss()],
        // CI caches node_modules/ per branch, .vite included. A spec that
        // imports a dependency the cached pre-bundle has not seen makes Vite
        // re-optimize and reload mid-run ("Vite unexpectedly reloaded a
        // test"), failing that file. Re-bundling every run costs seconds.
        optimizeDeps: { force: true },
        test: {
          name: 'style-browser',
          include: ['src/**/*.style.test.tsx'],
          // Same runner, same reasoning as `unit` above.
          testTimeout: 20_000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              {
                browser: 'chromium',
                exclude: [...configDefaults.exclude, 'src/**/*.scrollbar.style.test.tsx'],
              },
              // Playwright launches headless Chromium with `--hide-scrollbars`:
              // no scrollbar takes space, which hides any measurement that
              // forgets one (layout-sticky-sidebar Design 3.4, R14). These
              // files get a browser launched without the flag; everything
              // else keeps it, so their widths do not depend on the platform.
              {
                browser: 'chromium',
                name: 'style-browser (chromium, scrollbars)',
                include: ['src/**/*.scrollbar.style.test.tsx'],
                provider: playwright({
                  launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
                }),
              },
            ],
            // `forced-colors` can only be switched from outside the page.
            commands: { emulateMedia, getAXName },
          },
          setupFiles: ['./src/test-setup.ts', './src/test-setup.style.ts'],
          // Empty unless UPDATE_INTERACTION_BASELINE=1: see
          // src/theme/interaction-baseline.style.test.tsx.
          provide: { interactionBaselineSource: interactionBaselineSource() },
        },
      },
      // Storybook browser tests
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
          setupFiles: ['.storybook/vitest.setup.ts'],
        },
      },
    ],
  },
})
