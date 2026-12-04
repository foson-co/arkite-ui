import baseline from './baseline-0.23.1.json'

export type ShadowToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

/**
 * Test helper (`style-browser` only): the layers of a computed `box-shadow`
 * that actually paint.
 *
 * Tailwind composes `box-shadow` from five slots (inset shadow, inset ring,
 * ring offset, ring, shadow) and fills the unused ones with `0 0 #0000`, so
 * the computed value of a plain `shadow-sm` element starts with transparent
 * zero-size layers. Those are dropped here; what is left is the shadow itself.
 * A value with nothing left to paint normalises to `'none'`.
 */
export function paintedShadow(element: Element): string {
  const value = getComputedStyle(element).boxShadow
  if (value === 'none') return 'none'
  const layers = value
    // Split on the commas between layers, not the ones inside `rgba(…)`.
    .split(/,\s*(?![^(]*\))/)
    .filter((layer) => !/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px( inset)?$/.test(layer.trim()))
  return layers.length > 0 ? layers.join(', ') : 'none'
}

/**
 * Test helper (`style-browser` only): what the browser computes for a shadow
 * token as it was defined in v0.23.1. The definition string comes from the
 * frozen fixture and is applied as an inline style, so the expected value
 * never passes through Tailwind or the current stylesheet.
 */
export function baselineShadow(token: ShadowToken): string {
  const definition = (baseline.css.theme as Record<string, string>)[`--shadow-${token}`]
  if (!definition) throw new Error(`No --shadow-${token} in the v0.23.1 fixture`)
  const probe = document.createElement('div')
  probe.style.boxShadow = definition
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).boxShadow
  probe.remove()
  return computed
}
