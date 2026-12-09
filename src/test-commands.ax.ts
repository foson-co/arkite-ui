// Node-side browser command for the `keyboard-browser` and `style-browser`
// vitest projects, wired up in vitest.config.ts (api-extensions Design 3.6.3).
// Called from a spec through `commands` in `vitest/browser`. Never part of
// the package — tsup builds from its entry list, and `files` in package.json
// does not include this file.
//
// Why a command: `toHaveAccessibleName`, Testing Library's `{ name }` queries
// and Playwright's `ariaSnapshot()` all compute the accessible name in
// JavaScript. Where Chromium disagrees with them (a dialog labelled by a
// combobox gets the combobox's value in Chromium, its label in the JavaScript
// implementations) they report a pass that a screen reader user never hears.
// Only the browser's own accessibility tree, read over CDP, says what Chromium
// computed.
import type { BrowserCommand } from 'vitest/node'
// Adds `page` and `frame()` (Playwright) to the command context type.
import type {} from '@vitest/browser-playwright'

export interface AXName {
  role: string
  name: string
  description: string
  /**
   * CDP `AXNode.properties` as `name → value` (`level`, `checked`,
   * `expanded`, `selected`, `focusable`…). Only present when asked for with
   * `{ properties: true }`: callers comparing the result with `toEqual` keep
   * the three-field shape (0.27-structure Design 8).
   */
  properties?: Record<string, unknown>
}

export interface AXNameOptions {
  /** Also return `properties`. */
  properties?: boolean
}

interface CdpNode {
  backendNodeId: number
  attributes?: string[]
  children?: CdpNode[]
  contentDocument?: CdpNode
  shadowRoots?: CdpNode[]
}

interface CdpAXValue {
  value?: unknown
}

interface CdpAXNode {
  backendDOMNodeId?: number
  role?: CdpAXValue
  name?: CdpAXValue
  description?: CdpAXValue
  properties?: Array<{ name: string; value?: CdpAXValue }>
}

const MARK = 'data-vitest-ax-target'
let sequence = 0

function findMarked(node: CdpNode, token: string): CdpNode | undefined {
  const attrs = node.attributes
  if (attrs) {
    for (let i = 0; i < attrs.length; i += 2) {
      if (attrs[i] === MARK && attrs[i + 1] === token) return node
    }
  }
  for (const child of [
    ...(node.children ?? []),
    ...(node.shadowRoots ?? []),
    ...(node.contentDocument ? [node.contentDocument] : []),
  ]) {
    const found = findMarked(child, token)
    if (found) return found
  }
  return undefined
}

const text = (value: CdpAXValue | undefined) =>
  typeof value?.value === 'string' ? value.value : value?.value == null ? '' : String(value.value)

/**
 * Role, accessible name and description of the first element matching
 * `selector` in the test's document, as Chromium's accessibility tree has
 * them (CDP `Accessibility.getPartialAXTree`). `null` when nothing matches.
 * With `{ properties: true }`, also the node's AX properties (states such as
 * `checked` and `level`).
 */
export const getAXName: BrowserCommand<[selector: string, options?: AXNameOptions]> = async (
  context,
  selector,
  options
): Promise<AXName | null> => {
  if (context.provider.name !== 'playwright') {
    throw new Error(`getAXName needs the playwright provider, got ${context.provider.name}`)
  }
  const frame = await context.frame()
  const handle = await frame.$(selector)
  if (!handle) return null

  // The test runs in an iframe; CDP addresses nodes of the whole page. Tag the
  // element, find the tag in the pierced DOM tree, then untag it. A data-*
  // attribute does not take part in accessible name computation.
  const token = String(++sequence)
  await handle.evaluate((el, [attr, value]) => el.setAttribute(attr, value), [MARK, token])
  const session = await context.page.context().newCDPSession(context.page)
  try {
    const { root } = (await session.send('DOM.getDocument', { depth: -1, pierce: true })) as {
      root: CdpNode
    }
    const target = findMarked(root, token)
    if (!target) return null
    const { nodes } = (await session.send('Accessibility.getPartialAXTree', {
      backendNodeId: target.backendNodeId,
      fetchRelatives: false,
    })) as { nodes: CdpAXNode[] }
    const node = nodes.find((n) => n.backendDOMNodeId === target.backendNodeId) ?? nodes[0]
    if (!node) return null
    const result: AXName = {
      role: text(node.role),
      name: text(node.name),
      description: text(node.description),
    }
    if (options?.properties) {
      result.properties = Object.fromEntries(
        (node.properties ?? []).map((p) => [p.name, p.value?.value])
      )
    }
    return result
  } finally {
    await session.detach().catch(() => {})
    await handle.evaluate((el, attr) => el.removeAttribute(attr), MARK).catch(() => {})
    await handle.dispose()
  }
}

declare module 'vitest/browser' {
  interface BrowserCommands {
    getAXName: (selector: string, options?: AXNameOptions) => Promise<AXName | null>
  }
}
