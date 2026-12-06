import { contrastRatio, hexLuminance } from '../contrast'

/** 8-bit sRGB channels, 0..255. */
export type Rgb = [number, number, number]

/** A resolved color: 8-bit sRGB channels plus alpha in 0..1. */
export interface ResolvedColor {
  rgb: Rgb
  alpha: number
}

let canvasContext: CanvasRenderingContext2D | null = null

function context(): CanvasRenderingContext2D {
  if (!canvasContext) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    canvasContext = canvas.getContext('2d', { willReadFrequently: true })
    if (!canvasContext) throw new Error('2D canvas is not available')
  }
  return canvasContext
}

/**
 * Test helper (`style-browser` only): what the browser paints for a CSS color,
 * as 8-bit sRGB.
 *
 * Computed colors are not always `rgb(…)`: anything that went through
 * `color-mix(in oklab, …)` or a relative color comes back as `oklab(…)`, and
 * the string keeps more digits than a pixel does. Tests compare what is
 * painted, so every color goes through here before it is compared or measured.
 *
 * `rgb()`/`rgba()` strings are parsed directly — a canvas stores premultiplied
 * pixels, and reading a translucent color back from one loses precision.
 * Everything else is painted onto a 1×1 canvas and read back.
 */
export function resolveColor(color: string): ResolvedColor {
  const legacy = color.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)(?:\s*[,/]\s*(\d*\.?\d+))?\s*\)$/
  )
  if (legacy) {
    return {
      rgb: [Number(legacy[1]), Number(legacy[2]), Number(legacy[3])].map(Math.round) as Rgb,
      alpha: legacy[4] === undefined ? 1 : Number(legacy[4]),
    }
  }
  if (!CSS.supports('color', color)) throw new Error(`Not a CSS color: ${JSON.stringify(color)}`)
  const ctx = context()
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  return { rgb: [r, g, b], alpha: a / 255 }
}

/**
 * The 8-bit color of an `"H S% L%"` token value, as the browser computes
 * `hsl()` for an element — the same rounding a `bg-*` or `outline-*` utility
 * gets. (A canvas rounds some values one step differently.)
 */
export function tokenColor(hsl: string): Rgb {
  const probe = document.createElement('span')
  probe.style.color = `hsl(${hsl})`
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()
  return resolveColor(computed).rgb
}

/** `rgb(r, g, b)` for an 8-bit triple — the form fixtures and messages use. */
export function rgbString([r, g, b]: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`
}

/** Largest per-channel difference between two 8-bit colors. */
export function channelDistance(a: Rgb, b: Rgb): number {
  return Math.max(...a.map((value, index) => Math.abs(value - b[index])))
}

/**
 * A translucent color over an opaque one, composited in sRGB — what the
 * browser does for `background-color` and `box-shadow`, and the method the
 * interaction-signals Proposal used for its `ring-ring/40` numbers.
 */
export function compositeOver(top: ResolvedColor, bottom: Rgb): Rgb {
  return top.rgb.map((value, index) =>
    Math.round(value * top.alpha + bottom[index] * (1 - top.alpha))
  ) as Rgb
}

/** WCAG 2.1 relative luminance of an 8-bit color, by `theme/contrast.ts`. */
export function luminance(rgb: Rgb): number {
  return hexLuminance(`#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`)
}

/** WCAG 2.1 contrast ratio between two 8-bit colors, by `theme/contrast.ts`. */
export function contrast(a: Rgb, b: Rgb): number {
  return contrastRatio(luminance(a), luminance(b))
}

/**
 * The opaque color painted behind an element's box: its own and its
 * ancestors' backgrounds, composited from the first opaque one upward. The
 * canvas itself is white when nothing in the chain is opaque.
 *
 * Pass `{ behind: true }` for what lies *around* the element instead — the
 * surface an outline with a non-negative offset is drawn on.
 */
export function paintedBackground(element: Element, { behind = false } = {}): Rgb {
  const layers: ResolvedColor[] = []
  let node: Element | null = behind ? element.parentElement : element
  while (node) {
    const layer = resolveColor(getComputedStyle(node).backgroundColor)
    if (layer.alpha > 0) layers.push(layer)
    if (layer.alpha === 1) break
    node = node.parentElement
  }
  let painted: Rgb = [255, 255, 255]
  for (const layer of layers.reverse()) painted = compositeOver(layer, painted)
  return painted
}
