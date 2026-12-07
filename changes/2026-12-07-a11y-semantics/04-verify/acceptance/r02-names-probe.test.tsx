// Verify round 02 probe: prints accessible name / description (jsdom, dom-accessibility-api)
// and the SSR markup for every case in r02-cases.tsx. Run at 1b6b106 and at the change.
import { cleanup, render } from '@testing-library/react'
import { computeAccessibleDescription, computeAccessibleName } from 'dom-accessibility-api'
import { renderToString } from 'react-dom/server'
import { writeFileSync } from 'node:fs'
import { afterEach, it } from 'vitest'
import { cases } from './r02-cases'

afterEach(() => cleanup())

it.skipIf(!process.env.R02_OUT)('prints names and SSR markup', () => {
  const names: Record<string, string[]> = {}
  const ssr: Record<string, string> = {}
  for (const [key, ui] of cases()) {
    const { container, unmount } = render(ui)
    names[key] = [...container.querySelectorAll('input')].map(
      (i) =>
        `${i.getAttribute('role') ?? i.type}: name=${JSON.stringify(computeAccessibleName(i))} desc=${JSON.stringify(computeAccessibleDescription(i))}`
    )
    unmount()
    ssr[key] = renderToString(ui)
  }
  const out = process.env.R02_OUT!
  writeFileSync(`${out}/names.json`, JSON.stringify(names, null, 2))
  writeFileSync(`${out}/ssr.json`, JSON.stringify(ssr, null, 2))
})
