// contrast-focus round-01 independent verifier: shared helpers for the
// `style-browser` specs. Copied to src/__verify_r01__/ by r01-run.sh; never
// part of the package. Written from the Proposal's AC text (rev 3), not from
// the implementation.
import { page, userEvent } from 'vitest/browser'
import { channelDistance, resolveColor, type Rgb } from '../theme/__fixtures__/browser-color'

export type Geometry = 'outset' | 'tight' | 'inset'
export const OFFSET: Record<Geometry, number> = { outset: 2, tight: 0, inset: -2 }

/** Independent WCAG math on 8-bit colors (not src/theme/contrast.ts). */
const lin = (c: number) => {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
export const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
export function ratio(a: Rgb, b: Rgb): number {
  const la = lum(a)
  const lb = lum(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Composite rgba over an opaque color. */
export function over(top: { rgb: Rgb; alpha: number }, bottom: Rgb): Rgb {
  return top.rgb.map((c, i) => Math.round(c * top.alpha + bottom[i] * (1 - top.alpha))) as Rgb
}

/** The color a CSS expression resolves to (e.g. `hsl(var(--ring))`), as painted. */
export function cssColor(expr: string, parent: Element = document.body): Rgb {
  const el = document.createElement('i')
  el.style.cssText = `display:block;width:1px;height:1px;background-color:${expr}`
  parent.appendChild(el)
  const value = getComputedStyle(el).backgroundColor
  el.remove()
  return resolveColor(value).rgb
}

/**
 * Press Tab until `target` has focus (real keyboard), checking it matches
 * :focus-visible. Unlike the shared tabTo(), it tolerates focus passing
 * through the same element twice (focus traps) up to `limit` presses.
 */
export const IS_WEBKIT =
  /AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent)

/**
 * One Tab press. WebKit (like Safari's default setting) moves Tab through
 * form fields only; Option+Tab is its "every focusable element" key, which is
 * what a keyboard user there presses to reach buttons and links.
 */
export async function pressTab({ shift = false } = {}) {
  const mods = (IS_WEBKIT ? ['Alt'] : []).concat(shift ? ['Shift'] : [])
  const open = mods.map((m) => `{${m}>}`).join('')
  const close = mods
    .reverse()
    .map((m) => `{/${m}}`)
    .join('')
  await userEvent.keyboard(`${open}{Tab}${close}`)
}

export async function tabUntil(target: Element, { limit = 80, shift = false } = {}) {
  for (let i = 0; i < limit; i++) {
    await pressTab({ shift })
    if (document.activeElement === target) {
      if (!target.matches(':focus-visible')) throw new Error('focused but not :focus-visible')
      return
    }
  }
  throw new Error(`Tab did not reach ${describe(target)} in ${limit} presses`)
}

export function describe(el: Element | null): string {
  if (!el) return 'null'
  const label =
    el.getAttribute('aria-label') ?? (el.textContent ?? '').trim().slice(0, 30) ?? el.tagName
  return `<${el.tagName.toLowerCase()} "${label}">`
}

export interface Pixels {
  data: Uint8ClampedArray
  width: number
  height: number
  /** image px per CSS px */
  scale: number
}

/** A screenshot of the whole test frame, decoded. */
export async function screenshot(): Promise<Pixels> {
  const shot = await page.screenshot({ save: false })
  const b64 = typeof shot === 'string' ? shot : (shot as { base64: string }).base64
  const img = new Image()
  img.src = `data:image/png;base64,${b64}`
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0)
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  return { data, width: canvas.width, height: canvas.height, scale: canvas.width / innerWidth }
}

export function pixel(p: Pixels, x: number, y: number): Rgb {
  const px = Math.round(x * p.scale)
  const py = Math.round(y * p.scale)
  const i = (py * p.width + px) * 4
  return [p.data[i], p.data[i + 1], p.data[i + 2]]
}

export interface SideSample {
  side: 'top' | 'right' | 'bottom' | 'left'
  x: number
  y: number
  rgb: Rgb
  ok: boolean
}

/**
 * AC-03: the midpoint of each side of the outline stroke, read off a real
 * screenshot. The stroke of width w at offset o spans [o, o + w] outside the
 * border box; its center line is at o + w/2. A side passes when any of the
 * three pixels across the stroke center is the outline color (± tol).
 */
export async function fourSides(el: Element, color: Rgb, tol = 6): Promise<SideSample[]> {
  const cs = getComputedStyle(el)
  const o = parseFloat(cs.outlineOffset)
  const w = parseFloat(cs.outlineWidth)
  // let CSS transitions and JS (framer-motion) entrance animations finish
  await settleAll()
  await new Promise((r) => setTimeout(r, 700))
  const r = el.getBoundingClientRect()
  const d = o + w / 2
  const shot = await screenshot()
  const pts: Array<[SideSample['side'], number, number, number, number]> = [
    ['top', (r.left + r.right) / 2, r.top - d, 0, 1],
    ['right', r.right + d, (r.top + r.bottom) / 2, 1, 0],
    ['bottom', (r.left + r.right) / 2, r.bottom + d, 0, 1],
    ['left', r.left - d, (r.top + r.bottom) / 2, 1, 0],
  ]
  return pts.map(([side, x, y, dx, dy]) => {
    const step = 0.5 / shot.scale
    const candidates = [-1, 0, 1].map((k) =>
      pixel(shot, x + dx * k * step * 2, y + dy * k * step * 2)
    )
    const hit = candidates.find((c) => channelDistance(c, color) <= tol)
    return { side, x, y, rgb: hit ?? candidates[1], ok: Boolean(hit) }
  })
}

export interface Outline {
  style: string
  width: number
  offset: number
  rgb: Rgb
  alpha: number
}

export function outline(el: Element): Outline {
  const cs = getComputedStyle(el)
  const c = resolveColor(cs.outlineColor)
  return {
    style: cs.outlineStyle,
    width: parseFloat(cs.outlineWidth),
    offset: parseFloat(cs.outlineOffset),
    rgb: c.rgb,
    alpha: c.alpha,
  }
}

/** "Library frame" per the Proposal's glossary. */
export function isLibraryFrame(o: Outline): boolean {
  return o.style === 'solid' && o.width >= 2 && o.alpha === 1
}

/** Opaque background painted behind/at `el`, compositing translucent layers and opacity. */
export function surfaceAt(el: Element, { behind = false } = {}): Rgb {
  const layers: Array<{ rgb: Rgb; alpha: number }> = []
  let node: Element | null = behind ? el.parentElement : el
  while (node) {
    const c = resolveColor(getComputedStyle(node).backgroundColor)
    if (c.alpha > 0) layers.push(c)
    if (c.alpha === 1) break
    node = node.parentElement
  }
  let painted: Rgb = [255, 255, 255]
  for (const layer of layers.reverse()) painted = over(layer, painted)
  return painted
}

/** Product of `opacity` up the ancestor chain (an outline is painted at this alpha). */
export function effectiveOpacity(el: Element): number {
  let o = 1
  for (let n: Element | null = el; n; n = n.parentElement)
    o *= parseFloat(getComputedStyle(n).opacity)
  return o
}

export async function park() {
  const p = document.createElement('div')
  p.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px'
  p.style.zIndex = '2147483647'
  document.body.appendChild(p)
  await userEvent.hover(p, { force: true } as never)
  p.remove()
}

export async function settleAll() {
  await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})))
}
