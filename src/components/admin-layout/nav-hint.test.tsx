import { act, fireEvent, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  NAV_HINT_CLOSE_DELAY,
  NAV_HINT_OPEN_DELAY,
  NavHintPopup,
  useNavHintController,
  type NavHintController,
} from './nav-hint'

function Item({ name, controller }: { name: string; controller: NavHintController }) {
  // As the layout's items do: unmounting releases the hint it anchors.
  useEffect(() => () => controller.release(name), [controller, name])
  return (
    <button
      type="button"
      {...controller.triggerProps(name, { label: `Label ${name}`, description: `Desc ${name}` })}
    >
      {name}
    </button>
  )
}

function Harness({ items = ['a', 'b'] }: { items?: string[] }) {
  const controller = useNavHintController()
  return (
    <>
      {items.map((name) => (
        <Item key={name} name={name} controller={controller} />
      ))}
      <NavHintPopup controller={controller} />
    </>
  )
}

/**
 * jsdom guesses `:focus-visible` from the events before a focus, and guesses
 * differently from a browser (a second Tab in a row does not match). Here a
 * focused element is keyboard-focused; the keyboard/pointer distinction itself
 * is checked in a real browser (`AdminLayout.keyboard.test.tsx`).
 */
function focusIsVisible() {
  const matches = Element.prototype.matches
  return vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
    this: Element,
    selector: string
  ) {
    return selector === ':focus-visible'
      ? this === document.activeElement
      : matches.call(this, selector)
  })
}

const popups = () => document.body.querySelectorAll('[data-nav-hint]')
const mouse = { pointerType: 'mouse' }

describe('nav hint', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    focusIsVisible()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('opens after the hover delay, as an aria-hidden child of body', () => {
    render(<Harness />)
    fireEvent.pointerEnter(screen.getByText('a'), mouse)
    act(() => vi.advanceTimersByTime(NAV_HINT_OPEN_DELAY - 1))
    expect(popups()).toHaveLength(0)
    act(() => vi.advanceTimersByTime(1))
    const popup = popups()[0]
    expect(popup.parentElement).toBe(document.body)
    expect(popup).toHaveAttribute('aria-hidden', 'true')
    expect(popup).not.toHaveAttribute('tabindex')
    expect(popup).toHaveTextContent('Label aDesc a')
  })

  it('does not open when the pointer leaves before the delay, or for touch', () => {
    render(<Harness />)
    const a = screen.getByText('a')
    fireEvent.pointerEnter(a, mouse)
    fireEvent.pointerLeave(a, mouse)
    act(() => vi.advanceTimersByTime(1000))
    expect(popups()).toHaveLength(0)

    fireEvent.pointerEnter(a, { pointerType: 'touch' })
    act(() => vi.advanceTimersByTime(1000))
    expect(popups()).toHaveLength(0)
  })

  it('stays open while the pointer moves onto the popup, closes 100ms after it leaves both', () => {
    render(<Harness />)
    const a = screen.getByText('a')
    fireEvent.pointerEnter(a, mouse)
    act(() => vi.advanceTimersByTime(NAV_HINT_OPEN_DELAY))
    fireEvent.pointerLeave(a, mouse)
    fireEvent.pointerEnter(popups()[0], mouse)
    act(() => vi.advanceTimersByTime(1000))
    expect(popups()).toHaveLength(1)

    fireEvent.pointerLeave(popups()[0], mouse)
    act(() => vi.advanceTimersByTime(NAV_HINT_CLOSE_DELAY - 1))
    expect(popups()).toHaveLength(1)
    act(() => vi.advanceTimersByTime(1))
    expect(popups()).toHaveLength(0)
  })

  it('opens at once on focus and closes on blur', () => {
    render(<Harness />)
    const a = screen.getByText('a')
    act(() => a.focus())
    expect(popups()).toHaveLength(1)
    act(() => a.blur())
    expect(popups()).toHaveLength(0)
  })

  it('Escape hides it without preventing the event, until focus leaves and returns', () => {
    render(<Harness />)
    const a = screen.getByText('a')
    act(() => a.focus())
    const notCancelled = fireEvent.keyDown(a, { key: 'Escape' })
    expect(notCancelled).toBe(true)
    expect(popups()).toHaveLength(0)
    expect(a).toHaveFocus()

    fireEvent.pointerEnter(a, mouse)
    act(() => vi.advanceTimersByTime(1000))
    expect(popups()).toHaveLength(0)

    act(() => a.blur())
    act(() => a.focus())
    expect(popups()).toHaveLength(1)
  })

  it('shows one popup at most, and closes on scroll, resize and anchor unmount', () => {
    const { rerender } = render(<Harness />)
    act(() => screen.getByText('a').focus())
    act(() => screen.getByText('b').focus())
    expect(popups()).toHaveLength(1)
    expect(popups()[0]).toHaveTextContent('Label b')

    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(popups()).toHaveLength(0)

    act(() => {
      screen.getByText('b').blur()
      screen.getByText('b').focus()
    })
    act(() => {
      document.dispatchEvent(new Event('scroll'))
    })
    expect(popups()).toHaveLength(0)

    act(() => {
      screen.getByText('b').blur()
      screen.getByText('b').focus()
    })
    expect(popups()).toHaveLength(1)
    rerender(<Harness items={['a']} />)
    expect(popups()).toHaveLength(0)
  })
})
