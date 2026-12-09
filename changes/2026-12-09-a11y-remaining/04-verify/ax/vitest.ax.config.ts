// Verifier-only harness (a11y-remaining round-01): reads Chromium's own
// accessibility tree over CDP, so the accessible names checked here are the
// ones Chrome computes, not dom-accessibility-api's (jsdom) or Playwright's
// injected accname. Not part of CI. Run from the repo root:
//
//   pnpm vitest run --config changes/2026-12-09-a11y-remaining/04-verify/ax/vitest.ax.config.ts
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import type { BrowserCommand } from 'vitest/node'
import type {} from '@vitest/browser-playwright'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../../..')

export interface AxNode {
  role: string
  name: string
  /** value of the DOM node's data-ax attribute, if any */
  tag: string | null
  ignored: boolean
}

interface CdpAxNode {
  ignored: boolean
  role?: { value?: string }
  name?: { value?: string }
  backendDOMNodeId?: number
}

interface CdpFrameTree {
  frame: { id: string; url: string }
  childFrames?: CdpFrameTree[]
}

/** Every AX node (all frames) whose DOM node carries data-ax, with Chrome's role and name. */
const axTagged: BrowserCommand<[]> = async (context) => {
  if (context.provider.name !== 'playwright') throw new Error('needs playwright')
  const page = context.page
  const cdp = await page.context().newCDPSession(page)
  try {
    await cdp.send('DOM.enable')
    await cdp.send('Accessibility.enable')
    const { frameTree } = (await cdp.send('Page.getFrameTree')) as { frameTree: CdpFrameTree }
    const frames: string[] = []
    const walk = (t: CdpFrameTree) => {
      frames.push(t.frame.id)
      t.childFrames?.forEach(walk)
    }
    walk(frameTree)
    const out: AxNode[] = []
    for (const frameId of frames) {
      let nodes: CdpAxNode[] = []
      try {
        ;({ nodes } = (await cdp.send('Accessibility.getFullAXTree', { frameId })) as {
          nodes: CdpAxNode[]
        })
      } catch {
        continue
      }
      for (const n of nodes) {
        if (!n.backendDOMNodeId) continue
        let attrs: string[] = []
        try {
          const { node } = (await cdp.send('DOM.describeNode', {
            backendNodeId: n.backendDOMNodeId,
          })) as { node: { attributes?: string[] } }
          attrs = node.attributes ?? []
        } catch {
          continue
        }
        const i = attrs.indexOf('data-ax')
        if (i === -1) continue
        out.push({
          role: n.role?.value ?? '',
          name: n.name?.value ?? '',
          tag: attrs[i + 1] ?? null,
          ignored: n.ignored,
        })
      }
    }
    return out
  } finally {
    await cdp.detach()
  }
}

export default defineConfig({
  root,
  test: {
    name: 'ax-verify',
    include: [path.join(here, '*.ax.test.tsx')],
    testTimeout: 60_000,
    setupFiles: [path.join(root, 'src/test-setup.ts')],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({}),
      instances: [{ browser: 'chromium' }],
      commands: { axTagged },
    },
  },
})
