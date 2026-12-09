// Naming of a popup trigger that shows its current value (api-extensions
// Design 3.6). Internal: not exported from `src/index.ts` or any component
// `index.ts`. Used by `Combobox`, `DateRangePicker` (calendar variant) and
// `TenantSwitcher`.
//
// The trigger's name is "<field label> <current value>": the value lives in a
// span inside the trigger (`valueId`), the label comes from the consumer.
//
//   aria-labelledby given  → "<consumer ids> <valueId>"
//   aria-label given, or id → "<triggerId> <valueId>": a self reference. While
//   with a <label> (hasLabel)  following its own id, accname skips
//                              aria-labelledby and takes aria-label, else the
//                              `<label for>` text (checked in Chromium over CDP).
//   none (an id alone, with  → "<valueId>" (the name before this change). A
//   no <label>, included)      self reference with nothing else to name the
//                              trigger makes Chromium fall back to its content
//                              and read the value twice (round-01 F1).
//
// `hasLabel` is only known once the trigger is in the document
// (`useHasLabel`); it is `false` on the server and the first client render,
// so both write the value-only form and hydration matches.
//
// The popup is named after the field only, never the value. It must not point
// at the trigger: Chromium names an element labelled by a combobox after the
// combobox's value (accname 2E), so it points at the consumer's own label ids,
// or at a hidden `<span title>` the component renders (see `PopupNaming`).

import type { AriaAttributes } from 'react'
import { invalidAttr, mergeDescribedBy } from './field-a11y'

export interface TriggerNamingInput {
  /** Consumer `id`; becomes the trigger's id. */
  id?: string
  /** Consumer `aria-label`. */
  ariaLabel?: string
  /** Consumer `aria-labelledby`; wins over `aria-label`. */
  ariaLabelledBy?: string
  /**
   * Whether the trigger has an associated `<label>` (`trigger.labels`), from
   * `useHasLabel`. With an `id` alone the trigger references itself only when
   * this is `true`.
   */
  hasLabel?: boolean
  /** Consumer `aria-describedby`; its tokens come before `errorId`. */
  ariaDescribedBy?: string
  /** Consumer `aria-invalid`; wins over `error`, `false` included. */
  ariaInvalid?: AriaAttributes['aria-invalid']
  /** The component's `useId()`; the trigger id and name span id derive from it. */
  baseId: string
  /** Id of the span inside the trigger that shows the current value. */
  valueId: string
  /** Id of the rendered error message, only while one is rendered. */
  errorId?: string | false
  /** Error state of the control. */
  error?: unknown
  /**
   * Text of the trigger's `<label>`s (`labelText(trigger)`), read once the
   * trigger is in the document. Only consulted for the popup name.
   */
  labelText?: string
  /** Popup name when there is no label at all (e.g. the placeholder). */
  fallbackName?: string
}

export interface TriggerAttributes {
  id: string
  'aria-label'?: string
  'aria-labelledby': string
  'aria-describedby'?: string
  'aria-invalid'?: AriaAttributes['aria-invalid']
}

export interface PopupNaming {
  /** Spread on the popup element. */
  popup: { 'aria-labelledby': string }
  /**
   * Render as `<span id={id} hidden title={title} />` inside the popup, or
   * `null` when the popup reuses the consumer's `aria-labelledby`. `title`,
   * not text: text would make `getByText`/`getByLabelText` on the field's
   * label match a second element while the popup is open.
   */
  nameSpan: { id: string; title: string } | null
}

export interface TriggerNaming extends PopupNaming {
  triggerId: string
  trigger: TriggerAttributes
}

// Same token rules as aria-describedby: split, keep order, drop duplicates.
const joinIdRefs = mergeDescribedBy

const present = (value: string | undefined): value is string => !!value && value.trim() !== ''

/** Trigger attributes and popup name for a value-showing popup trigger. */
export function resolveTriggerNaming(input: TriggerNamingInput): TriggerNaming {
  const { id, ariaLabel, ariaLabelledBy, baseId, valueId } = input
  const triggerId = present(id) ? id : `${baseId}-trigger`
  const labelledBy = present(ariaLabelledBy)
    ? joinIdRefs(ariaLabelledBy, valueId)!
    : present(ariaLabel) || (present(id) && input.hasLabel)
      ? `${triggerId} ${valueId}`
      : valueId

  const trigger: TriggerAttributes = {
    id: triggerId,
    'aria-labelledby': labelledBy,
  }
  if (present(ariaLabel)) trigger['aria-label'] = ariaLabel
  const describedBy = mergeDescribedBy(input.ariaDescribedBy, input.errorId)
  if (describedBy) trigger['aria-describedby'] = describedBy
  const invalid = invalidAttr(input.error, input.ariaInvalid)
  if (invalid !== undefined) trigger['aria-invalid'] = invalid

  if (present(ariaLabelledBy)) {
    return {
      triggerId,
      trigger,
      popup: { 'aria-labelledby': joinIdRefs(ariaLabelledBy)! },
      nameSpan: null,
    }
  }
  const nameSpanId = `${baseId}-name`
  const fieldName = present(ariaLabel)
    ? ariaLabel
    : present(input.labelText)
      ? input.labelText
      : (input.fallbackName ?? '')
  return {
    triggerId,
    trigger,
    popup: { 'aria-labelledby': nameSpanId },
    nameSpan: { id: nameSpanId, title: fieldName },
  }
}
