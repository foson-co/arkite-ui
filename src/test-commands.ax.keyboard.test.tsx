import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

// Self-check of the `getAXName` browser command (src/test-commands.ax.ts,
// api-extensions Design 3.6.3). It only exists in a real browser; under jsdom
// (the `unit` project picks up *.keyboard.test.tsx too) there is no Chromium
// to ask.
const realBrowser = !navigator.userAgent.includes('jsdom')

async function getAXName(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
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
})
