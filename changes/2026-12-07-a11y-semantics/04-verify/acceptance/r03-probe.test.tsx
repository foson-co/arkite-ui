// Verify round 03 probe: records, for every case in r03-cases.tsx, the renderToString output and
// the jsdom (dom-accessibility-api) name / description of every checkbox / radio / switch input
// and radiogroup. Run at 1b6b106 to produce r03-baseline-1b6b106.json, and at the change for the
// Chromium comparison. Skipped unless R03_OUT is set.
import { cleanup, render } from '@testing-library/react'
import { computeAccessibleDescription, computeAccessibleName } from 'dom-accessibility-api'
import { writeFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it } from 'vitest'
import { cases } from './r03-cases'

afterEach(() => cleanup())

export function probe(container: HTMLElement) {
  const ctrls = [...container.querySelectorAll('input')]
    .filter((i) => ['checkbox', 'radio'].includes(i.type))
    .map((i) => ({
      role: i.getAttribute('role') ?? i.type,
      name: computeAccessibleName(i),
      desc: computeAccessibleDescription(i),
    }))
  const groups = [...container.querySelectorAll('[role="radiogroup"]')].map((g) => ({
    name: computeAccessibleName(g),
    desc: computeAccessibleDescription(g),
  }))
  return { ctrls, groups }
}

it.skipIf(!process.env.R03_OUT)('r03 probe', () => {
  const out: Record<string, unknown> = {}
  for (const c of cases()) {
    const { container, unmount } = render(c.ui)
    out[c.key] = { ...probe(container), ssr: renderToString(c.ui) }
    unmount()
  }
  writeFileSync(process.env.R03_OUT!, JSON.stringify(out, null, 1))
  expect(Object.keys(out).length).toBeGreaterThan(90)
})
