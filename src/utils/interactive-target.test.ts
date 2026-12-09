import { afterEach, describe, expect, it } from 'vitest'
import { isInteractiveTarget } from './interactive-target'

function mount(html: string) {
  const container = document.createElement('div')
  container.setAttribute('tabindex', '0')
  container.innerHTML = html
  document.body.appendChild(container)
  return container
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('isInteractiveTarget', () => {
  it('is false for plain content, even when the container itself is interactive', () => {
    const container = mount('<span id="t">text</span>')
    expect(isInteractiveTarget(container.querySelector('#t'), container)).toBe(false)
    expect(isInteractiveTarget(container, container)).toBe(false)
  })

  it('is true for an interactive element and for anything inside one', () => {
    const container = mount('<button id="b"><span id="t">icon</span></button>')
    expect(isInteractiveTarget(container.querySelector('#b'), container)).toBe(true)
    expect(isInteractiveTarget(container.querySelector('#t'), container)).toBe(true)
  })

  it('counts a disabled control', () => {
    const container = mount('<button id="t" disabled>x</button>')
    expect(isInteractiveTarget(container.querySelector('#t'), container)).toBe(true)
  })

  it('is true for a target outside the container (portal)', () => {
    const container = mount('<span>row</span>')
    const portal = document.createElement('span')
    document.body.appendChild(portal)
    expect(isInteractiveTarget(portal, container)).toBe(true)
  })

  it('is false for a non-Element target', () => {
    const container = mount('<span>row</span>')
    expect(isInteractiveTarget(null, container)).toBe(false)
    expect(isInteractiveTarget(container.firstChild!.firstChild, container)).toBe(false)
  })

  it('ignores tabindex="-1" and hidden inputs', () => {
    const container = mount('<div id="a" tabindex="-1"></div><input id="b" type="hidden" />')
    expect(isInteractiveTarget(container.querySelector('#a'), container)).toBe(false)
    expect(isInteractiveTarget(container.querySelector('#b'), container)).toBe(false)
  })
})
