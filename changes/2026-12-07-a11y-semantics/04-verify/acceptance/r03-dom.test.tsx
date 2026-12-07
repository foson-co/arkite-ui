// Verify round 03 (unit / jsdom): Checkbox, CheckboxCard, Radio, RadioGroup and Toggle against
// 0.24.0 (r03-baseline-1b6b106.json, recorded by r03-probe at 1b6b106), 100 cases.
//
// AC-35  SSR markup: same tags, same text, same attributes with the same values, in the same
//        order. Allowed differences: attributes that only the change has must be aria-* or id;
//        id values and id references (id, for, aria-describedby, aria-labelledby, aria-controls,
//        aria-owns) are compared through a one-to-one mapping baseline -> change, because the
//        extra useId() in RadioGroup shifts React's ids (:R1: -> :R3:). Orchestrator ruling,
//        round 03: an id value shift caused by the new error id is inside "added aria-*, id".
// AC-36  names (FormLabel, consumer <label htmlFor>, error state) equal 0.24.0; the error message
// /20/21 is in the description, never in the name; no aria-labelledby the consumer did not pass.
// hydr.  hydrateRoot over the change's own SSR output logs nothing (no id mismatch).
import { act, cleanup, render } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import baseline from './r03-baseline-1b6b106.json'
import { cases } from './r03-cases'
import { probe } from './r03-probe.test'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

type Rec = {
  ctrls: { role: string; name: string; desc: string }[]
  groups: { name: string; desc: string }[]
  ssr: string
}
const base = baseline as unknown as Record<string, Rec>
const all = cases()

const ID_ATTRS = new Set([
  'id',
  'for',
  'aria-describedby',
  'aria-labelledby',
  'aria-controls',
  'aria-owns',
])

/** Returns a list of differences between the baseline and the change's markup ([] = equal). */
export function domDiff(baseHtml: string, curHtml: string): string[] {
  const parse = (h: string) => {
    const t = document.createElement('template')
    t.innerHTML = h
    return t.content
  }
  const diffs: string[] = []
  const b2c = new Map<string, string>()
  const c2b = new Map<string, string>()
  const mapId = (bv: string, cv: string, where: string) => {
    const bt = bv.split(/\s+/).filter(Boolean)
    let ct = cv.split(/\s+/).filter(Boolean)
    // aria-describedby may gain the component's error id after the consumer's tokens (AC-25)
    if (where.endsWith('[aria-describedby]') && ct.length > bt.length) ct = ct.slice(0, bt.length)
    if (bt.length !== ct.length) return diffs.push(`${where}: token count ${bv} vs ${cv}`)
    bt.forEach((b, i) => {
      const c = ct[i]
      if ((b2c.has(b) && b2c.get(b) !== c) || (c2b.has(c) && c2b.get(c) !== b))
        diffs.push(`${where}: id mapping ${b} -> ${c} conflicts`)
      b2c.set(b, c)
      c2b.set(c, b)
    })
  }
  const walk = (b: Node, c: Node, path: string) => {
    if (b.nodeType !== c.nodeType) return diffs.push(`${path}: node type`)
    if (b.nodeType === Node.TEXT_NODE || b.nodeType === Node.COMMENT_NODE) {
      if (b.textContent !== c.textContent)
        diffs.push(`${path}: text "${b.textContent}" vs "${c.textContent}"`)
      return
    }
    if (b instanceof Element && c instanceof Element) {
      if (b.tagName !== c.tagName) return diffs.push(`${path}: tag ${b.tagName} vs ${c.tagName}`)
      path = `${path}>${b.tagName.toLowerCase()}`
      const bNames = b.getAttributeNames()
      const cNames = c.getAttributeNames()
      for (const n of bNames) {
        if (!c.hasAttribute(n)) {
          diffs.push(`${path}: attribute ${n} removed`)
          continue
        }
        const bv = b.getAttribute(n)!
        const cv = c.getAttribute(n)!
        if (ID_ATTRS.has(n)) mapId(bv, cv, `${path}[${n}]`)
        else if (bv !== cv) diffs.push(`${path}[${n}]: "${bv}" vs "${cv}"`)
      }
      const added = cNames.filter((n) => !b.hasAttribute(n))
      for (const n of added)
        if (!(n === 'id' || n.startsWith('aria-'))) diffs.push(`${path}: added ${n}`)
      // attribute order of the attributes both have
      const common = cNames.filter((n) => b.hasAttribute(n))
      if (common.join() !== bNames.join())
        diffs.push(`${path}: attribute order ${bNames} vs ${common}`)
    }
    const bk = [...b.childNodes]
    const ck = [...c.childNodes]
    if (bk.length !== ck.length)
      return diffs.push(`${path}: child count ${bk.length} vs ${ck.length}`)
    bk.forEach((x, i) => walk(x, ck[i], `${path}/${i}`))
  }
  walk(parse(baseHtml), parse(curHtml), '')
  return diffs
}

describe('AC-35: SSR DOM equals 0.24.0 apart from added aria-* / id (ids compared by mapping)', () => {
  it.each(all.map((c) => ({ k: c.key, c })))('$k', ({ k, c }) => {
    expect(domDiff(base[k].ssr, renderToString(c.ui))).toEqual([])
  })

  it('the comparison itself rejects a removed for, a changed class and an added onclick-like attribute', () => {
    const b = '<div class="a"><input id=":R1:"/><label for=":R1:">x</label></div>'
    expect(
      domDiff(b, '<div class="a"><input id=":R3:"/><label for=":R3:">x</label></div>')
    ).toEqual([])
    expect(domDiff(b, '<div class="a"><input id=":R3:"/><label>x</label></div>')).not.toEqual([])
    expect(
      domDiff(b, '<div class="b"><input id=":R3:"/><label for=":R3:">x</label></div>')
    ).not.toEqual([])
    expect(
      domDiff(b, '<div class="a"><input id=":R3:"/><label for=":R4:">x</label></div>')
    ).not.toEqual([])
    expect(
      domDiff(b, '<div class="a" data-x="1"><input id=":R3:"/><label for=":R3:">x</label></div>')
    ).not.toEqual([])
  })
})

describe('AC-36 / AC-20 / AC-21: names equal 0.24.0, error message only in the description', () => {
  it.each(all.map((c) => ({ k: c.key, c })))('$k', ({ k, c }) => {
    const { container } = render(c.ui)
    const got = probe(container)
    expect(got.ctrls.map((x) => [x.role, x.name])).toEqual(
      base[k].ctrls.map((x) => [x.role, x.name])
    )
    expect(got.groups.map((x) => x.name)).toEqual(base[k].groups.map((x) => x.name))
    // 0.24.0 had no description except where the consumer passed aria-describedby
    if (!k.includes('consumer aria-describedby'))
      expect(base[k].ctrls.every((x) => x.desc === '')).toBe(true)
    if (c.desc) expect(got.ctrls.map((x) => x.desc)).toEqual(c.desc)
    if (c.groupDesc) expect(got.groups.map((x) => x.desc)).toEqual(c.groupDesc)
    // the error message never joins the name, unless it already did at 0.24.0 (a wrapping
    // <label> or CheckboxCard, whose <label> holds the message text; name equality above)
    got.ctrls.forEach((x, i) => {
      for (const t of x.desc.split(' ').filter(Boolean)) {
        if (!['Bad', 'Req', 'E1', 'E2', 'must'].includes(t)) continue
        if (base[k].ctrls[i].name.split(' ').includes(t)) continue
        expect(x.name.split(' ')).not.toContain(t)
      }
    })
    for (const i of container.querySelectorAll('input')) {
      expect(i.hasAttribute('aria-labelledby')).toBe(k.includes('consumer aria-labelledby'))
    }
  })
})

describe('hydration: no id mismatch', () => {
  it.each(all.map((c) => ({ k: c.key, c })))('$k', async ({ c }) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warns = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const recoverable: unknown[] = []
    const host = document.createElement('div')
    host.innerHTML = renderToString(c.ui)
    document.body.appendChild(host)
    let root: ReturnType<typeof hydrateRoot> | undefined
    await act(async () => {
      root = hydrateRoot(host, c.ui, { onRecoverableError: (e) => recoverable.push(e) })
    })
    const seen = { recoverable, errors: [...errors.mock.calls], warns: [...warns.mock.calls] }
    act(() => root!.unmount())
    host.remove()
    expect(seen).toEqual({ recoverable: [], errors: [], warns: [] })
  })
})
