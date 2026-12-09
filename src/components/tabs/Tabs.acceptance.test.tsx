import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState, type ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Badge } from '../badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'
import BASELINE from './__fixtures__/v0.26-tabs-baseline.json'

// 0.27-structure S3 — independent acceptance tests (pipeline-verifier,
// round 01), DOM side of AC-50 to AC-55. Chromium names and descriptions are
// in Tabs.acceptance.keyboard.test.tsx.
//
// __fixtures__/v0.26-tabs-baseline.json: innerHTML of the scenes below,
// rendered by the verifier from v0.26.0's Tabs.tsx (`git show
// e58f2fc:src/components/tabs/Tabs.tsx`) with the same JSX, useId ids
// replaced by `ID`.

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const normalizeIds = (html: string) =>
  html.replace(/:r[0-9a-z]+:|«r[0-9a-z]+»|_r_[0-9a-z]+_/g, 'ID')

function Controlled({
  children,
  initial = 'conflicts',
}: {
  children: ReactNode
  initial?: string
}) {
  const [v, setV] = useState(initial)
  return (
    <Tabs value={v} onChange={setV}>
      {children}
    </Tabs>
  )
}

describe('AC-50 count badge', () => {
  it('AC-50: aria-hidden span after the children wraps the badge; trigger describedby contains its id', () => {
    render(
      <Controlled>
        <TabsList>
          <TabsTrigger value="conflicts" badge={<Badge variant="count">3</Badge>}>
            衝突
          </TabsTrigger>
        </TabsList>
        <TabsContent value="conflicts">panel</TabsContent>
      </Controlled>
    )
    const tab = screen.getByRole('tab')
    const last = tab.lastElementChild as HTMLElement
    expect(last.tagName).toBe('SPAN')
    expect(last).toHaveAttribute('aria-hidden', 'true')
    expect(last.textContent).toBe('3')
    // children text node precedes it
    expect(tab.firstChild?.textContent).toBe('衝突')
    const ids = tab.getAttribute('aria-describedby')!.split(' ')
    expect(ids).toContain(last.id)
    // The panel is labelled by the trigger only (name excludes descriptions).
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', tab.id)
  })
})

describe('AC-51 badgeLabel', () => {
  it('AC-51: describedby points at a text node holding badgeLabel; the visual stays aria-hidden', () => {
    render(
      <Controlled>
        <TabsList>
          <TabsTrigger value="conflicts" badge={<span className="dot" />} badgeLabel="有新項目">
            衝突
          </TabsTrigger>
        </TabsList>
      </Controlled>
    )
    const tab = screen.getByRole('tab')
    const ids = tab.getAttribute('aria-describedby')!.split(' ')
    expect(ids).toHaveLength(1)
    const desc = document.getElementById(ids[0])!
    expect(desc.textContent).toBe('有新項目')
    expect(tab.querySelector('.dot')!.closest('[aria-hidden="true"]')).not.toBeNull()
  })
})

describe('AC-52 consumer describedby first', () => {
  it('AC-52: hint first, badge id after', () => {
    render(
      <Controlled>
        <TabsList>
          <TabsTrigger value="conflicts" aria-describedby="hint" badge="3">
            衝突
          </TabsTrigger>
        </TabsList>
      </Controlled>
    )
    const ids = screen.getByRole('tab').getAttribute('aria-describedby')!.split(' ')
    expect(ids[0]).toBe('hint')
    expect(ids).toHaveLength(2)
    expect(document.getElementById(ids[1])!.textContent).toBe('3')
  })

  it('AC-52: multiple consumer ids keep their order, badge last', () => {
    render(
      <Controlled>
        <TabsList>
          <TabsTrigger value="conflicts" aria-describedby="h1 h2" badge="3" badgeLabel="three">
            衝突
          </TabsTrigger>
        </TabsList>
      </Controlled>
    )
    const ids = screen.getByRole('tab').getAttribute('aria-describedby')!.split(' ')
    expect(ids.slice(0, 2)).toEqual(['h1', 'h2'])
    expect(document.getElementById(ids[2])!.textContent).toBe('three')
  })
})

describe('AC-53 empty badges and 0', () => {
  it.each([
    ['undefined', undefined],
    ['null', null],
    ['false', false],
  ])('AC-53 badge=%s: no badge element, no describedby; badgeLabel ignored', (_, badge) => {
    render(
      <Controlled>
        <TabsList>
          <TabsTrigger value="conflicts" badge={badge} badgeLabel="ignored">
            衝突
          </TabsTrigger>
        </TabsList>
      </Controlled>
    )
    const tab = screen.getByRole('tab')
    expect(tab).not.toHaveAttribute('aria-describedby')
    expect(tab.querySelector('span')).toBeNull()
    expect(tab.textContent).toBe('衝突')
  })

  it('AC-53 badge={0}: renders "0" and describes with "0"', () => {
    render(
      <Controlled>
        <TabsList>
          <TabsTrigger value="conflicts" badge={0}>
            衝突
          </TabsTrigger>
        </TabsList>
      </Controlled>
    )
    const tab = screen.getByRole('tab')
    const id = tab.getAttribute('aria-describedby')!
    expect(document.getElementById(id)!.textContent).toBe('0')
  })
})

describe('AC-54 two Tabs on one page', () => {
  it('AC-54: same value + badge in two Tabs → distinct description ids, each pointing at its own badge', () => {
    render(
      <>
        <Controlled>
          <TabsList>
            <TabsTrigger value="conflicts" badge="1">
              A
            </TabsTrigger>
          </TabsList>
        </Controlled>
        <Controlled>
          <TabsList>
            <TabsTrigger value="conflicts" badge="2" badgeLabel="two">
              B
            </TabsTrigger>
          </TabsList>
        </Controlled>
        <Controlled>
          <TabsList>
            <TabsTrigger value="conflicts" badge="3">
              C
            </TabsTrigger>
          </TabsList>
        </Controlled>
      </>
    )
    const tabs = screen.getAllByRole('tab')
    const ids = tabs.map((t) => t.getAttribute('aria-describedby')!)
    expect(new Set(ids).size).toBe(3)
    tabs.forEach((t, i) => {
      const el = document.getElementById(ids[i])!
      expect(t.contains(el)).toBe(true)
      expect(el.textContent).toBe(['1', 'two', '3'][i])
    })
    // Every id in the document is unique.
    const all = Array.from(document.querySelectorAll('[id]'), (e) => e.id)
    expect(new Set(all).size).toBe(all.length)
  })
})

describe('AC-55 (unchanged) no badge', () => {
  function Scene(props: Record<string, unknown>) {
    return (
      <Tabs value="a" onChange={() => {}} {...props}>
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" icon={<svg data-i="1" />}>
            B
          </TabsTrigger>
          <TabsTrigger value="c" disabled>
            C
          </TabsTrigger>
          <TabsTrigger value="d" className="mine" data-x="1" aria-describedby="hint">
            D
          </TabsTrigger>
          <TabsTrigger value="e" aria-describedby="h1 h2" title="t">
            E
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">pa</TabsContent>
      </Tabs>
    )
  }
  const variants: Array<[keyof typeof BASELINE, Record<string, unknown>]> = [
    ['default', {}],
    ['pills', { variant: 'pills', size: 'sm' }],
    ['underline', { variant: 'underline', size: 'lg' }],
    ['vertical', { orientation: 'vertical' }],
  ]

  // Triggers a–d: icon, disabled, className/data-*/aria-describedby last.
  it.each(variants)(
    'AC-55 %s: triggers a–d and the panel are byte-identical to v0.26.0',
    (name, props) => {
      const { container } = render(<Scene {...props} />)
      const now = normalizeIds(container.innerHTML)
      const base = BASELINE[name]
      const pick = (html: string, re: RegExp) => html.match(re)?.[0]
      for (const v of ['a', 'b', 'c', 'd']) {
        const re = new RegExp(`<button[^>]*id="IDtab-${v}"[\\s\\S]*?</button>`)
        expect(pick(now, re)).toBe(pick(base, re))
      }
      const panel = /<div id="IDtabpanel-a"[\s\S]*?<\/div>/
      expect(pick(now, panel)).toBe(pick(base, panel))
    }
  )

  // Regression for observation O1 (round 01): without a badge the consumer's
  // `aria-describedby` passes through untouched, so the whole scene is
  // byte-identical to v0.26.0 — attribute order included.
  it.each(variants)('AC-55 %s: the whole scene is byte-identical to v0.26.0', (name, props) => {
    const { container } = render(<Scene {...props} />)
    expect(normalizeIds(container.innerHTML)).toBe(BASELINE[name])
  })

  // O1 edge: an empty `aria-describedby` and repeated tokens are kept as given
  // when there is no badge, as in v0.26.0.
  it('AC-55 edge: without a badge aria-describedby="" and "x  x" are kept as given (v0.26.0)', () => {
    const { container } = render(
      <Tabs value="a" onChange={() => {}}>
        <TabsList>
          <TabsTrigger value="a" aria-describedby="">
            A
          </TabsTrigger>
          <TabsTrigger value="b" aria-describedby="x  x">
            B
          </TabsTrigger>
          <TabsTrigger value="c" aria-describedby="hint">
            C
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    const [a, b, c] = screen.getAllByRole('tab')
    expect(a).toHaveAttribute('aria-describedby', '')
    expect(b).toHaveAttribute('aria-describedby', 'x  x')
    expect(c).toHaveAttribute('aria-describedby', 'hint')
    expect(normalizeIds(container.innerHTML)).toBe(BASELINE.edge)
  })

  it('AC-55: a click on the badge switches the tab like a click elsewhere on the trigger', () => {
    render(
      <Controlled initial="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" badge={<Badge variant="count">9</Badge>}>
            B
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">pa</TabsContent>
        <TabsContent value="b">pb</TabsContent>
      </Controlled>
    )
    fireEvent.click(screen.getByText('9'))
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('pb')
  })

  it('AC-55: arrow-key roving across triggers with badges is unchanged', () => {
    render(
      <Controlled initial="a">
        <TabsList>
          <TabsTrigger value="a" badge="1">
            A
          </TabsTrigger>
          <TabsTrigger value="b" badge="2">
            B
          </TabsTrigger>
          <TabsTrigger value="c">C</TabsTrigger>
        </TabsList>
      </Controlled>
    )
    const [a, b, c] = screen.getAllByRole('tab')
    a.focus()
    fireEvent.keyDown(a, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(b)
    fireEvent.keyDown(b, { key: 'End' })
    expect(document.activeElement).toBe(c)
    fireEvent.keyDown(c, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(a)
  })
})
