// Error semantics for form controls (a11y-semantics Design 3.2). Internal:
// not exported from `src/index.ts`.
//
// A control in its error state says so to assistive technology, not only in
// red: `aria-invalid` on the element that holds the value, and the error
// message joined to the control's accessible description through
// `aria-describedby`.
//
//   aria-invalid      `true` while `error` is truthy, otherwise absent (never
//                     `"false"`). A value the consumer passes wins.
//   aria-describedby  merged, never replaced: the consumer's tokens first, in
//                     their order, then the ids the component adds. Each
//                     token once; no attribute when nothing is left.
//
// The component computes both and writes them after its `{...props}` spread,
// so the spread cannot overwrite the merged value.

import type { AriaAttributes } from 'react'

/**
 * Joins `aria-describedby` sources into one token list: split on whitespace,
 * order kept, duplicates and empty parts dropped. `undefined` when empty, so
 * React leaves the attribute out.
 */
export function mergeDescribedBy(...parts: (string | undefined | false | null)[]) {
  const tokens: string[] = []
  for (const part of parts) {
    if (!part) continue
    for (const token of part.split(/\s+/)) {
      if (token && !tokens.includes(token)) tokens.push(token)
    }
  }
  return tokens.length > 0 ? tokens.join(' ') : undefined
}

/**
 * The `aria-invalid` value for a control: the consumer's value when they gave
 * one (including `false`), else `true` while `error` is truthy, else nothing.
 */
export function invalidAttr(
  error: unknown,
  consumer?: AriaAttributes['aria-invalid']
): AriaAttributes['aria-invalid'] {
  if (consumer !== undefined) return consumer
  return error ? true : undefined
}
