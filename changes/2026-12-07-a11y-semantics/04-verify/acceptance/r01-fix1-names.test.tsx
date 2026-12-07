// Verify round 01, FIX-1 reproduction. Build deviation 1 (aria-labelledby on
// Checkbox / Radio / Toggle with `label`) is documented in the changeset and
// MIGRATION.md as "the accessible name does not change". The expected values
// below are the names computed at 0.24.0 (1b6b106), captured with
// r01-probe-names.test.tsx in both trees. They fail at e12db3b: aria-labelledby
// takes precedence over every <label for>, so any other label of the input
// (FormLabel through FormControl, a consumer's own <label htmlFor>) is dropped.
import { cleanup, render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Checkbox } from '../components/checkbox/Checkbox'
import { FormControl, FormField, FormLabel } from '../components/form/Form'
import { Radio } from '../components/radio/Radio'
import { Toggle } from '../components/toggle/Toggle'

afterEach(() => cleanup())

const cases: [string, ReactElement, string][] = [
  ['Checkbox, label only (control)', <Checkbox label="I agree" />, 'I agree'],
  [
    'Checkbox label inside FormField + FormLabel',
    <FormField>
      <FormLabel>Terms</FormLabel>
      <FormControl>
        <Checkbox label="I agree" />
      </FormControl>
    </FormField>,
    'Terms I agree',
  ],
  [
    'Checkbox label + consumer <label htmlFor>',
    <>
      <label htmlFor="cb-x">Newsletter</label>
      <Checkbox id="cb-x" label="Weekly" />
    </>,
    'Newsletter Weekly',
  ],
  [
    'Toggle label inside FormField + FormLabel',
    <FormField>
      <FormLabel>Notifications</FormLabel>
      <FormControl>
        <Toggle label="Email" />
      </FormControl>
    </FormField>,
    'Notifications Email',
  ],
  [
    'Radio label inside FormField + FormLabel',
    <FormField>
      <FormLabel>Billing</FormLabel>
      <FormControl>
        <Radio name="b" label="Monthly" />
      </FormControl>
    </FormField>,
    'Billing Monthly',
  ],
]

describe('FIX-1 accessible name of labelled Checkbox / Radio / Toggle equals 0.24.0', () => {
  it.each(cases)('%s', (_, ui, name) => {
    const { container } = render(ui)
    expect(container.querySelector('input')).toHaveAccessibleName(name)
  })
})
