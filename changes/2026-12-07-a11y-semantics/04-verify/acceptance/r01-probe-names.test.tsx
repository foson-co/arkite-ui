// Verify round 01 probe (not an AC test): Build deviation 1 adds
// aria-labelledby to Checkbox / Radio / Toggle when `label` is set. Prints the
// computed accessible name in combinations that also have other labels, so the
// same file can be run at 1b6b106 and at the change and the output compared.
// It asserts nothing about the expected value; see round-01 for the reading.
import { cleanup, render } from '@testing-library/react'
import { computeAccessibleName } from 'dom-accessibility-api'
import type { ReactElement } from 'react'
import { writeFileSync } from 'node:fs'
import { afterEach, it } from 'vitest'
import { Checkbox } from '../components/checkbox/Checkbox'
import { FormControl, FormField, FormLabel } from '../components/form/Form'
import { Radio } from '../components/radio/Radio'
import { Toggle } from '../components/toggle/Toggle'

afterEach(() => cleanup())

const cases: [string, ReactElement][] = [
  ['Checkbox label only', <Checkbox label="I agree" />],
  [
    'Checkbox label inside FormField+FormLabel',
    <FormField>
      <FormLabel>Terms</FormLabel>
      <FormControl>
        <Checkbox label="I agree" />
      </FormControl>
    </FormField>,
  ],
  [
    'Checkbox label + external <label for>',
    <>
      <label htmlFor="cb-x">Newsletter</label>
      <Checkbox id="cb-x" label="Weekly" />
    </>,
  ],
  [
    'Toggle label inside FormField+FormLabel',
    <FormField>
      <FormLabel>Notifications</FormLabel>
      <FormControl>
        <Toggle label="Email" />
      </FormControl>
    </FormField>,
  ],
  [
    'Radio label inside FormField+FormLabel',
    <FormField>
      <FormLabel>Billing</FormLabel>
      <FormControl>
        <Radio name="b" label="Monthly" />
      </FormControl>
    </FormField>,
  ],
  ['Checkbox label + description', <Checkbox label="I agree" description="Read the terms" />],
]

it('prints accessible names', () => {
  const out: string[] = []
  for (const [name, ui] of cases) {
    const { container, unmount } = render(ui)
    const input = container.querySelector('input')!
    out.push(
      `${name} => name=${JSON.stringify(computeAccessibleName(input))} labelledby=${input.getAttribute('aria-labelledby') ?? '-'}`
    )
    unmount()
  }
  const text = 'PROBE-NAMES\n' + out.join('\n') + '\n'
  if (process.env.PROBE_OUT) writeFileSync(process.env.PROBE_OUT, text)
  console.log(text)
})
