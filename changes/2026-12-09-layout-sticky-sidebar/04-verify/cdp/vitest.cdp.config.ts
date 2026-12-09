// Verifier-only vitest project (layout-sticky-sidebar Gate B round 01).
// Not part of the repo's test projects: run it explicitly with
//
//   pnpm vitest run --config changes/2026-12-09-layout-sticky-sidebar/04-verify/cdp/vitest.cdp.config.ts
//
// It adds two Chrome DevTools Protocol commands the repo's projects do not
// have: the browser's own accessibility tree (Accessibility.getPartialAXTree —
// Chromium's accname, not Testing Library's JS approximation) and
// Emulation.setScrollbarsHidden (headless Chromium hides scrollbars; classic
// desktop scrollbars change main's visible width).
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import type { BrowserCommand } from 'vitest/node'
import { playwright } from '@vitest/browser-playwright'
import type {} from '@vitest/browser-playwright'
import tailwindcss from '@tailwindcss/vite'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../../..')

type Session = Awaited<
  ReturnType<ReturnType<import('playwright').Page['context']>['newCDPSession']>
>
const sessions = new WeakMap<object, Session>()

async function session(page: import('playwright').Page) {
  let s = sessions.get(page)
  if (!s) {
    s = await page.context().newCDPSession(page)
    await s.send('DOM.enable')
    await s.send('Accessibility.enable')
    sessions.set(page, s)
  }
  return s
}

interface DomNode {
  nodeId: number
  children?: DomNode[]
  contentDocument?: DomNode
  shadowRoots?: DomNode[]
}

function documents(node: DomNode, out: DomNode[]) {
  if (node.contentDocument) {
    out.push(node.contentDocument)
    documents(node.contentDocument, out)
  }
  for (const c of node.children ?? []) documents(c, out)
  for (const c of node.shadowRoots ?? []) documents(c, out)
  return out
}

export interface AXInfo {
  found: boolean
  role?: string
  name?: string
  description?: string
  ignored?: boolean
}

/** Chromium's computed accessibility node for the first element matching `selector` in any frame. */
const axNode: BrowserCommand<[selector: string]> = async (context, selector): Promise<AXInfo> => {
  const s = await session(context.page)
  const { root: doc } = (await s.send('DOM.getDocument', {
    depth: -1,
    pierce: true,
  })) as unknown as {
    root: DomNode
  }
  for (const d of [doc, ...documents(doc, [])]) {
    const { nodeId } = (await s.send('DOM.querySelector', { nodeId: d.nodeId, selector })) as {
      nodeId: number
    }
    if (!nodeId) continue
    const { nodes } = (await s.send('Accessibility.getPartialAXTree', {
      nodeId,
      fetchRelatives: false,
    })) as unknown as {
      nodes: {
        role?: { value: string }
        name?: { value: string }
        description?: { value: string }
        ignored: boolean
      }[]
    }
    const n = nodes[0]
    return {
      found: true,
      role: n?.role?.value,
      name: n?.name?.value,
      description: n?.description?.value,
      ignored: n?.ignored,
    }
  }
  return { found: false }
}

const setScrollbarsHidden: BrowserCommand<[hidden: boolean]> = async (context, hidden) => {
  const s = await session(context.page)
  await s.send('Emulation.setScrollbarsHidden', { hidden })
}

export default defineConfig({
  root,
  plugins: [tailwindcss()],
  optimizeDeps: { force: true },
  test: {
    name: 'verify-cdp',
    include: ['changes/2026-12-09-layout-sticky-sidebar/04-verify/cdp/*.cdp.test.tsx'],
    testTimeout: 30_000,
    browser: {
      enabled: true,
      headless: true,
      // Headless Chromium is launched with --hide-scrollbars by Playwright;
      // drop it so classic (space-taking) scrollbars exist.
      provider: playwright({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } }),
      instances: [{ browser: 'chromium' }],
      commands: { axNode, setScrollbarsHidden },
    },
    setupFiles: ['./src/test-setup.ts', './src/test-setup.style.ts'],
  },
})
