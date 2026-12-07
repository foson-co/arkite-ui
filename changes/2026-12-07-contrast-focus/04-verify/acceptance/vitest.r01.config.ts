// contrast-focus round-01 verifier: the `style-browser` project re-declared
// for the verifier's specs only, with a WebKit instance next to Chromium.
// Playwright 1.58.2 wants a newer WebKit build than the machine cache has;
// webkit-2359 is used through executablePath (same as the implementer's S0 and
// the hover-signals verifier). Run through r01-run.sh, which copies the specs
// to src/__verify_r01__/ first.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import tailwindcss from '@tailwindcss/vite'
import { emulateMedia } from '../../../../src/test-commands.style'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '../../../..')
const WEBKIT = path.join(os.homedir(), 'Library/Caches/ms-playwright/webkit-2359/pw_run.sh')
const engines = (process.env.R01_ENGINES ?? 'chromium,webkit').split(',')

export default defineConfig({
  root: repo,
  plugins: [tailwindcss()],
  optimizeDeps: { force: true },
  test: {
    name: 'r01-style',
    include: [process.env.R01_INCLUDE ?? 'src/__verify_r01__/**/*.style.test.tsx'],
    testTimeout: 120_000,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(
        engines.includes('webkit') && fs.existsSync(WEBKIT)
          ? { launchOptions: {} }
          : { launchOptions: {} }
      ),
      instances: engines.map((browser) =>
        browser === 'webkit' && fs.existsSync(WEBKIT)
          ? {
              browser: 'webkit' as const,
              provider: playwright({ launchOptions: { executablePath: WEBKIT } }),
            }
          : process.env.R01_BIG
            ? {
                browser: browser as 'chromium',
                provider: playwright({
                  contextOptions: { viewport: { width: 1600, height: 1000 } },
                }),
              }
            : { browser: browser as 'chromium' }
      ),
      commands: { emulateMedia },
    },
    setupFiles: ['./src/test-setup.ts', './src/test-setup.style.ts'],
    provide: { interactionBaselineSource: '' },
  },
})
