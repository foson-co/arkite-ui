// Verify round 03: the 50 round-02 cases plus error / FormMessage / consumer-label cases for
// Checkbox, CheckboxCard, Radio, RadioGroup and Toggle. Only imports what exists at 1b6b106, so
// the same file runs at the baseline (r03-probe) and at the change (r03-dom).
//
// Each case carries the description the change must produce (AC-20/21/23/25/26/30/32). The
// baseline 0.24.0 description is "" everywhere (no aria-describedby existed).
import type { ReactElement } from 'react'
import { Checkbox } from '../components/checkbox/Checkbox'
import { CheckboxCard } from '../components/checkbox/CheckboxCard'
import { FormControl, FormField, FormLabel, FormMessage } from '../components/form/Form'
import { RadioGroup } from '../components/radio/Radio'
import { Radio } from '../components/radio/Radio'
import { Toggle } from '../components/toggle/Toggle'
import { cases as r02cases } from './r02-cases'

export interface Case {
  key: string
  ui: ReactElement
  /** expected accessible description of each checkbox/radio/switch input, in document order */
  desc?: string[]
  /** expected description of the role="radiogroup" element(s) */
  groupDesc?: string[]
}

type Comp = 'Checkbox' | 'CheckboxCard' | 'Radio' | 'Toggle'
const C = { Checkbox, CheckboxCard, Radio, Toggle } as const

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function el(kind: Comp, props: Record<string, any>): ReactElement {
  const X = C[kind] as unknown as (p: Record<string, unknown>) => ReactElement
  return <X name={kind === 'Radio' ? 'grp3' : undefined} {...props} />
}

export function cases(): Case[] {
  const out: Case[] = r02cases().map(([key, ui]) => ({
    key: `r02 ${key}`,
    ui,
    desc: key.includes('errorMessage +') ? ['Req'] : undefined,
  }))
  for (const k of ['Checkbox', 'CheckboxCard', 'Radio', 'Toggle'] as Comp[]) {
    out.push({
      key: `${k} | label + error only`,
      ui: el(k, { label: 'Inner', error: true }),
      desc: [''],
    })
    out.push({
      key: `${k} | label + errorMessage, no error`,
      ui: el(k, { label: 'Inner', errorMessage: 'Req' }),
      desc: ['Req'],
    })
    out.push({
      key: `${k} | label + error + empty errorMessage`,
      ui: el(k, { label: 'Inner', error: true, errorMessage: '' }),
      desc: [''],
    })
    out.push({
      key: `${k} | FormField errorMessage + FormMessage + label`,
      ui: (
        <FormField errorMessage="Bad">
          <FormLabel>Group</FormLabel>
          <FormControl>{el(k, { label: 'Inner' })}</FormControl>
          <FormMessage />
        </FormField>
      ),
      desc: ['Bad'],
    })
    out.push({
      key: `${k} | FormField errorMessage + FormMessage + own error message (AC-32)`,
      ui: (
        <FormField errorMessage="Bad">
          <FormLabel>Group</FormLabel>
          <FormControl>{el(k, { label: 'Inner', error: true, errorMessage: 'Req' })}</FormControl>
          <FormMessage />
        </FormField>
      ),
      desc: ['Bad Req'],
    })
    out.push({
      key: `${k} | FormField no errorMessage + FormMessage`,
      ui: (
        <FormField>
          <FormLabel>Group</FormLabel>
          <FormControl>{el(k, { label: 'Inner' })}</FormControl>
          <FormMessage />
        </FormField>
      ),
      desc: [''],
    })
    out.push({
      key: `${k} | consumer htmlFor + label + error + errorMessage`,
      ui: (
        <>
          <label htmlFor={`${k}-c3`}>Outside</label>
          {el(k, { id: `${k}-c3`, label: 'Inner', error: true, errorMessage: 'Req' })}
        </>
      ),
      desc: ['Req'],
    })
    out.push({
      key: `${k} | consumer htmlFor no label + error + errorMessage`,
      ui: (
        <>
          <label htmlFor={`${k}-c4`}>Outside</label>
          {el(k, { id: `${k}-c4`, error: true, errorMessage: 'Req' })}
        </>
      ),
      // Checkbox / Radio / Toggle render the message only inside the label column; with no
      // label/description that column is absent at 0.24.0 too. Description follows the DOM.
      desc: undefined,
    })
    out.push({
      key: `${k} | consumer aria-describedby + errorMessage (AC-25)`,
      ui: (
        <>
          <span id={`${k}-hint`}>Hint</span>
          {el(k, {
            label: 'Inner',
            error: true,
            errorMessage: 'Req',
            'aria-describedby': `${k}-hint`,
          })}
        </>
      ),
      desc: ['Hint Req'],
    })
    out.push({
      key: `${k} | two instances with errors (AC-22)`,
      ui: (
        <>
          {el(k, { label: 'One', error: true, errorMessage: 'E1' })}
          {el(k, { label: 'Two', error: true, errorMessage: 'E2' })}
        </>
      ),
      desc: ['E1', 'E2'],
    })
    out.push({
      key: `${k} | wrapping label + error + errorMessage`,
      ui: <label>Wrap {el(k, { label: 'Inner', error: true, errorMessage: 'Req' })}</label>,
      desc: undefined,
    })
  }
  out.push({
    key: 'Checkbox story Error',
    ui: (
      <div className="flex flex-col gap-3">
        <Checkbox label="Accept terms" error errorMessage="You must accept the terms" />
        <Checkbox label="Checked with error" error defaultChecked />
      </div>
    ),
    desc: ['You must accept the terms', ''],
  })
  out.push({
    key: 'Toggle story WithError',
    ui: (
      <Toggle label="Accept the terms" error errorMessage="You must accept the terms to continue" />
    ),
    desc: ['You must accept the terms to continue'],
  })
  const opts = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
  ]
  out.push({
    key: 'RadioGroup | error only',
    ui: <RadioGroup name="g1" error options={opts} />,
    desc: ['', ''],
    groupDesc: [''],
  })
  out.push({
    key: 'RadioGroup | errorMessage only',
    ui: <RadioGroup name="g2" errorMessage="Pick" options={opts} />,
    desc: ['', ''],
    groupDesc: ['Pick'],
  })
  out.push({
    key: 'RadioGroup | two groups with errors',
    ui: (
      <>
        <RadioGroup name="g3" error errorMessage="P1" options={opts} />
        <RadioGroup name="g4" error errorMessage="P2" options={opts} />
      </>
    ),
    desc: ['', '', '', ''],
    groupDesc: ['P1', 'P2'],
  })
  out.push({
    key: 'RadioGroup | default + error, disabled option',
    ui: (
      <RadioGroup
        name="g5"
        defaultValue="b"
        error
        errorMessage="Pick"
        options={[...opts, { value: 'c', label: 'C', disabled: true }]}
      />
    ),
    desc: ['', '', ''],
    groupDesc: ['Pick'],
  })
  return out
}
