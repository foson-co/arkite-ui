import { cleanup, render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { afterEach, describe, expect, it } from 'vitest'
import { clickAndPark, tabTo } from '../../theme/__fixtures__/interaction'
import { Tree, type TreeNode } from './Tree'

// 0.27-structure S2 — independent acceptance test, computed styles
// (pipeline-verifier, round 01): AC-40, the tree item's keyboard frame is the
// `focusRingTight` geometry (solid 2px, offset 0, --color-ring) in both modes
// and on the selected row; a pointer click draws none.

afterEach(() => cleanup())

const data: TreeNode[] = [
  { key: 'a', label: 'Alpha', children: [{ key: 'a1', label: 'Alpha one' }] },
  { key: 'b', label: 'Bravo' },
]

function ring(): string {
  const probe = document.createElement('span')
  probe.style.outlineColor = 'var(--color-ring)'
  probe.style.outlineStyle = 'solid'
  document.body.appendChild(probe)
  const c = getComputedStyle(probe).outlineColor
  probe.remove()
  return c
}

const row = (label: string) => screen.getByText(label).closest<HTMLElement>('[role="treeitem"]')!

describe('Tree acceptance — focus frame (AC-40)', () => {
  it.each([false, true])(
    'AC-40 checkable=%s: keyboard focus on any item (incl. selected) = tight ring',
    async (checkable) => {
      render(
        <div className="p-6">
          <button type="button">before</button>
          <Tree data={data} checkable={checkable} defaultExpandedKeys={['a']} selectedKey="a1" />
        </div>
      )
      // The selected row is the stop.
      await tabTo(row('Alpha one'))
      for (const label of ['Alpha one', 'Bravo']) {
        const el = row(label)
        expect(document.activeElement).toBe(el)
        const cs = getComputedStyle(el)
        expect(cs.outlineStyle).toBe('solid')
        expect(cs.outlineWidth).toBe('2px')
        expect(cs.outlineOffset).toBe('0px')
        expect(cs.outlineColor).toBe(ring())
        // Nothing inside the item draws a second frame.
        for (const child of Array.from(el.querySelectorAll('*'))) {
          expect(getComputedStyle(child).outlineStyle).toBe('none')
        }
        await userEvent.keyboard('{ArrowDown}')
      }
    }
  )

  it('AC-40: a pointer click on a label, chevron or check box focuses the item without a frame', async () => {
    render(<Tree data={data} checkable />)
    for (const target of [
      row('Bravo').lastElementChild!,
      row('Alpha').children[0],
      row('Alpha').children[1],
    ]) {
      await clickAndPark(target)
      const item = target.closest('[role="treeitem"]')!
      expect(document.activeElement).toBe(item)
      expect(getComputedStyle(item).outlineStyle).toBe('none')
    }
  })
})
