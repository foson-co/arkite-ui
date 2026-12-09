import fc from 'fast-check'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { isInteractiveTarget } from './interactive-target'
import * as publicApi from '../index'

// a11y-naming-click AC-27 / Design I-6, written by the verifier from the
// Proposal's definition of "interactive element" (section 4 terms), with a
// reference predicate that does not reuse the implementation's selector.

const INTERACTIVE_ROLES = new Set([
  'button',
  'link',
  'checkbox',
  'radio',
  'switch',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'tab',
  'combobox',
  'textbox',
  'searchbox',
  'slider',
  'spinbutton',
])

/** Proposal 4 "interactive element", evaluated attribute by attribute. */
function isInteractiveElement(el: Element): boolean {
  const tag = el.tagName.toLowerCase()
  if (tag === 'a' && el.hasAttribute('href')) return true
  if (['button', 'select', 'textarea', 'label', 'summary'].includes(tag)) return true
  if (tag === 'input' && (el.getAttribute('type') ?? '').toLowerCase() !== 'hidden') return true
  if (el.hasAttribute('contenteditable') && el.getAttribute('contenteditable') !== 'false')
    return true
  if (el.hasAttribute('tabindex') && el.getAttribute('tabindex') !== '-1') return true
  const role = el.getAttribute('role')
  if (role && INTERACTIVE_ROLES.has(role)) return true
  return false
}

function reference(target: Element, container: Element): boolean {
  if (!container.contains(target)) return true
  const path: Element[] = []
  let node: Element | null = target
  while (node && node !== container) {
    path.push(node)
    node = node.parentElement
  }
  return path.some(isInteractiveElement)
}

type Spec = { tag: string; attrs: Record<string, string> }

const interactiveSpecs: Spec[] = [
  { tag: 'button', attrs: {} },
  { tag: 'button', attrs: { disabled: '' } },
  { tag: 'a', attrs: { href: '#x' } },
  { tag: 'input', attrs: { type: 'checkbox' } },
  { tag: 'input', attrs: { type: 'text' } },
  { tag: 'input', attrs: {} },
  { tag: 'input', attrs: { type: 'checkbox', disabled: '' } },
  { tag: 'select', attrs: {} },
  { tag: 'textarea', attrs: {} },
  { tag: 'label', attrs: {} },
  { tag: 'summary', attrs: {} },
  { tag: 'div', attrs: { contenteditable: '' } },
  { tag: 'div', attrs: { contenteditable: 'true' } },
  { tag: 'div', attrs: { contenteditable: 'plaintext-only' } },
  { tag: 'div', attrs: { tabindex: '0' } },
  { tag: 'span', attrs: { tabindex: '2' } },
  ...[...INTERACTIVE_ROLES].map((role) => ({ tag: 'div', attrs: { role } })),
]

const inertSpecs: Spec[] = [
  { tag: 'div', attrs: {} },
  { tag: 'span', attrs: {} },
  { tag: 'p', attrs: {} },
  { tag: 'img', attrs: {} },
  { tag: 'a', attrs: {} },
  { tag: 'input', attrs: { type: 'hidden' } },
  { tag: 'div', attrs: { tabindex: '-1' } },
  { tag: 'div', attrs: { contenteditable: 'false' } },
  { tag: 'div', attrs: { role: 'presentation' } },
  { tag: 'div', attrs: { role: 'row' } },
  { tag: 'div', attrs: { role: 'treeitem' } },
  { tag: 'strong', attrs: {} },
]

const containerSpecs: Spec[] = [
  { tag: 'div', attrs: {} },
  { tag: 'div', attrs: { tabindex: '0' } },
  { tag: 'div', attrs: { role: 'button', tabindex: '0' } },
  { tag: 'div', attrs: { role: 'treeitem', tabindex: '0' } },
]

function make(spec: Spec): Element {
  const el = document.createElement(spec.tag)
  for (const [k, v] of Object.entries(spec.attrs)) el.setAttribute(k, v)
  return el
}

const specArb = fc.oneof(fc.constantFrom(...interactiveSpecs), fc.constantFrom(...inertSpecs))

afterEach(() => {
  document.body.innerHTML = ''
})

describe('isInteractiveTarget (AC-27)', () => {
  it('AC-27 [property]: matches the reference over random trees with a portal node', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...containerSpecs),
        fc.array(specArb, { minLength: 1, maxLength: 4 }),
        fc.array(specArb, { minLength: 1, maxLength: 3 }),
        fc.nat(),
        fc.boolean(),
        (containerSpec, chain, portalChain, pick, inPortal) => {
          document.body.innerHTML = ''
          const container = make(containerSpec)
          document.body.appendChild(container)
          const nested: Element[] = []
          let parent: Element = container
          for (const s of chain) {
            const el = make(s)
            parent.appendChild(el)
            nested.push(el)
            parent = el
          }
          const portalNodes: Element[] = []
          let portalParent: Element = document.body
          for (const s of portalChain) {
            const el = make(s)
            portalParent.appendChild(el)
            portalNodes.push(el)
            portalParent = el
          }
          const pool = inPortal ? portalNodes : nested
          const target = pool[pick % pool.length]
          const expected = reference(target, container)
          expect(isInteractiveTarget(target, container)).toBe(expected)
          if (inPortal) expect(isInteractiveTarget(target, container)).toBe(true)
          // The container's own match never matters
          expect(isInteractiveTarget(container, container)).toBe(false)
        }
      ),
      { numRuns: 500 }
    )
  })

  it.each([...interactiveSpecs])('AC-27: $tag $attrs as target is interactive', (spec) => {
    const container = make({ tag: 'div', attrs: { tabindex: '0', role: 'button' } })
    const el = make(spec)
    const child = document.createElement('span')
    el.appendChild(child)
    container.appendChild(el)
    document.body.appendChild(container)
    expect(isInteractiveTarget(el, container)).toBe(true)
    expect(isInteractiveTarget(child, container)).toBe(true)
  })

  it.each([...inertSpecs])('AC-27: $tag $attrs as target is not interactive', (spec) => {
    const container = make({ tag: 'div', attrs: { tabindex: '0' } })
    const el = make(spec)
    container.appendChild(el)
    document.body.appendChild(container)
    expect(isInteractiveTarget(el, container)).toBe(false)
  })

  it('AC-27: an svg/path inside a button is interactive', () => {
    const container = make({ tag: 'div', attrs: {} })
    container.innerHTML = '<button><svg><path></path></svg></button>'
    document.body.appendChild(container)
    expect(isInteractiveTarget(container.querySelector('path'), container)).toBe(true)
  })

  it('AC-27: a detached node (portal content not under the container) is interactive', () => {
    const container = make({ tag: 'div', attrs: {} })
    document.body.appendChild(container)
    const portal = document.createElement('div')
    document.body.appendChild(portal)
    expect(isInteractiveTarget(portal, container)).toBe(true)
  })

  it('AC-27 (Design 4): non-Element targets are not interactive', () => {
    const container = make({ tag: 'div', attrs: {} })
    const text = document.createTextNode('t')
    container.appendChild(text)
    document.body.appendChild(container)
    expect(isInteractiveTarget(null, container)).toBe(false)
    expect(isInteractiveTarget(text, container)).toBe(false)
    expect(isInteractiveTarget(window, container)).toBe(false)
  })

  it('AC-27: the helper is not public API', () => {
    expect(Object.keys(publicApi)).not.toContain('isInteractiveTarget')
    expect(Object.keys(publicApi)).not.toContain('INTERACTIVE_SELECTOR')
    const report = readFileSync(resolve(process.cwd(), 'api-report.txt'), 'utf8')
    expect(report).not.toMatch(/isInteractiveTarget|INTERACTIVE_SELECTOR/)
  })
})
