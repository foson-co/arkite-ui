// Verify round 02 probe: pointer behaviour of the Checkbox box, Radio circle and Toggle track in
// real Chromium with the real stylesheet. Each scenario records an outcome object as a snapshot;
// __snapshots__/r02-click.style.test.tsx.snap was recorded at 1b6b106 (native <label for>), so a
// mismatch at the change (activatePreviousInput) is a behaviour difference from 0.24.0.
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
  it(`${kind}: plain click on the decorative target`, async () => {
    const c = counters()
    const { container } = render(
      <X
        kind={kind}
        name="g"
        label="L"
        onChange={() => {
          c.change++
          c.order.push('change')
        }}
      />
    )
    const input = container.querySelector('input')!
    input.addEventListener('click', () => {
      c.inputClick++
      c.order.push('input-click')
    })
    container.addEventListener('click', (e) => {
      c.ancestorClick++
      c.order.push(`bubble:${(e.target as Element).tagName}`)
    })
    await userEvent.click(target(container, kind))
    // Event order differs (the input's click now runs inside the box's click, before it bubbles
    // on); that is an observation in round-02, not part of the snapshot.
    const { order: _order, ...counts } = c
    void _order
    rec(kind, 'click', {
      ...counts,
      checked: input.checked,
      focused: document.activeElement === input,
      focusVisible: input.matches(':focus-visible'),
    })
  })

  it(`${kind}: double click`, async () => {
    const c = counters()
    const { container } = render(<X kind={kind} name="g" label="L" onChange={() => c.change++} />)
    const input = container.querySelector('input')!
    await userEvent.dblClick(target(container, kind))
    rec(kind, 'dblclick', { change: c.change, checked: input.checked })
  })

  it(`${kind}: disabled`, async () => {
    const c = counters()
    const { container } = render(
      <>
        <button>before</button>
        <X kind={kind} name="g" label="L" disabled onChange={() => c.change++} />
      </>
    )
    const input = container.querySelector('input')!
    container.querySelector('button')!.focus()
    await userEvent.click(target(container, kind), { force: true })
    rec(kind, 'disabled', {
      change: c.change,
      checked: input.checked,
      active: document.activeElement?.tagName,
    })
  })

  it(`${kind}: inside <fieldset disabled>`, async () => {
    const c = counters()
    const { container } = render(
      <fieldset disabled>
        <X kind={kind} name="g" label="L" onChange={() => c.change++} />
      </fieldset>
    )
    const input = container.querySelector('input')!
    await userEvent.click(target(container, kind), { force: true })
    rec(kind, 'fieldset-disabled', {
      change: c.change,
      checked: input.checked,
      focused: document.activeElement === input,
    })
  })

  it(`${kind}: readOnly`, async () => {
    const c = counters()
    const { container } = render(
      <X
        kind={kind}
        name="g"
        label="L"
        readOnly
        defaultChecked={false}
        onChange={() => c.change++}
      />
    )
    const input = container.querySelector('input')!
    await userEvent.click(target(container, kind))
    rec(kind, 'readOnly', { change: c.change, checked: input.checked })
  })

  it(`${kind}: controlled, state not updated`, async () => {
    const c = counters()
    const { container } = render(
      <X kind={kind} name="g" label="L" checked={false} onChange={() => c.change++} />
    )
    const input = container.querySelector('input')!
    await userEvent.click(target(container, kind))
    rec(kind, 'controlled-fixed', { change: c.change, checked: input.checked })
  })

  it(`${kind}: controlled with state`, async () => {
    const c = counters()
    function Ctl() {
      const [v, setV] = useState(false)
      return (
        <X
          kind={kind}
          name="g"
          label="L"
          checked={v}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            c.change++
            setV(e.target.checked)
          }}
        />
      )
    }
    const { container } = render(<Ctl />)
    const input = container.querySelector('input')!
    await userEvent.click(target(container, kind))
    const first = input.checked
    await userEvent.click(target(container, kind))
    rec(kind, 'controlled-state', {
      change: c.change,
      afterFirst: first,
      afterSecond: input.checked,
    })
  })

  it(`${kind}: form reset`, async () => {
    const { container } = render(
      <form>
        <X kind={kind} name="g" value="v" label="L" />
      </form>
    )
    const input = container.querySelector('input')!
    await userEvent.click(target(container, kind))
    const afterClick = input.checked
    const fd = [...new FormData(container.querySelector('form')!).entries()].map((e) => e.join('='))
    container.querySelector('form')!.reset()
    rec(kind, 'form-reset', { afterClick, formData: fd, afterReset: input.checked })
  })

  it(`${kind}: wrapped in a consumer <label>`, async () => {
    const c = counters()
    const { container } = render(
      <label>
        Wrap <X kind={kind} name="g" label="L" onChange={() => c.change++} />
      </label>
    )
    const input = container.querySelector('input')!
    input.addEventListener('click', () => c.inputClick++)
    await userEvent.click(target(container, kind))
    rec(kind, 'wrapped-label', {
      change: c.change,
      inputClick: c.inputClick,
      checked: input.checked,
    })
  })

  it(`${kind}: click the text label (unchanged path)`, async () => {
    const c = counters()
    const { container } = render(<X kind={kind} name="g" label="L" onChange={() => c.change++} />)
    const input = container.querySelector('input')!
    const text = [...container.querySelectorAll('label')].find((l) => l.textContent === 'L')!
    await userEvent.click(text)
    rec(kind, 'text-label', {
      change: c.change,
      checked: input.checked,
      focused: document.activeElement === input,
    })
  })

  it(`${kind}: keyboard Tab + Space`, async () => {
    const c = counters()
    const { container } = render(
      <>
        <button>before</button>
        <X kind={kind} name="g" label="L" onChange={() => c.change++} />
      </>
    )
    const input = container.querySelector('input')!
    container.querySelector('button')!.focus()
    await userEvent.keyboard('{Tab}')
    const focused = document.activeElement === input
    await userEvent.keyboard(' ')
    rec(kind, 'keyboard', {
      focused,
      focusVisible: input.matches(':focus-visible'),
      change: c.change,
      checked: input.checked,
    })
  })
}

it('Radio: click circle of the second, then of the already checked one', async () => {
  let n = 0
  const { container } = render(
    <>
      <Radio name="rg" value="a" label="A" defaultChecked onChange={() => n++} />
      <Radio name="rg" value="b" label="B" onChange={() => n++} />
    </>
  )
  const [a, b] = [...container.querySelectorAll('input')]
  await userEvent.click(target(container, 'Radio', 1))
  const r1 = { a: a.checked, b: b.checked, n }
  await userEvent.click(target(container, 'Radio', 1))
  rec('Radio', 'group', { r1, r2: { a: a.checked, b: b.checked, n } })
})
