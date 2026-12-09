import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

// Self-check of the `getAXName` browser command (src/test-commands.ax.ts,
// api-extensions Design 3.6.3). It only exists in a real browser; under jsdom
// (the `unit` project picks up *.keyboard.test.tsx too) there is no Chromium
// to ask.
const realBrowser = !navigator.userAgent.includes('jsdom')

async function getAXName(selector: string, options?: { properties?: boolean }) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector, options)
}

describe.skipIf(!realBrowser)('getAXName (Chromium accessibility tree over CDP)', () => {
  it('reads what Chromium computed, not a JavaScript accname: a dialog labelled by a combobox gets its value', async () => {
    render(
      <>
        <label htmlFor="t">國家</label>
        <button id="t" role="combobox" aria-expanded aria-controls="d" aria-labelledby="t v">
          <span id="v">台灣</span>
        </button>
        <div role="dialog" id="d" aria-labelledby="t" />
      </>
    )

    // JavaScript accname implementations say "國家" here; Chromium says the
    // combobox's value (accname 2E). Getting "台灣" proves this is Chromium.
    expect(await getAXName('#d')).toEqual({ role: 'dialog', name: '台灣', description: '' })
    expect(await getAXName('#t')).toMatchObject({ role: 'combobox', name: '國家 台灣' })
  })

  it('names a dialog from a hidden span title', async () => {
    render(
      <>
        <span id="n" hidden title="國家" />
        <div role="dialog" id="d" aria-labelledby="n" aria-describedby="h" />
        <p id="h">說明</p>
      </>
    )

    expect(await getAXName('#d')).toEqual({ role: 'dialog', name: '國家', description: '說明' })
  })

  it('returns null when the selector matches nothing', async () => {
    render(<div />)

    expect(await getAXName('#does-not-exist')).toBeNull()
  })

  it('with { properties: true }, reads tree item states: level, checked, expanded, selected (0.27-structure Design 8)', async () => {
    // Static markup of the 0.27 Tree: flat tree items, the state on the item,
    // the chevron and the check box visual-only.
    render(
      <div role="tree" aria-label="t">
        <div
          id="p"
          role="treeitem"
          aria-level={1}
          aria-setsize={1}
          aria-posinset={1}
          aria-expanded
          aria-checked="mixed"
          aria-selected
          tabIndex={0}
        >
          <span aria-hidden="true">&gt;</span>
          <span aria-hidden="true" />
          <span>Parent</span>
        </div>
        <div
          id="c"
          // eslint-disable-next-line jsx-a11y/role-has-required-aria-props -- APG single-select tree: only the selected item carries aria-selected (ARIA 1.2 does not require it)
          role="treeitem"
          aria-level={2}
          aria-setsize={1}
          aria-posinset={1}
          aria-checked="true"
          tabIndex={-1}
        >
          <span>Child</span>
        </div>
      </div>
    )

    const parent = await getAXName('#p', { properties: true })
    expect(parent).toMatchObject({ role: 'treeitem', name: 'Parent' })
    expect(parent!.properties).toMatchObject({
      level: 1,
      checked: 'mixed',
      expanded: true,
      selected: true,
    })
    const child = await getAXName('#c', { properties: true })
    expect(child).toMatchObject({ role: 'treeitem', name: 'Child' })
    expect(child!.properties).toMatchObject({ level: 2, checked: 'true' })
    expect(child!.properties).not.toHaveProperty('selected')
    expect(child!.properties).not.toHaveProperty('expanded')
    // Without the option the result keeps its three fields.
    expect(await getAXName('#c')).toEqual({ role: 'treeitem', name: 'Child', description: '' })
  })
})
