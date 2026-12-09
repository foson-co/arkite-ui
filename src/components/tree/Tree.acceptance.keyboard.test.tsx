import { act, cleanup, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tree, type TreeNode, type TreeProps } from './Tree'

// 0.27-structure S2 — independent acceptance tests under real input
// (pipeline-verifier, round 01): Playwright keyboard and pointer through
// `vitest/browser`; states and names from Chromium's AX tree over CDP
// (`getAXName(…, { properties: true })`). Skipped in jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')
const vb = () => import('vitest/browser')

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const data: TreeNode[] = [
  {
    key: 'a',
    label: 'Alpha',
    children: [
      { key: 'a1', label: 'Alpha one' },
      {
        key: 'a2',
        label: 'Alpha two',
        children: [
          { key: 'a2x', label: 'Deep x' },
          { key: 'a2y', label: 'Deep y', disabled: true },
        ],
      },
      {
        key: 'a3',
        label: 'Alpha three',
        disabled: true,
        children: [{ key: 'a3z', label: 'Hidden z' }],
      },
    ],
  },
  { key: 'b', label: 'Bravo' },
  { key: 'c', label: 'Charlie', children: [{ key: 'c1', label: 'Charlie one' }] },
]

const item = (label: string) =>
  screen.getByText(label, { exact: true }).closest<HTMLElement>('[role="treeitem"]')!
const focusedLabel = () =>
  document.activeElement?.getAttribute('role') === 'treeitem'
    ? document.activeElement.lastElementChild?.textContent
    : `<${document.activeElement?.tagName.toLowerCase()}>${document.activeElement?.textContent ?? ''}`
const stops = () =>
  Array.from(document.querySelectorAll('[role="treeitem"][tabindex="0"]')).map(
    (el) => el.lastElementChild?.textContent
  )
const rowSelector = (label: string) => {
  const rows = Array.from(document.querySelectorAll('[role="tree"] > [role="treeitem"]'))
  const n = rows.findIndex((r) => r.lastElementChild?.textContent === label) + 1
  return `[role="tree"] > [role="treeitem"]:nth-child(${n})`
}

function Page(props: Partial<TreeProps> & { tree?: TreeNode[] }) {
  const { tree = data, ...rest } = props
  return (
    <>
      <button type="button">before</button>
      <Tree data={tree} aria-label="Things" {...rest} />
      <button type="button">after</button>
    </>
  )
}

async function enterTree() {
  const { userEvent } = await vb()
  await userEvent.click(screen.getByRole('button', { name: 'before' }))
  await userEvent.tab()
}

describe.skipIf(!realBrowser)('Tree acceptance under real input', () => {
  it.each([false, true])(
    'AC-34 (checkable %s): Tab → stop, Tab → after, Shift+Tab → stop',
    async (checkable) => {
      const { userEvent } = await vb()
      render(<Page checkable={checkable} defaultExpandedKeys={['a', 'a2']} selectedKey="a1" />)
      await enterTree()
      expect(focusedLabel()).toBe('Alpha one')
      await userEvent.tab()
      expect(focusedLabel()).toBe('<button>after')
      await userEvent.tab({ shift: true })
      expect(focusedLabel()).toBe('Alpha one')
      await userEvent.tab({ shift: true })
      expect(focusedLabel()).toBe('<button>before')
    }
  )

  it('AC-34 / AC-20: after moving with arrows, Tab out and back returns to the last focused item', async () => {
    const { userEvent } = await vb()
    render(<Page defaultExpandedKeys={['a']} />)
    await enterTree()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(focusedLabel()).toBe('Alpha two')
    await userEvent.tab()
    expect(focusedLabel()).toBe('<button>after')
    await userEvent.tab({ shift: true })
    expect(focusedLabel()).toBe('Alpha two')
    expect(stops()).toEqual(['Alpha two'])
  })

  it('AC-22 / AC-23: arrows walk the visible items with no wrap; Home/End', async () => {
    const { userEvent } = await vb()
    render(<Page defaultExpandedKeys={['a', 'a2']} />)
    await enterTree()
    const order = [
      'Alpha',
      'Alpha one',
      'Alpha two',
      'Deep x',
      'Deep y',
      'Alpha three',
      'Bravo',
      'Charlie',
    ]
    for (let i = 1; i < order.length; i++) {
      await userEvent.keyboard('{ArrowDown}')
      expect(focusedLabel()).toBe(order[i])
      expect(stops()).toEqual([order[i]])
    }
    await userEvent.keyboard('{ArrowDown}')
    expect(focusedLabel()).toBe('Charlie')
    await userEvent.keyboard('{Home}')
    expect(focusedLabel()).toBe('Alpha')
    await userEvent.keyboard('{ArrowUp}')
    expect(focusedLabel()).toBe('Alpha')
    await userEvent.keyboard('{End}')
    expect(focusedLabel()).toBe('Charlie')
  })

  it('AC-24 / AC-25: Right expands then enters; Left goes to parent then collapses; collapsed root Left nothing', async () => {
    const { userEvent } = await vb()
    const onExpandChange = vi.fn()
    render(<Page onExpandChange={onExpandChange} />)
    await enterTree()
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedLabel()).toBe('Alpha')
    expect(item('Alpha')).toHaveAttribute('aria-expanded', 'true')
    expect(onExpandChange).toHaveBeenLastCalledWith(['a'])
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedLabel()).toBe('Alpha one')
    await userEvent.keyboard('{ArrowRight}') // leaf
    expect(focusedLabel()).toBe('Alpha one')
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{ArrowLeft}')
    expect(focusedLabel()).toBe('Alpha')
    await userEvent.keyboard('{ArrowLeft}')
    expect(focusedLabel()).toBe('Alpha')
    expect(item('Alpha')).toHaveAttribute('aria-expanded', 'false')
    expect(onExpandChange).toHaveBeenCalledTimes(2)
    await userEvent.keyboard('{ArrowLeft}')
    expect(focusedLabel()).toBe('Alpha')
    expect(onExpandChange).toHaveBeenCalledTimes(2)
  })

  it('AC-26 / AC-27: checkable — Space checks (page does not scroll), Enter selects; AC-28 disabled does neither', async () => {
    const { userEvent } = await vb()
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <div style={{ height: 3000 }}>
        <Page
          checkable
          defaultExpandedKeys={['a']}
          onSelect={onSelect}
          onSelectionChange={onSelectionChange}
        />
      </div>
    )
    window.scrollTo(0, 0)
    await enterTree()
    await userEvent.keyboard('{ArrowDown}') // Alpha one
    await userEvent.keyboard(' ')
    expect(onSelectionChange).toHaveBeenCalledTimes(1)
    expect(onSelectionChange.mock.calls[0][0]).toEqual(['a1'])
    expect(onSelect).not.toHaveBeenCalled()
    expect(item('Alpha one')).toHaveAttribute('aria-checked', 'true')
    expect(item('Alpha')).toHaveAttribute('aria-checked', 'mixed')
    expect(window.scrollY).toBe(0)
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0][0]).toBe('a1')
    expect(onSelectionChange).toHaveBeenCalledTimes(1)
    // Disabled Alpha three: focusable, Enter/Space inert, no scroll.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(focusedLabel()).toBe('Alpha three')
    await userEvent.keyboard(' ')
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelectionChange).toHaveBeenCalledTimes(1)
    expect(window.scrollY).toBe(0)
    // ArrowRight still expands a disabled parent (D16).
    await userEvent.keyboard('{ArrowRight}')
    expect(item('Alpha three')).toHaveAttribute('aria-expanded', 'true')
  })

  it('AC-26: not checkable — Space selects', async () => {
    const { userEvent } = await vb()
    const onSelect = vi.fn()
    render(<Page onSelect={onSelect} />)
    await enterTree()
    await userEvent.keyboard('{ArrowDown} ')
    expect(onSelect).toHaveBeenCalledWith('b', data[1])
    expect(item('Bravo')).toHaveAttribute('aria-selected', 'true')
  })

  it('AC-29 / AC-34 / D17: a button in a label is its own Tab stop; its Enter/Space click it, not the tree', async () => {
    const { userEvent } = await vb()
    const onSelect = vi.fn()
    const onEdit = vi.fn()
    const tree: TreeNode[] = [
      {
        key: 'r',
        label: (
          <span>
            Root{' '}
            <button type="button" onClick={onEdit}>
              edit
            </button>
          </span>
        ),
        children: [{ key: 'r1', label: 'Child' }],
      },
      { key: 's', label: 'Sibling' },
    ]
    render(<Page tree={tree} onSelect={onSelect} />)
    await enterTree()
    expect(document.activeElement?.getAttribute('role')).toBe('treeitem')
    await userEvent.tab()
    expect(focusedLabel()).toBe('<button>edit')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await userEvent.keyboard('{ArrowDown}{ArrowRight}')
    expect(onEdit).toHaveBeenCalledTimes(2)
    expect(onSelect).not.toHaveBeenCalled()
    expect(focusedLabel()).toBe('<button>edit')
    expect(document.querySelector('[aria-expanded="true"]')).toBeNull()
  })

  it('AC-35: a real click on a label focuses, selects and makes it the stop; disabled: focus, no select', async () => {
    const { userEvent } = await vb()
    const onSelect = vi.fn()
    render(<Page defaultExpandedKeys={['a']} onSelect={onSelect} />)
    await userEvent.click(screen.getByText('Bravo'))
    expect(focusedLabel()).toBe('Bravo')
    expect(stops()).toEqual(['Bravo'])
    expect(onSelect).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByText('Alpha three'))
    expect(focusedLabel()).toBe('Alpha three')
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('AC-35: a real click on the chevron only toggles; on the check box only checks', async () => {
    const { userEvent } = await vb()
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    // No stylesheet in this project: give the empty, unchecked box a size so
    // a real pointer can hit it (it is 16x16 with the real CSS).
    const style = document.createElement('style')
    style.textContent =
      '[role="treeitem"] > span { display: inline-block; min-width: 16px; min-height: 16px }'
    document.head.appendChild(style)
    render(<Page checkable onSelect={onSelect} onSelectionChange={onSelectionChange} />)
    await userEvent.click(item('Charlie').children[0])
    expect(item('Charlie')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(item('Bravo').children[1])
    expect(onSelectionChange).toHaveBeenCalledWith(['b'])
    expect(onSelect).not.toHaveBeenCalled()
    style.remove()
  })

  it('AC-36: clicking an ancestor chevron to collapse moves focus to that ancestor', async () => {
    const { userEvent } = await vb()
    render(<Page defaultExpandedKeys={['a', 'a2']} />)
    await userEvent.click(screen.getByText('Deep x'))
    expect(focusedLabel()).toBe('Deep x')
    await userEvent.click(item('Alpha').children[0])
    expect(focusedLabel()).toBe('Alpha')
    expect(stops()).toEqual(['Alpha'])
  })

  it('AC-36 / D14: an external collapse hiding the focused item moves only the stop', async () => {
    const { userEvent } = await vb()
    let setExp: (k: string[]) => void = () => {}
    function Ctl() {
      const [exp, set] = useState(['a', 'a2'])
      setExp = set
      return <Page expandedKeys={exp} onExpandChange={set} />
    }
    render(<Ctl />)
    await userEvent.click(screen.getByText('Deep x'))
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus')
    act(() => setExp(['a']))
    expect(stops()).toEqual(['Alpha two'])
    expect(focusSpy).not.toHaveBeenCalled()
    act(() => setExp([]))
    expect(stops()).toEqual(['Alpha'])
    // Tab back in lands on the fallback stop.
    await userEvent.click(screen.getByRole('button', { name: 'before' }))
    await userEvent.tab()
    expect(focusedLabel()).toBe('Alpha')
  })

  it('AC-37: deleting the focused node from data → D13 fallback stop, no error, Tab reaches it', async () => {
    const { userEvent } = await vb()
    const error = vi.spyOn(console, 'error')
    let setTree: (t: TreeNode[]) => void = () => {}
    function Ctl() {
      const [t, set] = useState(data)
      setTree = set
      return <Page tree={t} defaultExpandedKeys={['a']} selectedKey="c" />
    }
    render(<Ctl />)
    await userEvent.click(screen.getByText('Alpha one'))
    act(() =>
      setTree(data.map((n) => (n.key === 'a' ? { ...n, children: n.children!.slice(1) } : n)))
    )
    expect(stops()).toEqual(['Charlie'])
    await userEvent.click(screen.getByRole('button', { name: 'before' }))
    await userEvent.tab()
    expect(focusedLabel()).toBe('Charlie')
    expect(error).not.toHaveBeenCalled()
  })

  it('AC-30 / AC-31 / AC-32 / AC-33: Chromium level, selected, expanded, checked (3 states), names without Expand/Toggle', async () => {
    const { commands } = await vb()
    render(
      <Page
        checkable
        defaultExpandedKeys={['a', 'a2']}
        defaultCheckedKeys={['a2x']}
        selectedKey="a1"
      />
    )
    const expect3 = async (label: string, want: Record<string, unknown>) => {
      const ax = await commands.getAXName(rowSelector(label), { properties: true })
      expect(ax?.role).toBe('treeitem')
      expect(ax?.name).toBe(label)
      expect(ax?.name).not.toMatch(/expand|collapse|toggle/i)
      for (const [k, v] of Object.entries(want))
        expect(ax?.properties?.[k], `${label}.${k}`).toBe(v)
      return ax!
    }
    await expect3('Alpha', { level: 1, expanded: true, checked: 'mixed' })
    const one = await expect3('Alpha one', { level: 2, checked: 'false', selected: true })
    expect(one.properties?.expanded).toBeUndefined()
    const two = await expect3('Alpha two', { level: 2, expanded: true, checked: 'mixed' })
    expect(two.properties?.selected).not.toBe(true)
    await expect3('Deep x', { level: 3, checked: 'true' })
    await expect3('Deep y', { level: 3, checked: 'false', disabled: true })
    await expect3('Alpha three', { level: 2, expanded: false })
    // No checkbox anywhere in Chromium's view of the tree.
    expect(
      document.querySelector('[role="tree"] [role="checkbox"], [role="tree"] button')
    ).toBeNull()
  })

  it('AC-31: Chromium reports selected only on the selected item (no "not selected" on the others)', async () => {
    const { commands } = await vb()
    render(<Page selectedKey="b" />)
    const b = await commands.getAXName(rowSelector('Bravo'), { properties: true })
    const a = await commands.getAXName(rowSelector('Alpha'), { properties: true })
    expect(b?.properties?.selected).toBe(true)
    expect(a?.properties?.selected).not.toBe(true)
    expect(item('Alpha')).not.toHaveAttribute('aria-selected')
  })
})

/* ─── AC-21 under real input: a smaller property run ─── */

type Op = { k: string } | { click: number } | { chevron: number } | { out: true }

describe.skipIf(!realBrowser)('Tree acceptance AC-21 [property] real input', () => {
  it('[property] AC-21: after each real key/click: one stop, visible, focus-in-tree is the stop', async () => {
    const { userEvent } = await vb()
    const opArb: fc.Arbitrary<Op> = fc.oneof(
      {
        weight: 5,
        arbitrary: fc
          .constantFrom(
            '{ArrowDown}',
            '{ArrowUp}',
            '{Home}',
            '{End}',
            '{ArrowRight}',
            '{ArrowLeft}',
            '{Enter}',
            ' '
          )
          .map((k) => ({ k })),
      },
      { weight: 2, arbitrary: fc.nat().map((click) => ({ click })) },
      { weight: 1, arbitrary: fc.nat().map((chevron) => ({ chevron })) },
      { weight: 1, arbitrary: fc.constant({ out: true as const }) }
    )
    await fc.assert(
      fc.asyncProperty(
        fc.boolean(),
        fc.array(opArb, { minLength: 3, maxLength: 12 }),
        async (checkable, ops) => {
          cleanup()
          render(<Page checkable={checkable} />)
          for (const op of ops) {
            const rows = Array.from(document.querySelectorAll<HTMLElement>('[role="treeitem"]'))
            if ('k' in op) {
              if (document.activeElement?.getAttribute('role') !== 'treeitem') await enterTree()
              await userEvent.keyboard(op.k)
            } else if ('click' in op) {
              await userEvent.click(rows[op.click % rows.length].lastElementChild!)
            } else if ('chevron' in op) {
              const parents = rows.filter((r) => r.hasAttribute('aria-expanded'))
              await userEvent.click(parents[op.chevron % parents.length].children[0])
            } else {
              await userEvent.click(screen.getByRole('button', { name: 'after' }))
            }
            const s = Array.from(document.querySelectorAll('[role="treeitem"][tabindex="0"]'))
            expect(s).toHaveLength(1)
            expect(s[0].isConnected).toBe(true)
            const active = document.activeElement
            if (active?.getAttribute('role') === 'treeitem') expect(active).toBe(s[0])
          }
        }
      ),
      { numRuns: 12 }
    )
  })
})
