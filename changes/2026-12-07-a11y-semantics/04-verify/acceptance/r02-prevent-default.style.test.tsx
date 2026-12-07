// Verify round 02 OBSERVATION probe (not a FIX): a consumer preventDefault() on the click of the
// drawn box / circle cancels a native <label for> activation at 1b6b106, but not activatePreviousInput
// at the change. Snapshots were recorded at 1b6b106; run with r02-run.sh obs.
import { cleanup, render } from '@testing-library/react'
import { useState, type ReactElement } from 'react'
import { afterEach, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Checkbox } from '../components/checkbox/Checkbox'
import { Radio } from '../components/radio/Radio'
import { Toggle } from '../components/toggle/Toggle'

afterEach(() => cleanup())

type Kind = 'Checkbox' | 'Radio' | 'Toggle'
const kinds: Kind[] = ['Checkbox', 'Radio', 'Toggle']

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function X({ kind, ...p }: { kind: Kind } & Record<string, any>) {
  const C = { Checkbox, Radio, Toggle }[kind] as unknown as (q: object) => ReactElement
  return <C {...p} />
}

/** The decorative target: the box / circle label (input + label), or the Toggle track. */
function target(root: HTMLElement, kind: Kind, i = 0): HTMLElement {
  const all =
    kind === 'Toggle'
      ? root.querySelectorAll<HTMLElement>('label:has(> input)')
      : root.querySelectorAll<HTMLElement>('input + label')
  return all[i]
}

function rec(kind: Kind, scenario: string, data: object) {
  expect({ kind, scenario, ...data }).toMatchSnapshot()
}

function counters() {
  const c = { change: 0, inputClick: 0, ancestorClick: 0, order: [] as string[] }
  return c
}

for (const kind of kinds) {
  it(`${kind}: ancestor onClickCapture preventDefault`, async () => {
    const c = counters()
    const { container } = render(
      <div onClickCapture={(e) => e.preventDefault()}>
        <X kind={kind} name="g" label="L" onChange={() => c.change++} />
      </div>
    )
    const input = container.querySelector('input')!
    await userEvent.click(target(container, kind))
    rec(kind, 'ancestor-preventDefault', { change: c.change, checked: input.checked })
  })

  it(`${kind}: native capture listener preventDefault on the target only`, async () => {
    const c = counters()
    const { container } = render(<X kind={kind} name="g" label="L" onChange={() => c.change++} />)
    const input = container.querySelector('input')!
    const t = target(container, kind)
    t.addEventListener('click', (e) => {
      if (e.target === t) e.preventDefault()
    })
    await userEvent.click(t)
    rec(kind, 'target-preventDefault', { change: c.change, checked: input.checked })
  })
}
