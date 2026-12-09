// Control for the CDP harness: shows the names come from Chrome's accname
// computation (a title-only hidden span contributes its title; without a
// title it contributes nothing), not from echoing attributes.
import { render } from '@testing-library/react'
import { commands } from 'vitest/browser'
import { describe, expect, it } from 'vitest'

interface AxNode {
  role: string
  name: string
  tag: string | null
  ignored: boolean
}

declare module 'vitest/browser' {
  interface BrowserCommands {
    axTagged: () => Promise<AxNode[]>
  }
}

async function ax(tag: string): Promise<AxNode> {
  await new Promise((r) => setTimeout(r, 100))
  const nodes = (await commands.axTagged()).filter((n) => n.tag === tag)
  expect(nodes, `AX node data-ax=${tag}`).toHaveLength(1)
  return nodes[0]
}

describe('harness control', () => {
  it('hidden title-only span -> its title; hidden span without title -> nothing', async () => {
    render(
      <>
        <div role="dialog" data-ax="ctl-title" aria-labelledby="ctl-a ctl-b">
          <span id="ctl-a" hidden title="Foo" />
          <span id="ctl-b">Bar</span>
        </div>
        <div role="dialog" data-ax="ctl-empty" aria-labelledby="ctl-c ctl-b">
          <span id="ctl-c" hidden />
        </div>
        <button
          type="button"
          data-ax="ctl-btn"
          aria-label="Raw label"
          aria-labelledby="nope-missing"
        >
          x
        </button>
      </>
    )
    expect((await ax('ctl-title')).name).toBe('Foo Bar')
    expect((await ax('ctl-empty')).name).toBe('Bar')
    // aria-labelledby with no resolvable id falls back to aria-label in Chrome
    expect((await ax('ctl-btn')).name).toBe('Raw label')
  })
})
