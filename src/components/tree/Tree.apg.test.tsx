import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tree, type TreeNode } from './Tree'
import {
  allRows,
  expectedChecked,
  expectedStop,
  keyOutcome,
  parentKeys,
  treeArb,
  visibleRows,
} from './__fixtures__/tree-model'
import { INTERACTIVE_SELECTOR } from '../../utils/interactive-target'
import * as focusRecipes from '../../utils/focus'
import { enUS } from '../../locale/en'
import { zhTW } from '../../locale/zh-tw'

// Builder unit spec for the WAI-ARIA APG tree view (0.27-structure S2,
// Design 3.2, 3.3) in jsdom: keys through fireEvent, focus through
// element.focus(). Where focus lands under real input is checked in
// Tree.apg.keyboard.test.tsx.

const PROPERTY_TIMEOUT = 180_000
const OP_SEQUENCE_TIMEOUT = 240_000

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
      { key: 'pear', label: 'Pear' },
    ],
  },
  { key: 'veg', label: 'Vegetables', children: [{ key: 'kale', label: 'Kale' }] },
  { key: 'nuts', label: 'Nuts', disabled: true },
]

const items = () => screen.getAllByRole('treeitem')
const item = (label: string) => screen.getByText(label).closest<HTMLElement>('[role="treeitem"]')!
const labelOf = (el: Element) => el.lastElementChild!.textContent
const stops = () => items().filter((el) => el.getAttribute('tabindex') === '0')
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key })
const focus = (el: HTMLElement) => act(() => el.focus())

afterEach(() => vi.restoreAllMocks())

describe('Tree APG: Tab stop (AC-20, AC-36, AC-37)', () => {
  it('one stop, the first root, when nothing is selected or focused', () => {
    render(<Tree data={data} defaultExpandedKeys={['fruit']} />)
    expect(stops()).toEqual([item('Fruit')])
    for (const el of items()) {
      if (el !== item('Fruit')) expect(el).toHaveAttribute('tabindex', '-1')
    }
  })

  it('the selected item when it is visible, else the first root', () => {
    const { rerender } = render(
      <Tree data={data} defaultExpandedKeys={['fruit']} selectedKey="pear" />
    )
    expect(stops()).toEqual([item('Pear')])
    rerender(<Tree data={data} defaultExpandedKeys={['fruit']} selectedKey="kale" />)
    expect(stops()).toEqual([item('Fruit')])
  })

  it('an empty tree has no tree item and no stop', () => {
    render(<Tree data={[]} />)
    expect(screen.queryByRole('treeitem')).toBeNull()
    expect(screen.getByRole('tree')).not.toHaveAttribute('tabindex')
  })

  it('follows focus; a hidden stop moves to its nearest visible ancestor', async () => {
    const user = userEvent.setup()
    render(<Tree data={data} defaultExpandedKeys={['fruit', 'citrus']} selectedKey="apple" />)
    focus(item('Lemon'))
    expect(stops()).toEqual([item('Lemon')])
    // Collapse the grandparent from its chevron: focus goes to it.
    await user.click(item('Fruit').children[0])
    expect(stops()).toEqual([item('Fruit')])
    expect(document.activeElement).toBe(item('Fruit'))
  })

  it('an external collapse moves the stop without moving focus (D14)', () => {
    const { rerender } = render(<Tree data={data} expandedKeys={['fruit', 'citrus']} />)
    focus(item('Lemon'))
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus')
    rerender(<Tree data={data} expandedKeys={['citrus']} />)
    expect(stops()).toEqual([item('Fruit')])
    expect(focusSpy).not.toHaveBeenCalled()
  })

  it('data that drops the stop falls back without throwing', () => {
    const { rerender } = render(<Tree data={data} defaultExpandedKeys={['fruit']} />)
    focus(item('Pear'))
    rerender(<Tree data={data.slice(1)} defaultExpandedKeys={['fruit']} />)
    expect(stops()).toEqual([item('Vegetables')])
    rerender(<Tree data={[]} />)
    expect(screen.queryByRole('treeitem')).toBeNull()
  })
})

describe('Tree APG: keys (AC-22 to AC-29)', () => {
  it('ArrowDown/ArrowUp move one visible item, no wrap; Home/End to the ends', () => {
    render(<Tree data={data} defaultExpandedKeys={['fruit']} />)
    focus(item('Fruit'))
    expect(press('ArrowUp')).toBe(false) // preventDefault
    expect(document.activeElement).toBe(item('Fruit'))
    press('ArrowDown')
    expect(document.activeElement).toBe(item('Apple'))
    expect(stops()).toEqual([item('Apple')])
    press('ArrowDown')
    press('ArrowDown')
    expect(document.activeElement).toBe(item('Pear'))
    press('End')
    expect(document.activeElement).toBe(item('Nuts'))
    press('ArrowDown')
    expect(document.activeElement).toBe(item('Nuts'))
    press('Home')
    expect(document.activeElement).toBe(item('Fruit'))
  })

  it('ArrowRight expands a collapsed parent, then enters it; nothing on a leaf', () => {
    const onExpandChange = vi.fn()
    render(<Tree data={data} onExpandChange={onExpandChange} />)
    focus(item('Vegetables'))
    press('ArrowRight')
    expect(onExpandChange).toHaveBeenCalledExactlyOnceWith(['veg'])
    expect(document.activeElement).toBe(item('Vegetables'))
    press('ArrowRight')
    expect(document.activeElement).toBe(item('Kale'))
    press('ArrowRight')
    expect(document.activeElement).toBe(item('Kale'))
    expect(onExpandChange).toHaveBeenCalledTimes(1)
  })

  it('ArrowLeft collapses an expanded parent, else goes to the parent; nothing on a collapsed root', () => {
    const onExpandChange = vi.fn()
    render(
      <Tree data={data} defaultExpandedKeys={['fruit', 'citrus']} onExpandChange={onExpandChange} />
    )
    focus(item('Lemon'))
    press('ArrowLeft')
    expect(document.activeElement).toBe(item('Citrus'))
    press('ArrowLeft')
    expect(onExpandChange).toHaveBeenLastCalledWith(['fruit'])
    expect(document.activeElement).toBe(item('Citrus'))
    press('ArrowLeft')
    expect(document.activeElement).toBe(item('Fruit'))
    press('ArrowLeft')
    expect(onExpandChange).toHaveBeenLastCalledWith([])
    press('ArrowLeft')
    expect(document.activeElement).toBe(item('Fruit'))
    expect(onExpandChange).toHaveBeenCalledTimes(2)
  })

  it('controlled expandedKeys without onExpandChange: ArrowRight changes nothing', () => {
    render(<Tree data={data} expandedKeys={[]} />)
    focus(item('Fruit'))
    press('ArrowRight')
    expect(screen.queryByText('Apple')).toBeNull()
  })

  it('Enter and Space select when not checkable', () => {
    const onSelect = vi.fn()
    render(<Tree data={data} onSelect={onSelect} />)
    focus(item('Vegetables'))
    expect(press('Enter')).toBe(false)
    expect(onSelect).toHaveBeenLastCalledWith('veg', data[1])
    expect(item('Vegetables')).toHaveAttribute('aria-selected', 'true')
    press('ArrowUp')
    expect(press(' ')).toBe(false)
    expect(onSelect).toHaveBeenLastCalledWith('fruit', data[0])
    expect(item('Fruit')).toHaveAttribute('aria-selected', 'true')
  })

  it('checkable: Space checks exactly as a click on the check box does; Enter selects', () => {
    const viaKey = vi.fn()
    const viaClick = vi.fn()
    const onSelect = vi.fn()
    const { unmount } = render(
      <Tree
        data={data}
        checkable
        defaultExpandedKeys={['fruit']}
        defaultCheckedKeys={['apple']}
        onSelectionChange={viaKey}
        onSelect={onSelect}
      />
    )
    focus(item('Fruit'))
    expect(press(' ')).toBe(false)
    expect(onSelect).not.toHaveBeenCalled()
    unmount()
    render(
      <Tree
        data={data}
        checkable
        defaultExpandedKeys={['fruit']}
        defaultCheckedKeys={['apple']}
        onSelectionChange={viaClick}
      />
    )
    fireEvent.click(item('Fruit').children[1])
    expect(viaKey.mock.calls).toEqual(viaClick.mock.calls)
    expect(viaKey).toHaveBeenCalledTimes(1)
    focus(item('Fruit'))
    press('Enter')
    expect(item('Fruit')).toHaveAttribute('aria-selected', 'true')
  })

  it('checkable with only the deprecated onCheckChange: Space calls it and warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onCheckChange = vi.fn()
    render(<Tree data={data} checkable onCheckChange={onCheckChange} />)
    focus(item('Vegetables'))
    press(' ')
    expect(onCheckChange).toHaveBeenCalledWith(['veg', 'kale'])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('`onCheckChange` is deprecated'))
  })

  it('disabled: focusable, moves and expands, never selects or checks (D16)', () => {
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    const disabledParent: TreeNode[] = [
      { key: 'd', label: 'Locked', disabled: true, children: [{ key: 'x', label: 'Inside' }] },
      { key: 'e', label: 'Open' },
    ]
    render(
      <Tree
        data={disabledParent}
        checkable
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
      />
    )
    focus(item('Locked'))
    expect(item('Locked')).toHaveAttribute('aria-disabled', 'true')
    expect(press('Enter')).toBe(false)
    expect(press(' ')).toBe(false)
    expect(onSelect).not.toHaveBeenCalled()
    expect(onSelectionChange).not.toHaveBeenCalled()
    press('ArrowRight')
    expect(screen.getByText('Inside')).toBeInTheDocument()
    press('ArrowDown')
    expect(document.activeElement).toBe(item('Inside'))
  })

  it('keys on a control inside a label are not handled (AC-29)', () => {
    const onSelect = vi.fn()
    render(
      <Tree
        data={[
          {
            key: 'a',
            label: (
              <span>
                A <button type="button">edit</button>
              </span>
            ),
          },
          { key: 'b', label: 'B' },
        ]}
        onSelect={onSelect}
      />
    )
    const button = screen.getByRole('button', { name: 'edit' })
    focus(button)
    for (const key of ['ArrowDown', 'End', 'Enter', ' ']) {
      expect(fireEvent.keyDown(button, { key })).toBe(true)
    }
    expect(document.activeElement).toBe(button)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('other keys are left alone', () => {
    render(<Tree data={data} />)
    focus(item('Fruit'))
    for (const key of ['a', 'Tab', 'Escape', '*', 'PageDown']) {
      expect(press(key)).toBe(true)
    }
  })
})

describe('Tree APG: pointer (AC-35)', () => {
  it('a click on the label selects, focuses and becomes the stop; chevron and check box only themselves', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onExpandChange = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree
        data={data}
        checkable
        defaultExpandedKeys={['fruit']}
        onSelect={onSelect}
        onExpandChange={onExpandChange}
        onSelectionChange={onSelectionChange}
      />
    )
    await user.click(screen.getByText('Pear'))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(item('Pear'))
    expect(stops()).toEqual([item('Pear')])
    await user.click(item('Citrus').children[0])
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    await user.click(item('Apple').children[1])
    expect(onSelectionChange).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(item('Apple'))
    await user.click(screen.getByText('Nuts'))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})

describe('Tree APG: ARIA (AC-30 to AC-33)', () => {
  it('level, setsize and posinset from the data', () => {
    render(<Tree data={data} defaultExpandedKeys={['fruit', 'citrus']} />)
    const read = (label: string) =>
      ['aria-level', 'aria-setsize', 'aria-posinset'].map((a) => item(label).getAttribute(a))
    expect(read('Fruit')).toEqual(['1', '3', '1'])
    expect(read('Citrus')).toEqual(['2', '3', '2'])
    expect(read('Lime')).toEqual(['3', '2', '2'])
    expect(read('Nuts')).toEqual(['1', '3', '3'])
    // Indentation is unchanged.
    expect(item('Lime').style.paddingLeft).toBe('56px')
  })

  it('aria-selected only on the selected item; aria-expanded only on parents', () => {
    render(<Tree data={data} defaultExpandedKeys={['fruit']} selectedKey="apple" />)
    expect(items().filter((el) => el.hasAttribute('aria-selected'))).toEqual([item('Apple')])
    expect(item('Apple')).toHaveAttribute('aria-selected', 'true')
    expect(item('Fruit')).toHaveAttribute('aria-expanded', 'true')
    expect(item('Vegetables')).toHaveAttribute('aria-expanded', 'false')
    expect(item('Apple')).not.toHaveAttribute('aria-expanded')
    expect(item('Nuts')).toHaveAttribute('aria-disabled', 'true')
  })

  it('checkable: aria-checked on every item, no checkbox role, the box is aria-hidden', () => {
    render(
      <Tree
        data={data}
        checkable
        defaultExpandedKeys={['fruit', 'citrus']}
        defaultCheckedKeys={['lemon']}
      />
    )
    expect(item('Lemon')).toHaveAttribute('aria-checked', 'true')
    expect(item('Citrus')).toHaveAttribute('aria-checked', 'mixed')
    expect(item('Apple')).toHaveAttribute('aria-checked', 'false')
    expect(screen.queryByRole('checkbox')).toBeNull()
    for (const el of items()) expect(el.children[1]).toHaveAttribute('aria-hidden', 'true')
  })

  it('not checkable: no aria-checked', () => {
    render(<Tree data={data} defaultExpandedKeys={['fruit']} />)
    for (const el of items()) expect(el).not.toHaveAttribute('aria-checked')
  })

  it("the tree's own elements inside an item are not interactive; the name is the label", () => {
    render(<Tree data={data} checkable defaultExpandedKeys={['fruit', 'citrus']} />)
    for (const el of items()) {
      // Everything but the label span, which holds consumer content.
      for (const own of Array.from(el.children).slice(0, -1)) {
        expect(own.matches(INTERACTIVE_SELECTOR)).toBe(false)
        expect(own.querySelector(INTERACTIVE_SELECTOR)).toBeNull()
        expect(own).not.toHaveAttribute('tabindex')
      }
      expect(el).toHaveAccessibleName(labelOf(el)!)
    }
    expect(screen.queryByRole('button')).toBeNull()
  })

  it(
    '[property] level, setsize and posinset equal the reference for any tree and expansion (AC-30)',
    () => {
      fc.assert(
        fc.property(treeArb, fc.array(fc.boolean(), { maxLength: 200 }), (tree, bits) => {
          const parents = parentKeys(tree)
          const expanded = new Set(parents.filter((_, i) => bits[i]))
          const { unmount } = render(<Tree data={tree} expandedKeys={[...expanded]} />)
          try {
            const expected = visibleRows(tree, expanded).map((r) => [
              r.node.key,
              String(r.level),
              String(r.setsize),
              String(r.posinset),
            ])
            const actual = items().map((el) => [
              labelOf(el),
              el.getAttribute('aria-level'),
              el.getAttribute('aria-setsize'),
              el.getAttribute('aria-posinset'),
            ])
            expect(actual).toEqual(expected)
          } finally {
            unmount()
          }
        }),
        { numRuns: 150 }
      )
    },
    PROPERTY_TIMEOUT
  )

  it(
    '[property] aria-checked equals the check state for any tree and checked set (AC-32, I-6)',
    () => {
      fc.assert(
        fc.property(treeArb, fc.array(fc.boolean(), { maxLength: 700 }), (tree, bits) => {
          const keys = allRows(tree).map((r) => r.node.key)
          const checked = new Set(keys.filter((_, i) => bits[i]))
          const { unmount } = render(
            <Tree data={tree} checkable checkedKeys={[...checked]} expandedKeys={keys} />
          )
          try {
            const expected = allRows(tree).map((r) => [
              r.node.key,
              expectedChecked(r.node, checked),
            ])
            expect(items().map((el) => [labelOf(el), el.getAttribute('aria-checked')])).toEqual(
              expected
            )
          } finally {
            unmount()
          }
        }),
        { numRuns: 100 }
      )
    },
    PROPERTY_TIMEOUT
  )
})

/* ─── AC-21: random operation sequences against the reference model ─── */

type Op =
  | { kind: 'key'; key: string }
  | { kind: 'click'; at: number }
  | { kind: 'chevron'; at: number }
  | { kind: 'external'; bits: boolean[] }

const opArb: fc.Arbitrary<Op> = fc.oneof(
  {
    weight: 6,
    arbitrary: fc
      .constantFrom('ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End', 'Enter', ' ')
      .map((key) => ({ kind: 'key' as const, key })),
  },
  { weight: 1, arbitrary: fc.nat().map((at) => ({ kind: 'click' as const, at })) },
  { weight: 1, arbitrary: fc.nat().map((at) => ({ kind: 'chevron' as const, at })) },
  {
    weight: 1,
    arbitrary: fc
      .array(fc.boolean(), { maxLength: 200 })
      .map((bits) => ({ kind: 'external' as const, bits })),
  }
)

let setExternally: (keys: string[]) => void = () => {}

function Harness({
  tree,
  checkable,
  onExpand,
  onSelect,
  onCheck,
}: {
  tree: TreeNode[]
  checkable: boolean
  onExpand: () => void
  onSelect: () => void
  onCheck: () => void
}) {
  const [expanded, setExpanded] = useState<string[]>([])
  setExternally = setExpanded
  return (
    <Tree
      data={tree}
      checkable={checkable}
      expandedKeys={expanded}
      onExpandChange={(keys) => {
        onExpand()
        setExpanded(keys)
      }}
      onSelect={onSelect}
      onSelectionChange={onCheck}
    />
  )
}

describe('Tree APG: operation sequences (AC-21, I-3, I-5)', () => {
  it(
    '[property] one stop, visible, D13; focus is the stop; keys move focus and expand as the model says',
    () => {
      fc.assert(
        fc.property(
          treeArb,
          fc.boolean(),
          fc.array(opArb, { minLength: 1, maxLength: 25 }),
          (tree, checkable, ops) => {
            const calls = { expand: 0, select: 0, check: 0 }
            const { unmount } = render(
              <Harness
                tree={tree}
                checkable={checkable}
                onExpand={() => calls.expand++}
                onSelect={() => calls.select++}
                onCheck={() => calls.check++}
              />
            )
            const model = {
              expanded: new Set<string>(),
              lastFocused: undefined as string | undefined,
              selected: undefined as string | undefined,
              focused: null as string | null,
              ...calls,
            }
            const rowEl = (key: string) => items().find((el) => labelOf(el) === key)!
            const nodeOf = new Map(allRows(tree).map((r) => [r.node.key, r.node]))
            const enterFocus = (key: string) => {
              model.lastFocused = key
              model.focused = key
            }
            try {
              for (const op of ops) {
                const rows = visibleRows(tree, model.expanded)
                if (op.kind === 'key') {
                  if (model.focused === null) {
                    const stop = expectedStop(
                      tree,
                      model.expanded,
                      model.lastFocused,
                      model.selected
                    )!
                    focus(rowEl(stop))
                    enterFocus(stop)
                  }
                  const outcome = keyOutcome(
                    rows,
                    model.focused!,
                    op.key,
                    model.expanded,
                    checkable
                  )
                  press(op.key)
                  if (outcome.toggle) {
                    model.expand++
                    if (!model.expanded.delete(outcome.toggle)) model.expanded.add(outcome.toggle)
                  }
                  if (outcome.select) {
                    model.select++
                    model.selected = model.focused!
                  }
                  if (outcome.check) model.check++
                  enterFocus(outcome.focus)
                } else if (op.kind === 'click') {
                  const key = rows[op.at % rows.length].node.key
                  const el = rowEl(key)
                  focus(el)
                  fireEvent.click(el.lastElementChild!)
                  enterFocus(key)
                  if (!nodeOf.get(key)!.disabled) {
                    model.select++
                    model.selected = key
                  }
                } else if (op.kind === 'chevron') {
                  const withChildren = rows.filter((r) => r.node.children?.length)
                  if (!withChildren.length) continue
                  const key = withChildren[op.at % withChildren.length].node.key
                  const el = rowEl(key)
                  focus(el)
                  fireEvent.click(el.children[0])
                  enterFocus(key)
                  model.expand++
                  if (!model.expanded.delete(key)) model.expanded.add(key)
                } else {
                  const next = parentKeys(tree).filter((_, i) => op.bits[i])
                  act(() => setExternally(next))
                  model.expanded = new Set(next)
                  const visible = visibleRows(tree, model.expanded).map((r) => r.node.key)
                  if (model.focused !== null && !visible.includes(model.focused)) {
                    model.focused = null
                  }
                }

                // The rendered rows are the model's visible rows.
                expect(items().map(labelOf)).toEqual(
                  visibleRows(tree, model.expanded).map((r) => r.node.key)
                )
                // Exactly one stop, and it is the one D13 picks.
                const stopEls = stops()
                expect(stopEls).toHaveLength(1)
                expect(labelOf(stopEls[0])).toBe(
                  expectedStop(tree, model.expanded, model.lastFocused, model.selected)
                )
                // Focus is where the model says; inside the tree it is the stop.
                const active = document.activeElement
                const focusedItem =
                  active instanceof HTMLElement &&
                  active.getAttribute('role') === 'treeitem' &&
                  active.isConnected
                    ? labelOf(active)
                    : null
                expect(focusedItem).toBe(model.focused)
                if (focusedItem !== null) expect(active).toBe(stopEls[0])
                expect(calls).toEqual({
                  expand: model.expand,
                  select: model.select,
                  check: model.check,
                })
              }
            } finally {
              unmount()
            }
          }
        ),
        { numRuns: 120 }
      )
    },
    OP_SEQUENCE_TIMEOUT
  )
})

describe('Tree APG: locale and focus helpers (AC-41)', () => {
  it('the tree locale keeps expand, collapse and toggle', () => {
    for (const locale of [enUS, zhTW]) {
      expect(Object.keys(locale.tree).sort()).toEqual(['collapse', 'expand', 'toggle'])
    }
  })

  it('focusRingOnAccent is gone', () => {
    expect(focusRecipes).not.toHaveProperty('focusRingOnAccent')
  })
})
