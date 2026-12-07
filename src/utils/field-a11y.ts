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

import type { AriaAttributes, MouseEvent } from 'react'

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

/**
 * Click handler for the decorative box (`Checkbox`) or circle (`Radio`) drawn
 * right after its sr-only input. The box is a `<label>` with no text, and it
 * is deliberately not a `<label for>`: axe's `label-title-only` reads only the
 * first `<label for>` of an input, so an empty one in front of the text label
 * makes an input with an error description look unnamed. An `aria-labelledby`
 * on the input would hide that label from axe, but it also overrides every
 * other label (a `FormLabel`, a consumer's `<label htmlFor>`) and changes the
 * accessible name. This does what a label click does instead: focus the input
 * and click it. A disabled input ignores both.
 */
export function activatePreviousInput(event: MouseEvent<HTMLLabelElement>) {
  const input = event.currentTarget.previousElementSibling
  if (input instanceof HTMLInputElement) {
    input.focus()
    input.click()
  }
}
