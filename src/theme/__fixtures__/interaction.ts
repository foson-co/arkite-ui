import { commands, userEvent } from 'vitest/browser'
import type {} from '../../test-commands.style'
import { compositeOver, contrast, paintedBackground, resolveColor, type Rgb } from './browser-color'

// Test helpers (`style-browser` only) for the states a stylesheet reacts to:
// keyboard focus, pointer hover, forced colors.
//
// Everything here drives the real browser through Playwright — a real Tab key,
// a real pointer move. `element.focus()` and `fireEvent.mouseOver()` do not
// do: `:focus-visible` depends on *how* focus arrived, and `:hover` only
// matches under an actual pointer.

/**
 * Press Tab until `target` has focus, then check it is keyboard focus as the
 * browser sees it (`:focus-visible`). Throws when `target` is not reached
 * within `limit` presses or focus wraps around without reaching it.
 *
 * For controls with a hidden native input (Checkbox, Radio, Switch,
 * CheckboxCard) the target is that input — the element drawing the indicator
 * is a different one; read it with `readOutline()`.
 *
 * Reads taken straight after this resolves are deliberate: a focus indicator
 * must be complete at once, so no transition is awaited here. Do not add a
 * wait before `readOutline()` to make a spec pass.
 */
export async function tabTo(target: Element, { limit = 30 } = {}): Promise<void> {
  const seen = new Set<Element>()
  for (let presses = 0; presses < limit; presses++) {
    await userEvent.tab()
    const active = document.activeElement
    if (active === target) {
      if (!target.matches(':focus-visible')) {
        throw new Error('The target has focus but does not match :focus-visible')
      }
      return
    }
    if (active && active !== document.body) {
      if (seen.has(active)) break
      seen.add(active)
    }
  }
  throw new Error(`Tab did not reach the target (visited ${seen.size} other elements)`)
}

export interface OutlineReading {
  /** Computed `outline-style`. */
  style: string
  /** Computed `outline-width` in px. */
  width: number
  /** Computed `outline-offset` in px. */
  offset: number
  /** Computed `outline-color`, as painted. */
  color: Rgb
  /** Alpha of `outline-color`, 0..1. */
  alpha: number
  /** WCAG contrast of the outline against the surface it is drawn on. */
  contrast: number
  /** The surface color the contrast was measured against. */
  surface: Rgb
}

/**
 * The outline of the element that draws a focus indicator, and its contrast
 * against the surface around that element.
 *
 * The surface is what is painted behind the element's parent chain — correct
 * for an outline with an offset of 0 or more, which lies outside the element.
 * A translucent outline is composited onto that surface first, so a
 * `ring/40`-style color reports the contrast a user actually gets.
 */
export function readOutline(indicator: Element): OutlineReading {
  const computed = getComputedStyle(indicator)
  const { rgb, alpha } = resolveColor(computed.outlineColor)
  const surface = paintedBackground(indicator, { behind: true })
  return {
    style: computed.outlineStyle,
    width: parseFloat(computed.outlineWidth),
    offset: parseFloat(computed.outlineOffset),
    color: rgb,
    alpha,
    contrast: contrast(compositeOver({ rgb, alpha }, surface), surface),
    surface,
  }
}

/** Resolve once every transition and animation running on `element` is done. */
export async function settle(element: Element): Promise<void> {
  await Promise.all(element.getAnimations().map((animation) => animation.finished))
}

/**
 * Move the pointer away from anything a test renders.
 *
 * The Playwright pointer keeps its position between tests and between test
 * files. Left over a spot where a later test renders a card or a button, it
 * puts that element in `:hover` and its "at rest" style is read wrong. Every
 * helper here that moves the pointer parks it afterwards; call this directly
 * after a bare `userEvent.hover()` or `userEvent.click()`.
 */
export async function parkPointer(): Promise<void> {
  const park = document.createElement('div')
  park.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px'
  document.body.appendChild(park)
  try {
    await userEvent.hover(park)
  } finally {
    park.remove()
  }
}

/**
 * Hover `element` with the real pointer, wait for its transitions to finish,
 * run `read`, then park the pointer and wait for the element to return to
 * rest — also when `read` throws.
 */
export async function whileHovered<T>(element: Element, read: () => T | Promise<T>): Promise<T> {
  await userEvent.hover(element)
  try {
    if (!element.matches(':hover')) throw new Error('The element is not under the pointer')
    await settle(element)
    return await read()
  } finally {
    await parkPointer()
    await settle(element)
  }
}

/**
 * Click `element` with the real pointer and park the pointer afterwards. Focus
 * stays where the click put it, so `:focus-visible` can be asserted next.
 */
export async function clickAndPark(element: Element): Promise<void> {
  await userEvent.click(element)
  await parkPointer()
}

/**
 * Run `body` with `forced-colors: active` emulated (Windows High Contrast),
 * and restore the real setting afterwards — also when `body` throws.
 *
 * In this mode the browser drops every `box-shadow` and repaints colors with
 * system colors; `outline-style` and `outline-width` survive. Assert on those
 * two, not on colors.
 */
export async function withForcedColors<T>(body: () => T | Promise<T>): Promise<T> {
  await commands.emulateMedia({ forcedColors: 'active' })
  try {
    if (!matchMedia('(forced-colors: active)').matches) {
      throw new Error('forced-colors emulation did not take effect')
    }
    return await body()
  } finally {
    await commands.emulateMedia({ forcedColors: null })
  }
}
