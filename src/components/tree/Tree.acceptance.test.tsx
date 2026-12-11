import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { __resetWarnings } from '../../utils/deprecate'
import { INTERACTIVE_SELECTOR } from '../../utils/interactive-target'
import { Tree, type TreeNode, type TreeProps } from './Tree'

// 0.27-structure S2 — independent acceptance tests (pipeline-verifier,
// round 01). Written from 00-proposal.md AC-20 to AC-41, D13/D14/D16 and
// Design I-3 to I-7, with a reference model of its own (not the builder's
// __fixtures__/tree-model.ts). jsdom: DOM attributes and dispatched keys;
// real input and Chromium's AX tree are in Tree.acceptance.keyboard.test.tsx.

beforeEach(() => __resetWarnings())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/* ─── Reference model ─── */

interface Info {
  node: TreeNode
  parent?: string
  level: number
  setsize: number
  posinset: number
}

function index(data: TreeNode[]): Map<string, Info> {
  const out = new Map<string, Info>()
  const walk = (nodes: TreeNode[], level: number, parent?: string) =>
    nodes.forEach((node, i) => {
      out.set(node.key, { node, parent, level, setsize: nodes.length, posinset: i + 1 })
      if (node.children) walk(node.children, level + 1, node.key)
    })
  walk(data, 1)
  return out
}

function visibleKeys(data: TreeNode[], expanded: ReadonlySet<string>): string[] {
  const out: string[] = []
  const walk = (nodes: TreeNode[]) =>
    nodes.forEach((n) => {
      out.push(n.key)
      if (n.children?.length && expanded.has(n.key)) walk(n.children)
    })
  walk(data)
  return out
}

const hasKids = (n: TreeNode) => (n.children?.length ?? 0) > 0

/** D13: last focused if visible → nearest visible ancestor → selected if visible → first root. */
function stopOf(
  info: Map<string, Info>,
  visible: string[],
  lastFocused: string | undefined,
  selected: string | undefined
): string | undefined {
  let k = lastFocused
  while (k !== undefined && !visible.includes(k)) k = info.get(k)?.parent
  if (k !== undefined) return k
  if (selected !== undefined && visible.includes(selected)) return selected
  return visible[0]
}

function descendants(n: TreeNode): string[] {
  return (n.children ?? []).flatMap((c) => [c.key, ...descendants(c)])
}

/** Expected aria-checked from the checked key set (baseline semantics, AC-38). */
function checkedAttr(n: TreeNode, checked: ReadonlySet<string>): 'true' | 'false' | 'mixed' {
  if (!hasKids(n)) return checked.has(n.key) ? 'true' : 'false'
  const d = descendants(n)
  const c = d.filter((k) => checked.has(k)).length
  if (c === 0) return 'false'
  if (c === d.length) return 'true'
  return 'mixed'
}

/* ─── Arbitraries ─── */

const shapeArb = (depth: number): fc.Arbitrary<Array<{ d: boolean; c: unknown[] }>> =>
  fc.array(
    fc.record({
      d: fc.oneof(
        { weight: 3, arbitrary: fc.constant(false) },
        { weight: 1, arbitrary: fc.constant(true) }
      ),
      c: (depth > 1
        ? fc.oneof(fc.constant<unknown[]>([]), shapeArb(depth - 1))
        : fc.constant<unknown[]>([])) as fc.Arbitrary<unknown[]>,
    }),
    { minLength: 1, maxLength: 5 }
  )

function build(shape: Array<{ d: boolean; c: unknown[] }>, prefix: string): TreeNode[] {
  return shape.map((s, i) => {
    const key = `${prefix}${i + 1}`
    const kids = s.c as Array<{ d: boolean; c: unknown[] }>
    return {
      key,
      label: `L${key}`,
      disabled: s.d || undefined,
      children: kids.length ? build(kids, `${key}-`) : undefined,
    }
  })
}

/** 1 to 4 levels, 1 to 5 nodes per level, some disabled (AC-21). */
const forestArb = shapeArb(4).map((s) => build(s, 'k'))

/* ─── Helpers ─── */

const items = () => Array.from(document.querySelectorAll<HTMLElement>('[role="treeitem"]'))
const itemByKey = (key: string) =>
  screen.getByText(`L${key}`).closest<HTMLElement>('[role="treeitem"]')!
const keyOf = (el: Element) => (el.lastElementChild!.textContent ?? '').slice(1)
const stopKeys = () =>
  items()
    .filter((el) => el.getAttribute('tabindex') === '0')
    .map(keyOf)

const sample: TreeNode[] = [
  {
    key: 'a',
    label: 'La',
    children: [
      { key: 'a1', label: 'La1' },
      {
        key: 'a2',
        label: 'La2',
        children: [
          { key: 'a2x', label: 'La2x' },
          { key: 'a2y', label: 'La2y', disabled: true },
        ],
      },
      { key: 'a3', label: 'La3', disabled: true, children: [{ key: 'a3z', label: 'La3z' }] },
    ],
  },
  { key: 'b', label: 'Lb' },
  { key: 'c', label: 'Lc', children: [{ key: 'c1', label: 'Lc1' }] },
]

function key(el: HTMLElement, k: string) {
  return fireEvent.keyDown(el, { key: k })
}

/* ─── AC-20 ─── */

describe('AC-20 single tab stop and initial stop (D13)', () => {
  it('AC-20: no selection → the first root is the only stop; all others tabindex -1', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a', 'a2']} />)
    expect(stopKeys()).toEqual(['a'])
    for (const el of items()) expect(['0', '-1']).toContain(el.getAttribute('tabindex'))
  })

  it('AC-20: a visible selected node is the stop', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a', 'a2']} selectedKey="a2x" />)
    expect(stopKeys()).toEqual(['a2x'])
  })

  it('AC-20: a hidden selected node → the first root (not its ancestor)', () => {
    render(<Tree data={sample} selectedKey="a2x" />)
    expect(stopKeys()).toEqual(['a'])
  })

  it('AC-20 / D13: a disabled selected node can be the stop', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a', 'a2']} selectedKey="a2y" />)
    expect(stopKeys()).toEqual(['a2y'])
  })

  it('AC-20: the tree element itself is never a tab stop', () => {
    render(<Tree data={sample} />)
    expect(screen.getByRole('tree')).not.toHaveAttribute('tabindex')
  })
})

/* ─── AC-22 to AC-29: keys ─── */

describe('AC-22..AC-29 keys (dispatched)', () => {
  it('AC-22: ArrowDown/Up move in visible order, preventDefault, no wrap at the ends', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a']} />)
    const order = ['a', 'a1', 'a2', 'a3', 'b', 'c']
    itemByKey('a').focus()
    for (let i = 1; i < order.length; i++) {
      const notCancelled = key(document.activeElement as HTMLElement, 'ArrowDown')
      expect(notCancelled).toBe(false)
      expect(keyOf(document.activeElement!)).toBe(order[i])
      expect(stopKeys()).toEqual([order[i]])
    }
    key(document.activeElement as HTMLElement, 'ArrowDown')
    expect(keyOf(document.activeElement!)).toBe('c')
    for (let i = order.length - 2; i >= 0; i--) {
      key(document.activeElement as HTMLElement, 'ArrowUp')
      expect(keyOf(document.activeElement!)).toBe(order[i])
    }
    key(document.activeElement as HTMLElement, 'ArrowUp')
    expect(keyOf(document.activeElement!)).toBe('a')
  })

  it('AC-23: Home/End go to the first/last visible item', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a', 'c']} />)
    itemByKey('a2').focus()
    expect(key(itemByKey('a2'), 'End')).toBe(false)
    expect(keyOf(document.activeElement!)).toBe('c1')
    key(document.activeElement as HTMLElement, 'Home')
    expect(keyOf(document.activeElement!)).toBe('a')
  })

  it('AC-24: ArrowRight on a collapsed parent expands, focus stays, onExpandChange once with the next set (uncontrolled)', () => {
    const onExpandChange = vi.fn()
    render(<Tree data={sample} onExpandChange={onExpandChange} />)
    itemByKey('a').focus()
    expect(key(itemByKey('a'), 'ArrowRight')).toBe(false)
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    expect(onExpandChange).toHaveBeenCalledWith(['a'])
    expect(itemByKey('a')).toHaveAttribute('aria-expanded', 'true')
    expect(keyOf(document.activeElement!)).toBe('a')
    // Expanded → first child
    key(itemByKey('a'), 'ArrowRight')
    expect(keyOf(document.activeElement!)).toBe('a1')
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    // Leaf → nothing
    key(itemByKey('a1'), 'ArrowRight')
    expect(keyOf(document.activeElement!)).toBe('a1')
    expect(onExpandChange).toHaveBeenCalledTimes(1)
  })

  it('AC-24 controlled: onExpandChange once with the next set; the view follows only the prop', () => {
    const onExpandChange = vi.fn()
    render(<Tree data={sample} expandedKeys={['c']} onExpandChange={onExpandChange} />)
    itemByKey('a').focus()
    key(itemByKey('a'), 'ArrowRight')
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    expect(new Set(onExpandChange.mock.calls[0][0])).toEqual(new Set(['c', 'a']))
    expect(itemByKey('a')).toHaveAttribute('aria-expanded', 'false')
  })

  it('AC-25: ArrowLeft collapses an expanded node (focus stays), else goes to the parent; nothing on a collapsed root', () => {
    const onExpandChange = vi.fn()
    render(<Tree data={sample} defaultExpandedKeys={['a', 'a2']} onExpandChange={onExpandChange} />)
    act(() => itemByKey('a2x').focus())
    key(itemByKey('a2x'), 'ArrowLeft') // leaf → parent
    expect(keyOf(document.activeElement!)).toBe('a2')
    expect(onExpandChange).not.toHaveBeenCalled()
    key(itemByKey('a2'), 'ArrowLeft') // expanded → collapse
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    expect(onExpandChange).toHaveBeenCalledWith(['a'])
    expect(keyOf(document.activeElement!)).toBe('a2')
    key(itemByKey('a2'), 'ArrowLeft') // collapsed → parent
    expect(keyOf(document.activeElement!)).toBe('a')
    key(itemByKey('a'), 'ArrowLeft') // expanded root → collapse
    expect(itemByKey('a')).toHaveAttribute('aria-expanded', 'false')
    expect(keyOf(document.activeElement!)).toBe('a')
    const calls = onExpandChange.mock.calls.length
    expect(key(itemByKey('a'), 'ArrowLeft')).toBe(false) // collapsed root → nothing
    expect(keyOf(document.activeElement!)).toBe('a')
    expect(onExpandChange).toHaveBeenCalledTimes(calls)
  })

  it('AC-25: ArrowLeft on a leaf root does nothing', () => {
    render(<Tree data={sample} />)
    itemByKey('b').focus()
    key(itemByKey('b'), 'ArrowLeft')
    expect(keyOf(document.activeElement!)).toBe('b')
  })

  it('AC-26: Enter and (not checkable) Space call onSelect(key, node) once each and select (uncontrolled)', () => {
    const onSelect = vi.fn()
    render(<Tree data={sample} onSelect={onSelect} />)
    itemByKey('b').focus()
    expect(key(itemByKey('b'), 'Enter')).toBe(false)
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenLastCalledWith('b', sample[1])
    expect(itemByKey('b')).toHaveAttribute('aria-selected', 'true')
    itemByKey('c').focus()
    expect(key(itemByKey('c'), ' ')).toBe(false)
    expect(onSelect).toHaveBeenCalledTimes(2)
    expect(onSelect).toHaveBeenLastCalledWith('c', sample[2])
    expect(itemByKey('c')).toHaveAttribute('aria-selected', 'true')
    expect(itemByKey('b')).not.toHaveAttribute('aria-selected')
  })

  it('AC-27: checkable Space toggles the check like a click on the box — same onSelectionChange args, no onSelect, preventDefault', () => {
    for (const target of ['a', 'a2', 'a2x', 'c1']) {
      const viaSpace = vi.fn()
      const viaClick = vi.fn()
      const onSelect = vi.fn()
      render(
        <Tree
          data={sample}
          checkable
          defaultExpandedKeys={['a', 'a2', 'c']}
          defaultCheckedKeys={['a1']}
          onSelectionChange={viaSpace}
          onSelect={onSelect}
        />
      )
      itemByKey(target).focus()
      expect(key(itemByKey(target), ' ')).toBe(false)
      expect(onSelect).not.toHaveBeenCalled()
      cleanup()
      render(
        <Tree
          data={sample}
          checkable
          defaultExpandedKeys={['a', 'a2', 'c']}
          defaultCheckedKeys={['a1']}
          onSelectionChange={viaClick}
        />
      )
      // The check box is the aria-hidden span after the chevron slot.
      fireEvent.click(itemByKey(target).children[1])
      expect(viaSpace.mock.calls).toEqual(viaClick.mock.calls)
      expect(viaSpace).toHaveBeenCalledTimes(1)
      cleanup()
    }
  })

  it('AC-27: checkable with only onCheckChange — Space calls it (deprecation warning) and not onSelect', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onCheckChange = vi.fn()
    const onSelect = vi.fn()
    render(<Tree data={sample} checkable onCheckChange={onCheckChange} onSelect={onSelect} />)
    itemByKey('b').focus()
    key(itemByKey('b'), ' ')
    expect(onCheckChange).toHaveBeenCalledWith(['b'])
    expect(onSelect).not.toHaveBeenCalled()
    expect(warn.mock.calls.some((c) => String(c[0]).includes('onCheckChange'))).toBe(true)
  })

  it('AC-27: checkable Enter selects and does not check', () => {
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree data={sample} checkable onSelect={onSelect} onSelectionChange={onSelectionChange} />
    )
    itemByKey('b').focus()
    key(itemByKey('b'), 'Enter')
    expect(onSelect).toHaveBeenCalledWith('b', sample[1])
    expect(onSelectionChange).not.toHaveBeenCalled()
  })

  it('AC-28: disabled item — Enter/Space neither select nor check (still cancelled); arrows move; Right/Left expand/collapse', () => {
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    const onExpandChange = vi.fn()
    render(
      <Tree
        data={sample}
        checkable
        defaultExpandedKeys={['a']}
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
        onExpandChange={onExpandChange}
      />
    )
    const a3 = itemByKey('a3')
    a3.focus()
    expect(key(a3, 'Enter')).toBe(false)
    expect(key(a3, ' ')).toBe(false)
    expect(onSelect).not.toHaveBeenCalled()
    expect(onSelectionChange).not.toHaveBeenCalled()
    key(a3, 'ArrowRight')
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    expect(itemByKey('a3')).toHaveAttribute('aria-expanded', 'true')
    key(itemByKey('a3'), 'ArrowLeft')
    expect(itemByKey('a3')).toHaveAttribute('aria-expanded', 'false')
    key(itemByKey('a3'), 'ArrowDown')
    expect(keyOf(document.activeElement!)).toBe('b')
    key(itemByKey('b'), 'ArrowUp')
    expect(keyOf(document.activeElement!)).toBe('a3')
  })

  it('AC-28 non-checkable disabled: Space also does not select', () => {
    const onSelect = vi.fn()
    render(<Tree data={sample} defaultExpandedKeys={['a']} onSelect={onSelect} />)
    itemByKey('a3').focus()
    key(itemByKey('a3'), ' ')
    key(itemByKey('a3'), 'Enter')
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('AC-29: keys whose target is a control inside the label are not handled', () => {
    const onSelect = vi.fn()
    const onBtn = vi.fn()
    const data: TreeNode[] = [
      {
        key: 'r',
        label: (
          <>
            Lr{' '}
            <button type="button" onClick={onBtn}>
              edit
            </button>
          </>
        ),
        children: [{ key: 'r1', label: 'Lr1' }],
      },
      { key: 's', label: 'Ls' },
    ]
    render(<Tree data={data} onSelect={onSelect} />)
    const btn = screen.getByRole('button', { name: 'edit' })
    btn.focus()
    for (const k of ['ArrowDown', 'ArrowRight', 'End', 'Enter', ' ', 'Home', 'ArrowLeft']) {
      expect(fireEvent.keyDown(btn, { key: k })).toBe(true) // not cancelled
    }
    expect(document.activeElement).toBe(btn)
    expect(onSelect).not.toHaveBeenCalled()
    expect(screen.getByText('Lr', { exact: false }).closest('[role="treeitem"]')).toHaveAttribute(
      'aria-expanded',
      'false'
    )
  })

  it('other keys are not cancelled', () => {
    render(<Tree data={sample} />)
    itemByKey('a').focus()
    for (const k of ['a', 'Tab', 'Escape', 'PageDown', '*']) {
      expect(key(itemByKey('a'), k)).toBe(true)
    }
  })
})

/* ─── AC-30 to AC-33 ARIA ─── */

describe('AC-30..AC-33 ARIA output', () => {
  it('[property] AC-30 (I-4): level/setsize/posinset equal the reference for any tree and expansion', () => {
    fc.assert(
      fc.property(
        forestArb,
        fc.infiniteStream(fc.boolean()),
        fc.boolean(),
        (data, coin, checkable) => {
          cleanup()
          const info = index(data)
          const expanded = new Set([...info.keys()].filter(() => coin.next().value))
          render(<Tree data={data} expandedKeys={[...expanded]} checkable={checkable} />)
          const vis = visibleKeys(data, expanded)
          expect(items().map(keyOf)).toEqual(vis)
          for (const el of items()) {
            const i = info.get(keyOf(el))!
            expect(el.getAttribute('aria-level')).toBe(String(i.level))
            expect(el.getAttribute('aria-setsize')).toBe(String(i.setsize))
            expect(el.getAttribute('aria-posinset')).toBe(String(i.posinset))
          }
        }
      ),
      { numRuns: 150 }
    )
  })

  it('AC-31: aria-selected only "true" on the selected item; aria-expanded only on parents; aria-disabled on disabled', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a', 'a2']} selectedKey="a1" />)
    for (const el of items()) {
      const k = keyOf(el)
      if (k === 'a1') expect(el).toHaveAttribute('aria-selected', 'true')
      else expect(el).not.toHaveAttribute('aria-selected')
      const node = index(sample).get(k)!.node
      if (hasKids(node)) expect(el).toHaveAttribute('aria-expanded')
      else expect(el).not.toHaveAttribute('aria-expanded')
      if (node.disabled) expect(el).toHaveAttribute('aria-disabled', 'true')
      else expect(el.getAttribute('aria-disabled')).not.toBe('true')
    }
  })

  it('AC-31: no selection → no item has aria-selected at all', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a']} />)
    expect(document.querySelectorAll('[aria-selected]')).toHaveLength(0)
  })

  it('[property] AC-32 (I-6): aria-checked equals the reference state of the reported keys after random Space/clicks', () => {
    fc.assert(
      fc.property(
        forestArb,
        fc.array(fc.tuple(fc.nat(), fc.boolean()), { minLength: 1, maxLength: 8 }),
        (data, ops) => {
          cleanup()
          const info = index(data)
          let reported = new Set<string>()
          const all = [...info.keys()]
          render(
            <Tree
              data={data}
              checkable
              expandedKeys={all}
              onSelectionChange={(k) => (reported = new Set(k))}
            />
          )
          for (const [n, viaSpace] of ops) {
            const k = all[n % all.length]
            const el = itemByKey(k)
            if (viaSpace) {
              el.focus()
              key(el, ' ')
            } else fireEvent.click(el.children[1])
          }
          for (const el of items()) {
            const node = info.get(keyOf(el))!.node
            expect(el.getAttribute('aria-checked')).toBe(checkedAttr(node, reported))
          }
          expect(document.querySelector('[role="checkbox"]')).toBeNull()
        }
      ),
      { numRuns: 120 }
    )
  }, 180_000)

  it('AC-32: the check box visual is aria-hidden; no aria-checked without checkable', () => {
    render(<Tree data={sample} checkable defaultExpandedKeys={['a']} />)
    for (const el of items()) {
      expect(el.children[1]).toHaveAttribute('aria-hidden', 'true')
      expect(el.querySelector('[role="checkbox"]')).toBeNull()
    }
    cleanup()
    render(<Tree data={sample} defaultExpandedKeys={['a']} />)
    expect(document.querySelectorAll('[aria-checked]')).toHaveLength(0)
  })

  it('AC-33 (I-7): Tree-generated elements inside a treeitem match no INTERACTIVE_SELECTOR; chevron is aria-hidden, no role, no tabindex', () => {
    render(<Tree data={sample} checkable defaultExpandedKeys={['a', 'a2', 'a3', 'c']} />)
    for (const el of items()) {
      // Exclude the label subtree (consumer content).
      const label = el.lastElementChild!
      for (const child of Array.from(el.querySelectorAll('*'))) {
        if (label.contains(child)) continue
        expect(child.matches(INTERACTIVE_SELECTOR), child.outerHTML).toBe(false)
        expect(child.hasAttribute('role')).toBe(false)
        expect(child.hasAttribute('tabindex')).toBe(false)
      }
      expect(
        el.children[0].getAttribute('aria-hidden') === 'true' ||
          el.children[0].childElementCount === 0
      ).toBe(true)
    }
  })
})

/* ─── AC-35 to AC-37 ─── */

describe('AC-35..AC-37 pointer, collapse and data changes', () => {
  it('AC-35: label click selects (not disabled); chevron click only toggles; box click only checks; label control and portal do not select', () => {
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    const onExpandChange = vi.fn()
    const onBtn = vi.fn()
    const data: TreeNode[] = [
      ...sample,
      {
        key: 'x',
        label: (
          <>
            Lx{' '}
            <a href="#x" onClick={(e) => (e.preventDefault(), onBtn())}>
              open
            </a>
          </>
        ),
      },
    ]
    render(
      <Tree
        data={data}
        checkable
        defaultExpandedKeys={['a']}
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
        onExpandChange={onExpandChange}
      />
    )
    fireEvent.click(screen.getByText('La1'))
    expect(onSelect).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByText('La3')) // disabled
    expect(onSelect).toHaveBeenCalledTimes(1)
    fireEvent.click(itemByKey('a2').children[0]) // chevron
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledTimes(1)
    fireEvent.click(itemByKey('b').children[1]) // check box
    expect(onSelectionChange).toHaveBeenCalledWith(['b'])
    expect(onSelect).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('link', { name: 'open' }))
    expect(onBtn).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('AC-36: hidden stop → nearest visible ancestor (external collapse); no focus() call (D14)', () => {
    function Ctl() {
      const [exp, setExp] = useState(['a', 'a2'])
      return (
        <>
          <button type="button" onClick={() => setExp([])}>
            collapse all
          </button>
          <Tree data={sample} expandedKeys={exp} onExpandChange={setExp} />
        </>
      )
    }
    render(<Ctl />)
    act(() => itemByKey('a2x').focus())
    expect(stopKeys()).toEqual(['a2x'])
    const outside = screen.getByRole('button', { name: 'collapse all' })
    outside.focus()
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus')
    fireEvent.click(outside)
    expect(stopKeys()).toEqual(['a'])
    expect(focusSpy).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(outside)
  })

  it('AC-36: collapse from ArrowLeft on the parent keeps focus on it and makes it the stop', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a', 'a2']} />)
    act(() => itemByKey('a2x').focus())
    key(itemByKey('a2x'), 'ArrowLeft')
    key(itemByKey('a2'), 'ArrowLeft')
    expect(keyOf(document.activeElement!)).toBe('a2')
    expect(stopKeys()).toEqual(['a2'])
  })

  it('AC-37: data that drops the stop key → D13 fallback (selected if visible, else first root), no throw', () => {
    const { rerender } = render(<Tree data={sample} defaultExpandedKeys={['a']} selectedKey="b" />)
    act(() => itemByKey('a1').focus())
    expect(stopKeys()).toEqual(['a1'])
    const without = sample.map((n) =>
      n.key === 'a' ? { ...n, children: n.children!.filter((c) => c.key !== 'a1') } : n
    )
    expect(() =>
      rerender(<Tree data={without} defaultExpandedKeys={['a']} selectedKey="b" />)
    ).not.toThrow()
    expect(stopKeys()).toEqual(['b'])
    rerender(<Tree data={[{ key: 'z', label: 'Lz' }]} selectedKey="b" />)
    expect(stopKeys()).toEqual(['z'])
    rerender(<Tree data={[]} selectedKey="b" />)
    expect(items()).toHaveLength(0)
  })
})

/* ─── AC-21 property: random operation sequences ─── */

type Op =
  | {
      t: 'key'
      k: 'ArrowDown' | 'ArrowUp' | 'Home' | 'End' | 'ArrowRight' | 'ArrowLeft' | 'Enter' | ' '
    }
  | { t: 'clickLabel'; n: number }
  | { t: 'clickChevron'; n: number }
  | { t: 'external'; mask: number }
  | { t: 'blur' }

const opArb: fc.Arbitrary<Op> = fc.oneof(
  {
    weight: 6,
    arbitrary: fc
      .constantFrom('ArrowDown', 'ArrowUp', 'Home', 'End', 'ArrowRight', 'ArrowLeft', 'Enter', ' ')
      .map((k) => ({ t: 'key' as const, k: k as Extract<Op, { t: 'key' }>['k'] })),
  },
  { weight: 2, arbitrary: fc.nat().map((n) => ({ t: 'clickLabel' as const, n })) },
  { weight: 2, arbitrary: fc.nat().map((n) => ({ t: 'clickChevron' as const, n })) },
  { weight: 1, arbitrary: fc.nat().map((mask) => ({ t: 'external' as const, mask })) },
  { weight: 1, arbitrary: fc.constant({ t: 'blur' as const }) }
)

describe('AC-21 [property] operation sequences (I-3, I-5)', () => {
  it('[property] AC-21: after every step one stop, it is visible, focus-in-tree is on it, and it equals the D13 model', () => {
    fc.assert(
      fc.property(
        forestArb,
        fc.boolean(),
        fc.array(opArb, { minLength: 1, maxLength: 25 }),
        (data, checkable, ops) => {
          cleanup()
          const info = index(data)
          const all = [...info.keys()]
          // Model state
          let expanded = new Set<string>()
          let lastFocused: string | undefined
          let focused: string | undefined
          let selected: string | undefined
          let setExternal: (keys: string[]) => void = () => {}
          function Harness(props: Partial<TreeProps>) {
            const [exp, setExp] = useState<string[]>([])
            setExternal = setExp
            return (
              <>
                <button type="button" data-testid="outside">
                  out
                </button>
                <Tree
                  data={data}
                  checkable={checkable}
                  expandedKeys={exp}
                  onExpandChange={setExp}
                  {...props}
                />
              </>
            )
          }
          render(<Harness />)

          const step = (op: Op) => {
            const vis = visibleKeys(data, expanded)
            const stop = stopOf(info, vis, lastFocused, selected)!
            switch (op.t) {
              case 'key': {
                // Keys go to the focused item, or Tab-enter at the stop first.
                if (focused === undefined) {
                  act(() => itemByKey(stop).focus())
                  focused = lastFocused = stop
                }
                const f = focused!
                const i = vis.indexOf(f)
                const node = info.get(f)!.node
                let next: string | undefined
                if (op.k === 'ArrowDown') next = vis[i + 1]
                else if (op.k === 'ArrowUp') next = vis[i - 1]
                else if (op.k === 'Home') next = vis[0]
                else if (op.k === 'End') next = vis[vis.length - 1]
                else if (op.k === 'ArrowRight') {
                  if (hasKids(node)) {
                    if (expanded.has(f)) next = vis[i + 1]
                    else expanded = new Set([...expanded, f])
                  }
                } else if (op.k === 'ArrowLeft') {
                  if (hasKids(node) && expanded.has(f)) {
                    expanded = new Set([...expanded].filter((k) => k !== f))
                  } else next = info.get(f)!.parent
                } else if (!node.disabled && !(checkable && op.k === ' ')) selected = f
                key(itemByKey(f), op.k)
                if (next !== undefined) focused = lastFocused = next
                break
              }
              case 'clickLabel': {
                const k = vis[op.n % vis.length]
                act(() => itemByKey(k).focus()) // the browser focuses on mousedown
                fireEvent.click(screen.getByText(`L${k}`))
                focused = lastFocused = k
                if (!info.get(k)!.node.disabled) selected = k
                break
              }
              case 'clickChevron': {
                const parents = vis.filter((k) => hasKids(info.get(k)!.node))
                if (parents.length === 0) return
                const k = parents[op.n % parents.length]
                act(() => itemByKey(k).focus())
                fireEvent.click(itemByKey(k).children[0])
                focused = lastFocused = k
                expanded = expanded.has(k)
                  ? new Set([...expanded].filter((x) => x !== k))
                  : new Set([...expanded, k])
                break
              }
              case 'external': {
                const parents = all.filter((k) => hasKids(info.get(k)!.node))
                const next = parents.filter((_, i) => (op.mask >> i) & 1)
                act(() => setExternal(next))
                expanded = new Set(next)
                break
              }
              case 'blur': {
                act(() => screen.getByTestId('outside').focus())
                focused = undefined
                break
              }
            }
            // A focused item that became hidden loses DOM focus.
            const visAfter = visibleKeys(data, expanded)
            if (focused !== undefined && !visAfter.includes(focused)) focused = undefined
          }

          for (const op of ops) {
            step(op)
            const vis = visibleKeys(data, expanded)
            const stops = stopKeys()
            // Invariants (AC-21)
            expect(stops).toHaveLength(1)
            expect(vis).toContain(stops[0])
            const active = document.activeElement
            if (active?.getAttribute('role') === 'treeitem') {
              expect(keyOf(active)).toBe(stops[0])
            }
            // Model agreement (I-3, I-5, D13)
            expect(items().map(keyOf)).toEqual(vis)
            expect(stops[0]).toBe(stopOf(info, vis, lastFocused, selected))
            if (focused !== undefined) expect(keyOf(document.activeElement!)).toBe(focused)
            else expect(document.activeElement?.getAttribute('role')).not.toBe('treeitem')
          }
        }
      ),
      { numRuns: 200 }
    )
  }, 180_000)
})

/* ─── AC-38 and AC-41 ─── */

describe('AC-38 (unchanged) state API', () => {
  it('AC-38: indentation, selected-row classes and showLines classes', () => {
    render(<Tree data={sample} defaultExpandedKeys={['a', 'a2']} selectedKey="a2" showLines />)
    expect(itemByKey('a').style.paddingLeft).toBe('8px')
    expect(itemByKey('a2').style.paddingLeft).toBe('32px')
    expect(itemByKey('a2x').style.paddingLeft).toBe('56px')
    expect(itemByKey('a2')).toHaveClass('bg-accent', 'text-accent-foreground')
    for (const el of items()) expect(el).toHaveClass('border-border', 'border-l')
  })

  it('AC-38: controlled checkedKeys — Space reports but the view follows the prop', () => {
    const onSelectionChange = vi.fn()
    render(<Tree data={sample} checkable checkedKeys={[]} onSelectionChange={onSelectionChange} />)
    itemByKey('b').focus()
    key(itemByKey('b'), ' ')
    expect(onSelectionChange).toHaveBeenCalledWith(['b'])
    expect(itemByKey('b')).toHaveAttribute('aria-checked', 'false')
  })

  it('AC-38: controlled selectedKey — Enter reports but the view follows the prop', () => {
    const onSelect = vi.fn()
    render(<Tree data={sample} selectedKey="c" onSelect={onSelect} />)
    itemByKey('b').focus()
    key(itemByKey('b'), 'Enter')
    expect(onSelect).toHaveBeenCalledWith('b', sample[1])
    expect(itemByKey('c')).toHaveAttribute('aria-selected', 'true')
    expect(itemByKey('b')).not.toHaveAttribute('aria-selected')
  })
})

describe('AC-41 locale keys and focus helpers', () => {
  it('AC-41: tree locale keeps expand/collapse/toggle in en and zh-TW; focusRingOnAccent is no longer exported', async () => {
    const { enUS: en } = await import('../../locale/en')
    const { zhTW } = await import('../../locale/zh-tw')
    for (const locale of [en, zhTW]) {
      expect(Object.keys(locale.tree).sort()).toEqual(['collapse', 'expand', 'toggle'])
    }
    const focus = await import('../../utils/focus')
    expect('focusRingOnAccent' in focus).toBe(false)
  })
})
