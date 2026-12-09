import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Tree, type TreeNode } from './Tree'

const sampleData: TreeNode[] = [
  {
    key: 'root',
    label: 'Root',
    children: [
      {
        key: 'child-1',
        label: 'Child 1',
        children: [
          { key: 'grandchild-1', label: 'Grandchild 1' },
          { key: 'grandchild-2', label: 'Grandchild 2' },
        ],
      },
      { key: 'child-2', label: 'Child 2' },
    ],
  },
  { key: 'sibling', label: 'Sibling' },
]

const disabledData: TreeNode[] = [
  {
    key: 'root',
    label: 'Root',
    children: [
      { key: 'disabled-child', label: 'Disabled Child', disabled: true },
      { key: 'enabled-child', label: 'Enabled Child' },
    ],
  },
]

// Since 0.27 the chevron and the check box are visual only (`aria-hidden`
// spans, 0.27-structure D9, D12): a pointer still clicks them, and the state
// they show lives on the tree item (`aria-expanded`, `aria-checked`).
const item = (label: string) => screen.getByText(label).closest<HTMLElement>('[role="treeitem"]')!
/** The chevron: the item's first child (a blank spacer on a leaf). */
const expanderOf = (treeItem: Element) => treeItem.children[0] as HTMLElement
/** The check box: right after the chevron, in checkable mode. */
const checkboxOf = (treeItem: Element) => treeItem.children[1] as HTMLElement

describe('Tree', () => {
  it('renders tree nodes', () => {
    render(<Tree data={sampleData} defaultExpandedKeys={['root']} />)
    expect(screen.getByText('Root')).toBeInTheDocument()
    expect(screen.getByText('Child 1')).toBeInTheDocument()
    expect(screen.getByText('Child 2')).toBeInTheDocument()
    expect(screen.getByText('Sibling')).toBeInTheDocument()
  })

  it('expands/collapses nodes on click', async () => {
    const user = userEvent.setup()
    render(<Tree data={sampleData} />)

    // Children are not visible by default
    expect(screen.queryByText('Child 1')).not.toBeInTheDocument()

    // Click the chevron on Root
    await user.click(expanderOf(item('Root')))
    expect(screen.getByText('Child 1')).toBeInTheDocument()

    // Click again to collapse
    await user.click(expanderOf(item('Root')))
    expect(screen.queryByText('Child 1')).not.toBeInTheDocument()
  })

  it('shows children when expanded', async () => {
    const user = userEvent.setup()
    render(<Tree data={sampleData} />)

    await user.click(expanderOf(item('Root')))
    expect(screen.getByText('Child 1')).toBeInTheDocument()
    expect(screen.getByText('Child 2')).toBeInTheDocument()

    // Grandchildren should not be visible yet
    expect(screen.queryByText('Grandchild 1')).not.toBeInTheDocument()

    await user.click(expanderOf(item('Child 1')))
    expect(screen.getByText('Grandchild 1')).toBeInTheDocument()
    expect(screen.getByText('Grandchild 2')).toBeInTheDocument()
  })

  it('selects a node on click', async () => {
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(<Tree data={sampleData} defaultExpandedKeys={['root']} onSelect={onSelect} />)

    await user.click(screen.getByText('Child 2'))
    expect(onSelect).toHaveBeenCalledWith('child-2', expect.objectContaining({ key: 'child-2' }))
  })

  it('checkable mode renders checkboxes', () => {
    render(<Tree data={sampleData} defaultExpandedKeys={['root']} checkable checkedKeys={[]} />)
    const items = screen.getAllByRole('treeitem')
    expect(items.length).toBeGreaterThan(0)
    for (const treeItem of items) {
      expect(treeItem).toHaveAttribute('aria-checked', 'false')
      expect(checkboxOf(treeItem)).toHaveAttribute('aria-hidden', 'true')
    }
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('checking parent checks all children', async () => {
    const onSelectionChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        checkedKeys={[]}
        onSelectionChange={onSelectionChange}
      />
    )

    // Click the checkbox on Root
    const items = screen.getAllByRole('treeitem')
    // First item is Root
    await user.click(checkboxOf(items[0]))

    const checkedKeys: string[] = onSelectionChange.mock.calls[0][0]
    expect(checkedKeys).toContain('root')
    expect(checkedKeys).toContain('child-1')
    expect(checkedKeys).toContain('child-2')
    expect(checkedKeys).toContain('grandchild-1')
    expect(checkedKeys).toContain('grandchild-2')
  })

  it('unchecking all children unchecks parent', async () => {
    const onSelectionChange = vi.fn()
    const user = userEvent.setup()

    // Start with only child-2 checked (the only non-parent leaf under root
    // besides grandchild children) — we check grandchild-1 to then uncheck it
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        checkedKeys={['grandchild-1']}
        onSelectionChange={onSelectionChange}
      />
    )

    // Uncheck grandchild-1
    const items = screen.getAllByRole('treeitem')
    // grandchild-1 is the 3rd item (Root, Child 1, Grandchild 1)
    await user.click(checkboxOf(items[2]))

    const checkedKeys: string[] = onSelectionChange.mock.calls[0][0]
    expect(checkedKeys).not.toContain('grandchild-1')
    expect(checkedKeys).not.toContain('child-1')
    expect(checkedKeys).not.toContain('root')
  })

  it('partial children checked shows indeterminate on parent', () => {
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        checkedKeys={['grandchild-1']}
      />
    )

    const items = screen.getAllByRole('treeitem')
    // Root should be indeterminate (some descendants checked)
    expect(items[0]).toHaveAttribute('aria-checked', 'mixed')
    // Child 1 should also be indeterminate
    expect(items[1]).toHaveAttribute('aria-checked', 'mixed')
  })

  it('disabled nodes are not clickable', async () => {
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(<Tree data={disabledData} defaultExpandedKeys={['root']} onSelect={onSelect} />)

    await user.click(screen.getByText('Disabled Child'))
    expect(onSelect).not.toHaveBeenCalled()

    // Enabled child should work
    await user.click(screen.getByText('Enabled Child'))
    expect(onSelect).toHaveBeenCalledWith(
      'enabled-child',
      expect.objectContaining({ key: 'enabled-child' })
    )
  })

  it('defaultCheckedKeys sets initial uncontrolled checked state', () => {
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        defaultCheckedKeys={['grandchild-1']}
      />
    )

    const items = screen.getAllByRole('treeitem')
    // Item order: Root, Child 1, Grandchild 1, Grandchild 2, Child 2, Sibling
    expect(items[2]).toHaveAttribute('aria-checked', 'true')
    // Parents are indeterminate
    expect(items[0]).toHaveAttribute('aria-checked', 'mixed')
    expect(items[1]).toHaveAttribute('aria-checked', 'mixed')
  })

  it('updates uncontrolled checked state on click and fires onSelectionChange', async () => {
    const onSelectionChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        defaultCheckedKeys={[]}
        onSelectionChange={onSelectionChange}
      />
    )

    const items = screen.getAllByRole('treeitem')
    // Check grandchild-1 (3rd item)
    await user.click(checkboxOf(items[2]))

    // Internal state updated without a controlled checkedKeys prop
    expect(items[2]).toHaveAttribute('aria-checked', 'true')
    expect(items[0]).toHaveAttribute('aria-checked', 'mixed')
    expect(onSelectionChange).toHaveBeenCalledWith(expect.arrayContaining(['grandchild-1']))
  })

  it('controlled checkedKeys overrides defaultCheckedKeys', () => {
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        defaultCheckedKeys={['grandchild-1']}
        checkedKeys={[]}
      />
    )

    const items = screen.getAllByRole('treeitem')
    for (const treeItem of items) {
      expect(treeItem).toHaveAttribute('aria-checked', 'false')
    }
  })

  it('default expanded keys work', () => {
    render(<Tree data={sampleData} defaultExpandedKeys={['root', 'child-1']} />)
    expect(screen.getByText('Child 1')).toBeInTheDocument()
    expect(screen.getByText('Grandchild 1')).toBeInTheDocument()
    expect(screen.getByText('Grandchild 2')).toBeInTheDocument()
  })

  it('still supports the deprecated onCheckChange alias and warns', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onCheckChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        checkedKeys={[]}
        onCheckChange={onCheckChange}
      />
    )

    await user.click(checkboxOf(screen.getAllByRole('treeitem')[2]))

    expect(onCheckChange).toHaveBeenCalledWith(expect.arrayContaining(['grandchild-1']))
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('`onCheckChange` is deprecated'))
    warnSpy.mockRestore()
  })

  it('prefers onSelectionChange over deprecated onCheckChange when both provided', async () => {
    const onSelectionChange = vi.fn()
    const onCheckChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root', 'child-1']}
        checkable
        checkedKeys={[]}
        onSelectionChange={onSelectionChange}
        onCheckChange={onCheckChange}
      />
    )

    await user.click(checkboxOf(screen.getAllByRole('treeitem')[2]))

    expect(onSelectionChange).toHaveBeenCalledTimes(1)
    expect(onCheckChange).not.toHaveBeenCalled()
  })

  it('defaultSelectedKey sets initial uncontrolled selection', () => {
    render(<Tree data={sampleData} defaultExpandedKeys={['root']} defaultSelectedKey="child-2" />)
    const node = screen.getByText('Child 2').closest('[role="treeitem"]')
    expect(node).toHaveAttribute('aria-selected', 'true')
  })

  it('only the selected row carries the start-edge bar', () => {
    render(<Tree data={sampleData} defaultExpandedKeys={['root']} defaultSelectedKey="child-2" />)
    const hasBar = (row: Element) => row.className.split(' ').includes('before:border-s-2')
    const rows = screen.getAllByRole('treeitem')
    const selected = screen.getByText('Child 2').closest('[role="treeitem"]')!

    expect(hasBar(selected)).toBe(true)
    expect(selected.className).toContain('bg-accent')
    // The bar takes the ink paired with the `accent` fill it lies on.
    expect(selected.className.split(' ')).toContain('before:border-accent-foreground')
    expect(rows.filter(hasBar)).toEqual([selected])
  })

  it('updates uncontrolled selection on click', async () => {
    const user = userEvent.setup()
    render(<Tree data={sampleData} defaultExpandedKeys={['root']} defaultSelectedKey="child-2" />)

    await user.click(screen.getByText('Sibling'))

    expect(screen.getByText('Sibling').closest('[role="treeitem"]')).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByText('Child 2').closest('[role="treeitem"]')).not.toHaveAttribute(
      'aria-selected'
    )
  })

  it('controlled selectedKey overrides defaultSelectedKey', async () => {
    const user = userEvent.setup()
    render(
      <Tree
        data={sampleData}
        defaultExpandedKeys={['root']}
        selectedKey="child-2"
        defaultSelectedKey="sibling"
      />
    )

    expect(screen.getByText('Child 2').closest('[role="treeitem"]')).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByText('Sibling').closest('[role="treeitem"]')).not.toHaveAttribute(
      'aria-selected'
    )

    // Clicking another node does not change a controlled selection
    await user.click(screen.getByText('Sibling'))
    expect(screen.getByText('Child 2').closest('[role="treeitem"]')).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByText('Sibling').closest('[role="treeitem"]')).not.toHaveAttribute(
      'aria-selected'
    )
  })
})

describe('Tree interactive descendants (a11y-naming-click D12)', () => {
  it('a click on a button inside a label does not select the node', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onInner = vi.fn()
    render(
      <Tree
        data={[
          {
            key: 'a',
            label: (
              <>
                Node A{' '}
                <button type="button" onClick={onInner}>
                  Details
                </button>
              </>
            ),
          },
        ]}
        onSelect={onSelect}
      />
    )
    await user.click(screen.getByRole('button', { name: 'Details' }))
    expect(onInner).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()

    await user.click(screen.getByText(/Node A/))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('checkable: Enter on the focused tree item selects it, Space toggles its check (0.27 AC-26, AC-27)', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree
        data={[{ key: 'a', label: 'Node A' }]}
        checkable
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
      />
    )
    const treeItem = screen.getByRole('treeitem', { name: 'Node A' })
    treeItem.focus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('a', expect.objectContaining({ key: 'a' }))
    expect(onSelectionChange).not.toHaveBeenCalled()
    await user.keyboard(' ')
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a'])
    expect(treeItem).toHaveAttribute('aria-checked', 'true')
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})
