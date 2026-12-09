import { act, cleanup, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tree, type TreeNode, type TreeProps } from './Tree'
import { allRows, expectedStop, parentKeys, treeArb, visibleRows } from './__fixtures__/tree-model'

// Builder spec for the APG tree view under real input (0.27-structure S2):
// Playwright keys and pointer through `vitest/browser`, where focus lands, and
// Chromium's own accessibility tree over CDP (getAXName). Skipped under jsdom
// — Tree.apg.test.tsx covers the same rules there.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function browser() {
  return import('vitest/browser')
}
async function keys(text: string) {
  const { userEvent } = await browser()
  await userEvent.keyboard(text)
}
async function tab(shift = false) {
  const { userEvent } = await browser()
  await userEvent.tab({ shift })
}
async function click(element: Element) {
  const { userEvent } = await browser()
  await userEvent.click(element)
}
/** Chromium's role, name and states for the nth tree item (1-based). */
async function axItem(n: number) {
  const { commands } = await browser()
  return commands.getAXName(`[role="tree"] > [role="treeitem"]:nth-child(${n})`, {
    properties: true,
  })
}

const data: TreeNode[] = [
  {
    key: 'fruit',
    label: 'Fruit',
    children: [
      { key: 'apple', label: 'Apple' },
      {
        key: 'citrus',
        label: 'Citrus',
        children: [
          { key: 'lemon', label: 'Lemon' },
          { key: 'lime', label: 'Lime', disabled: true },
        ],
      },
    ],
  },
  { key: 'nuts', label: 'Nuts' },
]

const item = (label: string) => screen.getByText(label).closest<HTMLElement>('[role="treeitem"]')!
const labelOf = (el: Element) => el.lastElementChild!.textContent
const stops = () => screen.getAllByRole('treeitem').filter((el) => el.tabIndex === 0)

function Page({ tree = data, ...props }: Partial<TreeProps> & { tree?: TreeNode[] }) {
  return (
    <>
      <button type="button">before</button>
      <Tree data={tree} {...props} />
      <button type="button">after</button>
    </>
  )
}

afterEach(() => cleanup())

describe.skipIf(!realBrowser)('Tree APG under real input', () => {
  it.each([false, true])(
    'AC-34: Tab enters at the stop, Tab again leaves the tree, Shift+Tab returns (checkable: %s)',
    async (checkable) => {
      render(<Page checkable={checkable} defaultExpandedKeys={['fruit']} />)
      await click(screen.getByRole('button', { name: 'before' }))
      await tab()
      expect(document.activeElement).toBe(item('Fruit'))
      await tab()
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'after' }))
      await tab(true)
      expect(document.activeElement).toBe(item('Fruit'))
    }
  )

  it('AC-22 to AC-25: arrows, Home and End move focus and the stop', async () => {
    const onExpandChange = vi.fn()
    render(<Page onExpandChange={onExpandChange} />)
    await click(screen.getByRole('button', { name: 'before' }))
    await tab()
    await keys('{ArrowRight}')
    expect(onExpandChange).toHaveBeenLastCalledWith(['fruit'])
    expect(document.activeElement).toBe(item('Fruit'))
    await keys('{ArrowRight}')
    expect(document.activeElement).toBe(item('Apple'))
    await keys('{ArrowDown}{ArrowRight}{ArrowRight}')
    expect(document.activeElement).toBe(item('Lemon'))
    await keys('{End}')
    expect(document.activeElement).toBe(item('Nuts'))
    await keys('{ArrowDown}')
    expect(document.activeElement).toBe(item('Nuts'))
    await keys('{ArrowUp}{ArrowLeft}')
    expect(document.activeElement).toBe(item('Citrus'))
    await keys('{Home}{ArrowUp}')
    expect(document.activeElement).toBe(item('Fruit'))
    expect(stops()).toEqual([item('Fruit')])
    // Collapse from inside: focus stays on the collapsed item (AC-36).
    await keys('{ArrowLeft}')
    expect(screen.queryByText('Apple')).toBeNull()
    expect(document.activeElement).toBe(item('Fruit'))
    // The stop is remembered when Tab leaves and comes back.
    await keys('{ArrowDown}')
    await tab()
    await tab(true)
    expect(document.activeElement).toBe(item('Nuts'))
  })

  it('AC-26 to AC-28: Enter selects, Space checks in checkable mode, keys are cancelled; disabled does neither', async () => {
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    let lastDefaultPrevented: boolean | undefined
    const onKeyDown = (e: KeyboardEvent) => {
      lastDefaultPrevented = e.defaultPrevented
    }
    window.addEventListener('keydown', onKeyDown)
    try {
      render(
        <Page
          checkable
          defaultExpandedKeys={['fruit', 'citrus']}
          onSelect={onSelect}
          onSelectionChange={onSelectionChange}
        />
      )
      await click(screen.getByRole('button', { name: 'before' }))
      await tab()
      await keys('{End}{ArrowUp}{ArrowUp}')
      expect(document.activeElement).toBe(item('Lemon'))
      await keys(' ')
      expect(lastDefaultPrevented).toBe(true)
      expect(onSelectionChange).toHaveBeenLastCalledWith(['lemon'])
      expect(item('Lemon')).toHaveAttribute('aria-checked', 'true')
      expect(onSelect).not.toHaveBeenCalled()
      await keys('{Enter}')
      expect(lastDefaultPrevented).toBe(true)
      expect(onSelect).toHaveBeenCalledExactlyOnceWith(
        'lemon',
        expect.objectContaining({ key: 'lemon' })
      )
      expect(item('Lemon')).toHaveAttribute('aria-selected', 'true')
      // Lime is disabled: reachable, but neither key acts on it.
      await keys('{ArrowDown}')
      expect(document.activeElement).toBe(item('Lime'))
      await keys(' {Enter}')
      expect(lastDefaultPrevented).toBe(true)
      expect(onSelectionChange).toHaveBeenCalledTimes(1)
      expect(onSelect).toHaveBeenCalledTimes(1)
    } finally {
      window.removeEventListener('keydown', onKeyDown)
    }
  })

  it('AC-29: keys on a button inside a label reach the button, not the tree', async () => {
    const onSelect = vi.fn()
    const onButton = vi.fn()
    render(
      <Page
        tree={[
          {
            key: 'a',
            label: (
              <span>
                A{' '}
                <button type="button" onClick={onButton}>
                  edit
                </button>
              </span>
            ),
          },
          { key: 'b', label: 'B' },
        ]}
        onSelect={onSelect}
      />
    )
    const edit = screen.getByRole('button', { name: 'edit' })
    await click(screen.getByRole('button', { name: 'before' }))
    await tab()
    await tab()
    expect(document.activeElement).toBe(edit)
    await keys('{ArrowDown}{Enter}')
    expect(document.activeElement).toBe(edit)
    expect(onButton).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('AC-35, AC-36: a click on the label focuses and selects; a click on an ancestor chevron moves focus to it', async () => {
    const onSelect = vi.fn()
    render(<Page defaultExpandedKeys={['fruit', 'citrus']} onSelect={onSelect} />)
    await click(screen.getByText('Lemon'))
    expect(document.activeElement).toBe(item('Lemon'))
    expect(stops()).toEqual([item('Lemon')])
    expect(onSelect).toHaveBeenCalledTimes(1)
    await click(item('Fruit').children[0])
    expect(screen.queryByText('Lemon')).toBeNull()
    expect(document.activeElement).toBe(item('Fruit'))
    expect(stops()).toEqual([item('Fruit')])
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('AC-36: an external collapse moves the stop and leaves focus alone', async () => {
    let collapse: () => void = () => {}
    function Controlled() {
      const [expanded, setExpanded] = useState(['fruit', 'citrus'])
      collapse = () => setExpanded([])
      return <Page expandedKeys={expanded} onExpandChange={setExpanded} />
    }
    render(<Controlled />)
    await click(screen.getByText('Lemon'))
    await click(screen.getByRole('button', { name: 'after' }))
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus')
    act(() => collapse())
    expect(stops()).toEqual([item('Fruit')])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'after' }))
    expect(focusSpy).not.toHaveBeenCalled()
    focusSpy.mockRestore()
  })

  it('AC-30, AC-32, AC-33: Chromium reads level, checked and a name without Expand/Toggle', async () => {
    render(
      <Tree
        data={data}
        checkable
        defaultExpandedKeys={['fruit', 'citrus']}
        defaultCheckedKeys={['lemon']}
        selectedKey="apple"
      />
    )
    const expected = [
      { name: 'Fruit', level: 1, checked: 'mixed', expanded: true },
      { name: 'Apple', level: 2, checked: 'false', selected: true },
      { name: 'Citrus', level: 2, checked: 'mixed', expanded: true },
      { name: 'Lemon', level: 3, checked: 'true' },
      { name: 'Lime', level: 3, checked: 'false' },
      { name: 'Nuts', level: 1, checked: 'false' },
    ]
    for (const [i, { name, ...states }] of expected.entries()) {
      const ax = await axItem(i + 1)
      expect(ax).toMatchObject({ role: 'treeitem', name })
      expect(ax!.properties).toMatchObject(states)
      if (!('selected' in states)) expect(ax!.properties).not.toHaveProperty('selected')
    }
  })
})

/* ─── AC-21 with real keys: fewer runs than the jsdom property ─── */

const KEYS = ['{ArrowDown}', '{ArrowUp}', '{ArrowRight}', '{ArrowLeft}', '{Home}', '{End}']

describe.skipIf(!realBrowser)('Tree APG: operation sequences under real input (AC-21)', () => {
  it('[property] after every real key or click: one stop, the one D13 picks, and focus in the tree is on it', async () => {
    await fc.assert(
      fc.asyncProperty(
        treeArb,
        fc.array(
          fc.oneof(
            { weight: 5, arbitrary: fc.constantFrom(...KEYS) },
            { weight: 1, arbitrary: fc.nat().map((n) => ({ click: n })) },
            { weight: 1, arbitrary: fc.array(fc.boolean(), { maxLength: 200 }) }
          ),
          { minLength: 1, maxLength: 12 }
        ),
        async (tree, ops) => {
          let setExpanded: (keys: string[]) => void = () => {}
          let expanded: string[] = []
          function Controlled() {
            const [keys, set] = useState<string[]>([])
            setExpanded = set
            expanded = keys
            return <Page tree={tree} expandedKeys={keys} onExpandChange={set} />
          }
          render(<Controlled />)
          let lastFocused: string | undefined
          try {
            await click(screen.getByRole('button', { name: 'before' }))
            await tab()
            for (const op of ops) {
              if (typeof op === 'string') {
                const active = document.activeElement
                if (
                  !(active instanceof HTMLElement) ||
                  active.getAttribute('role') !== 'treeitem'
                ) {
                  await click(screen.getByRole('button', { name: 'before' }))
                  await tab()
                }
                await keys(op)
              } else if ('click' in op) {
                const rows = screen.getAllByRole('treeitem')
                await click(rows[op.click % rows.length].lastElementChild!)
              } else {
                const next = parentKeys(tree).filter((_, i) => op[i])
                act(() => setExpanded(next))
              }
              const active = document.activeElement
              const inTree =
                active instanceof HTMLElement && active.getAttribute('role') === 'treeitem'
              if (inTree) lastFocused = labelOf(active)!
              const all = stops()
              expect(all).toHaveLength(1)
              const set = new Set(expanded)
              expect(screen.getAllByRole('treeitem').map(labelOf)).toEqual(
                visibleRows(tree, set).map((r) => r.node.key)
              )
              // Selection never moves the stop once something was focused.
              expect(labelOf(all[0])).toBe(expectedStop(tree, set, lastFocused, undefined))
              if (inTree) expect(active).toBe(all[0])
            }
          } finally {
            cleanup()
          }
        }
      ),
      { numRuns: 12 }
    )
  }, 120_000)
})

// Keeps the model import honest: every key in a generated tree is unique.
it('tree model: generated keys are unique', () => {
  fc.assert(
    fc.property(treeArb, (tree) => {
      const keys = allRows(tree).map((r) => r.node.key)
      expect(new Set(keys).size).toBe(keys.length)
    }),
    { numRuns: 50 }
  )
})
