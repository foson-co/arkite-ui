import { describe, it, expect } from 'vitest'
import { resolveTriggerNaming, type TriggerNamingInput } from './trigger-naming'

const base = { baseId: ':r1:', valueId: ':r1:-value' }

describe('resolveTriggerNaming: trigger', () => {
  it('keeps the value-only name when no label source is given', () => {
    const { trigger, triggerId } = resolveTriggerNaming(base)
    expect(triggerId).toBe(':r1:-trigger')
    expect(trigger).toEqual({ id: ':r1:-trigger', 'aria-labelledby': ':r1:-value' })
  })

  it('references itself, then the value, for aria-label or an id with a <label>', () => {
    expect(resolveTriggerNaming({ ...base, ariaLabel: '國家' }).trigger).toEqual({
      id: ':r1:-trigger',
      'aria-label': '國家',
      'aria-labelledby': ':r1:-trigger :r1:-value',
    })
    expect(resolveTriggerNaming({ ...base, id: 'country', hasLabel: true }).trigger).toEqual({
      id: 'country',
      'aria-labelledby': 'country :r1:-value',
    })
  })

  it('keeps the value-only name for an id with no <label> (round-01 F1)', () => {
    for (const hasLabel of [false, undefined]) {
      expect(resolveTriggerNaming({ ...base, id: 'country', hasLabel }).trigger).toEqual({
        id: 'country',
        'aria-labelledby': ':r1:-value',
      })
    }
    // aria-label still self-references without a <label>.
    expect(
      resolveTriggerNaming({ ...base, ariaLabel: '國家', hasLabel: false }).trigger[
        'aria-labelledby'
      ]
    ).toBe(':r1:-trigger :r1:-value')
  })

  it('puts consumer aria-labelledby first and lets it win over aria-label', () => {
    const { trigger } = resolveTriggerNaming({
      ...base,
      ariaLabelledBy: 'lbl  other',
      ariaLabel: 'ignored by accname',
    })
    expect(trigger['aria-labelledby']).toBe('lbl other :r1:-value')
  })

  it('merges aria-describedby (consumer first) and lets consumer aria-invalid win', () => {
    const { trigger } = resolveTriggerNaming({
      ...base,
      ariaDescribedBy: 'hint',
      errorId: 'err',
      error: true,
      ariaInvalid: false,
    })
    expect(trigger['aria-describedby']).toBe('hint err')
    expect(trigger['aria-invalid']).toBe(false)
    expect(resolveTriggerNaming({ ...base, error: true }).trigger['aria-invalid']).toBe(true)
    expect(resolveTriggerNaming({ ...base, errorId: false }).trigger).not.toHaveProperty(
      'aria-describedby'
    )
  })
})

describe('resolveTriggerNaming: popup', () => {
  it('reuses consumer aria-labelledby and renders no name span', () => {
    const naming = resolveTriggerNaming({ ...base, ariaLabelledBy: 'lbl', ariaLabel: 'x' })
    expect(naming.popup).toEqual({ 'aria-labelledby': 'lbl' })
    expect(naming.nameSpan).toBeNull()
  })

  it('names the popup through its own span: aria-label, then label text, then fallback', () => {
    const title = (input: TriggerNamingInput) => {
      const naming = resolveTriggerNaming(input)
      expect(naming.popup).toEqual({ 'aria-labelledby': ':r1:-name' })
      expect(naming.nameSpan?.id).toBe(':r1:-name')
      return naming.nameSpan?.title
    }
    const fallbackName = 'Select...'
    expect(title({ ...base, ariaLabel: '國家', labelText: 'Label', fallbackName })).toBe('國家')
    expect(title({ ...base, id: 'country', labelText: '國家', fallbackName })).toBe('國家')
    expect(title({ ...base, id: 'country', labelText: '', fallbackName })).toBe('Select...')
    expect(title({ ...base, fallbackName })).toBe('Select...')
  })

  it('never points the popup at the trigger', () => {
    for (const input of [
      base,
      { ...base, id: 'country' },
      { ...base, ariaLabel: '國家' },
      { ...base, ariaLabelledBy: 'lbl' },
    ]) {
      const { popup, triggerId } = resolveTriggerNaming(input)
      expect(popup['aria-labelledby'].split(' ')).not.toContain(triggerId)
    }
  })
})
