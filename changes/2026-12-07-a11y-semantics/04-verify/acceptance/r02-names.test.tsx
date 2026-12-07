// Verify round 02, FIX-1 re-check and AC-35: for every case in r02-cases.tsx
// (Checkbox / Radio / Toggle x FormLabel, consumer <label htmlFor>, wrapping <label>,
// consumer aria-label / aria-labelledby, no label, error, disabled; RadioGroup) compare with
// r02-baseline-1b6b106.json, captured by running r02-names-probe.test.tsx at 1b6b106.
import { cleanup, render } from '@testing-library/react'
import { computeAccessibleDescription, computeAccessibleName } from 'dom-accessibility-api'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import baseline from './r02-baseline-1b6b106.json'
import { cases } from './r02-cases'

afterEach(() => cleanup())

const all = cases()

function namesOf(container: HTMLElement) {
  return [...container.querySelectorAll('input')].map((i) => ({
    role: i.getAttribute('role') ?? i.type,
    name: computeAccessibleName(i),
    desc: computeAccessibleDescription(i),
  }))
}

function parse(line: string) {
  const m = /^(\w+): name=(".*") desc=(".*")$/.exec(line)!
  return { role: m[1], name: JSON.parse(m[2]) as string, desc: JSON.parse(m[3]) as string }
}

describe('FIX-1 (AC-63 changeset claim "accessible name is unchanged"): names equal 0.24.0', () => {
  it.each(all.map(([k, ui]) => ({ k, ui })))('$k', ({ k, ui }) => {
    const { container } = render(ui)
    const got = namesOf(container)
    const want = (baseline.names as Record<string, string[]>)[k].map(parse)
    expect(got.map((g) => [g.role, g.name])).toEqual(want.map((w) => [w.role, w.name]))
    // Descriptions: equal, except the error message now joins (AC-20/AC-21).
    for (const [i, g] of got.entries()) {
      if (k.includes('errorMessage +')) expect(g.desc).toBe('Req')
      else expect(g.desc).toBe(want[i].desc)
    }
  })

  it('no input carries an aria-labelledby the consumer did not pass', () => {
    for (const [k, ui] of all) {
      const { container, unmount } = render(ui)
      for (const i of container.querySelectorAll('input')) {
        const passed = k.includes('consumer aria-labelledby')
        expect(i.hasAttribute('aria-labelledby'), k).toBe(passed)
      }
      unmount()
    }
  })
})

const strip = (s: string) => s.replace(/ (aria-invalid|aria-describedby|id)="[^"]*"/g, '')

describe('AC-35: SSR markup equals 0.24.0 apart from added aria-* / id', () => {
  it.each(all.map(([k, ui]) => ({ k, ui })))('$k', ({ k, ui }) => {
    const html = renderToString(ui)
    const base = (baseline.ssr as Record<string, string>)[k]
    // Strict reading of AC-35: only *added* aria-* and id may differ. 53670a1 removes `for`
    // from the drawn box / circle / track, so this fails there (see round-02, AC-35).
    expect(strip(html)).toBe(strip(base))
  })
})
