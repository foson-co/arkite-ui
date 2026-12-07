// Verify round 02: name-source combinations for Checkbox / Radio / Toggle.
// Same file is run at 1b6b106 and at the change; the outputs are compared.
import type { ReactElement } from 'react'
import { Checkbox } from '../components/checkbox/Checkbox'
import { FormControl, FormField, FormLabel } from '../components/form/Form'
import { Radio, RadioGroup } from '../components/radio/Radio'
import { Toggle } from '../components/toggle/Toggle'

type Comp = 'Checkbox' | 'Radio' | 'Toggle'
const C = { Checkbox, Radio, Toggle } as const

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function el(kind: Comp, props: Record<string, any>): ReactElement {
  const X = C[kind] as unknown as (p: Record<string, unknown>) => ReactElement
  return <X name={kind === 'Radio' ? 'grp' : undefined} {...props} />
}

export function cases(): [string, ReactElement][] {
  const out: [string, ReactElement][] = []
  for (const k of ['Checkbox', 'Radio', 'Toggle'] as Comp[]) {
    out.push([`${k} | label`, el(k, { label: 'Inner' })])
    out.push([`${k} | no label`, el(k, {})])
    out.push([`${k} | no label + aria-label`, el(k, { 'aria-label': 'AL' })])
    out.push([`${k} | label + aria-label`, el(k, { label: 'Inner', 'aria-label': 'AL' })])
    out.push([
      `${k} | label + consumer aria-labelledby`,
      <>
        <span id={`${k}-ext`}>Ext</span>
        {el(k, { label: 'Inner', 'aria-labelledby': `${k}-ext` })}
      </>,
    ])
    out.push([
      `${k} | no label + consumer aria-labelledby`,
      <>
        <span id={`${k}-ext2`}>Ext2</span>
        {el(k, { 'aria-labelledby': `${k}-ext2` })}
      </>,
    ])
    out.push([
      `${k} | FormLabel + label`,
      <FormField>
        <FormLabel>Group</FormLabel>
        <FormControl>{el(k, { label: 'Inner' })}</FormControl>
      </FormField>,
    ])
    out.push([
      `${k} | FormLabel no label`,
      <FormField>
        <FormLabel>Group</FormLabel>
        <FormControl>{el(k, {})}</FormControl>
      </FormField>,
    ])
    out.push([
      `${k} | FormLabel + label + errorMessage(FormField)`,
      <FormField errorMessage="Bad">
        <FormLabel>Group</FormLabel>
        <FormControl>{el(k, { label: 'Inner' })}</FormControl>
      </FormField>,
    ])
    out.push([
      `${k} | FormLabel + label + aria-label`,
      <FormField>
        <FormLabel>Group</FormLabel>
        <FormControl>{el(k, { label: 'Inner', 'aria-label': 'AL' })}</FormControl>
      </FormField>,
    ])
    out.push([
      `${k} | consumer htmlFor + label`,
      <>
        <label htmlFor={`${k}-cid`}>Outside</label>
        {el(k, { id: `${k}-cid`, label: 'Inner' })}
      </>,
    ])
    out.push([
      `${k} | consumer htmlFor no label`,
      <>
        <label htmlFor={`${k}-cid2`}>Outside</label>
        {el(k, { id: `${k}-cid2` })}
      </>,
    ])
    out.push([`${k} | wrapping label + label`, <label>Wrap {el(k, { label: 'Inner' })}</label>])
    out.push([`${k} | wrapping label no label`, <label>Wrap {el(k, {})}</label>])
    out.push([
      `${k} | label + error + errorMessage + description`,
      el(k, { label: 'Inner', error: true, errorMessage: 'Req', description: 'Desc' }),
    ])
    out.push([`${k} | label + disabled`, el(k, { label: 'Inner', disabled: true })])
  }
  out.push([
    'RadioGroup | label + options',
    <RadioGroup
      name="rg"
      options={[
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ]}
    />,
  ])
  out.push([
    'RadioGroup | FormLabel + error',
    <FormField errorMessage="Pick">
      <FormLabel>Plan</FormLabel>
      <FormControl>
        <RadioGroup
          name="rg2"
          error
          errorMessage="Pick one"
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
        />
      </FormControl>
    </FormField>,
  ])
  return out
}
