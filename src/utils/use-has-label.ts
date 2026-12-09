import { useState, type RefObject } from 'react'
import type { LabelableElement } from './label-text'
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect'

/**
 * Whether `ref`'s element has an associated `<label>` (`element.labels`),
 * checked after every commit (api-extensions round-01 F1). Internal — not
 * exported from the package entrypoint.
 *
 * `false` on the server and on the first client render, so hydration sees the
 * same attributes the server wrote; the layout effect then upgrades the value
 * before paint. Checking after every commit (setState bails out when nothing
 * changed) picks up a label that appears or goes away with a re-render.
 */
export function useHasLabel(ref: RefObject<LabelableElement | null>): boolean {
  const [hasLabel, setHasLabel] = useState(false)
  useIsomorphicLayoutEffect(() => {
    setHasLabel(!!ref.current?.labels?.length)
  })
  return hasLabel
}
