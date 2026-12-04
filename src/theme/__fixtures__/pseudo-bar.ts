import { expect } from 'vitest'
import { resolveColor, type Rgb } from './browser-color'

// Test helper (`style-browser` only): read the bar an element draws with its
// `::before` (`utils/current-marker.ts`).
//
// The bar is a pseudo-element, so no computed style of the item itself shows
// it. It is read here from the pseudo-element's used geometry — the box the
// browser laid out, in px, relative to the item — and its border color.
//
// What this cannot see is whether that box is actually painted (an ancestor
// could clip it). Screenshots would, but the test iframe is scaled inside the
// runner's page, so a screenshot taken there is resampled and its pixels
// cannot be counted. Painted pixels are checked by the Playwright evidence
// scripts under `changes/`, at one image pixel per CSS pixel.

export interface Bar {
  /** The bar's box relative to the item's own box, in px. */
  left: number
  top: number
  width: number
  height: number
  /** `solid` when the bar is a filled strip. */
  style: string
  color: Rgb
  alpha: number
}

/**
 * The bar an item draws, or `null` when it draws none.
 *
 * The item must have no border of its own on the bar's axis: offsets are
 * measured from its padding box and compared with its border box.
 */
export function readBar(item: Element): Bar | null {
  const pseudo = getComputedStyle(item, '::before')
  if (pseudo.content === 'none' || pseudo.display === 'none') return null
  // The offsets below are relative to the item only if the item is positioned.
  expect(getComputedStyle(item).position, 'item position').not.toBe('static')
  expect(pseudo.position).toBe('absolute')
  expect(pseudo.boxSizing).toBe('border-box')

  const px = (value: string) => parseFloat(value)
  const width = px(pseudo.width)
  const height = px(pseudo.height)
  const host = item.getBoundingClientRect()
  // Left and right, top and bottom must agree with the size: the box is where
  // the offsets say it is.
  expect(px(pseudo.left) + width + px(pseudo.right)).toBeCloseTo(host.width, 1)
  expect(px(pseudo.top) + height + px(pseudo.bottom)).toBeCloseTo(host.height, 1)

  // The strip is one border: the bar is exactly as thick as that border.
  const vertical = px(pseudo.borderInlineStartWidth) > 0
  const [thickness, style, color] = vertical
    ? [pseudo.borderInlineStartWidth, pseudo.borderInlineStartStyle, pseudo.borderInlineStartColor]
    : [pseudo.borderBottomWidth, pseudo.borderBottomStyle, pseudo.borderBottomColor]
  expect(px(thickness)).toBe(vertical ? width : height)

  return {
    left: px(pseudo.left),
    top: px(pseudo.top),
    width,
    height,
    style,
    color: resolveColor(color).rgb,
    alpha: resolveColor(color).alpha,
  }
}
