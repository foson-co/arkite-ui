import { afterEach, describe, it, expect } from 'vitest'
import { labelText } from './label-text'

function mount(html: string) {
  document.body.innerHTML = html
  return document.querySelector('input')
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('labelText', () => {
  it('reads the text of the associated label', () => {
    expect(labelText(mount('<label for="a">Due date</label><input id="a">'))).toBe('Due date')
  })

  it('leaves out aria-hidden descendants such as the required asterisk', () => {
    const input = mount(
      '<label for="a">Due date<span aria-hidden="true"> *</span></label><input id="a">'
    )
    expect(labelText(input)).toBe('Due date')
  })

  it('collapses whitespace and joins several labels with a space', () => {
    const input = mount(
      '<label for="a">  Due\n date </label><input id="a"><label for="a">(UTC)</label>'
    )
    expect(labelText(input)).toBe('Due date (UTC)')
  })

  it('returns an empty string without a label or input', () => {
    expect(labelText(mount('<input id="a">'))).toBe('')
    expect(labelText(null)).toBe('')
    expect(labelText(document.createElement('input'))).toBe('')
  })
})
