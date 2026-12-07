import { describe, it, expect } from 'vitest'
import { invalidAttr, mergeDescribedBy } from './field-a11y'

describe('mergeDescribedBy', () => {
  it('keeps order, drops duplicates and empty parts', () => {
    expect(mergeDescribedBy('hint-1  hint-2', undefined, false, '', 'hint-1 err')).toBe(
      'hint-1 hint-2 err'
    )
  })

  it('returns undefined when nothing is left', () => {
    expect(mergeDescribedBy()).toBeUndefined()
    expect(mergeDescribedBy(undefined, '  ', false)).toBeUndefined()
  })
})

describe('invalidAttr', () => {
  it('is true while error is truthy, absent otherwise', () => {
    expect(invalidAttr(true)).toBe(true)
    expect(invalidAttr('message')).toBe(true)
    expect(invalidAttr(false)).toBeUndefined()
    expect(invalidAttr(undefined)).toBeUndefined()
  })

  it('lets a consumer value win, false included', () => {
    expect(invalidAttr(true, false)).toBe(false)
    expect(invalidAttr(false, 'grammar')).toBe('grammar')
  })
})
