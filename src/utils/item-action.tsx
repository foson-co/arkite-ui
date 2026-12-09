// The interactive part of a list item that may be a link or a button — a
// `Steps` step, a `Timeline` item (api-extensions Design 3.3).
// Internal: not exported from `src/index.ts`.
//
// Only the item's label becomes the link or button; the text around it
// (description, hint, date) stays outside and is tied to it with
// `aria-describedby`, so the accessible name is the label alone and the item
// has exactly one interactive element.
//
// A consumer's `renderLink` follows the library's Navigation convention
// (`{ href, children, className, active }`, as in `Breadcrumb`). What it
// returns gets `aria-current` and `aria-describedby` cloned on when it is one
// element — the same rule as `AdminLayout`'s `withAriaCurrent`: an attribute
// the consumer already set is left alone (`aria-describedby` is merged), and a
// Fragment, string, array or null is rendered as is.

import { cloneElement, Fragment, isValidElement, type AriaAttributes, type ReactNode } from 'react'
import { mergeDescribedBy } from './field-a11y'

/** The `renderLink` signature of the Navigation components (`Breadcrumb`, `Steps`, `Timeline`). */
export type ItemRenderLink = (props: {
  href: string
  children: ReactNode
  className?: string
  active?: boolean
}) => ReactNode

export interface ItemActionOptions {
  href?: string
  onClick?: () => void
  renderLink?: ItemRenderLink
  className?: string
  children: ReactNode
  /**
   * Passed to `renderLink` as `active`, and whether `current` is set as
   * `aria-current`. Leave undefined where the item has no "current" notion
   * (`Timeline`): `renderLink` is then called without an `active` key.
   */
  active?: boolean
  /** The `aria-current` value used while `active` (`'step'` for `Steps`). */
  current?: AriaAttributes['aria-current']
  /** Ids of the item's description elements, in reading order. */
  describedBy?: (string | undefined)[]
}

/**
 * The item's link or button, or `null` when the item has neither `href` nor
 * `onClick` (the caller renders its static content then).
 *
 * `href` with `renderLink`: whatever `renderLink` returns, with the item's
 * attributes cloned on (see `withItemAttrs`); `onClick` is not passed —
 * `renderLink` has no slot for it. `href` alone: an `<a>`, calling `onClick`
 * too when given. `onClick` alone: a `<button type="button">`.
 */
export function renderItemAction({
  href,
  onClick,
  renderLink,
  className,
  children,
  active,
  current,
  describedBy,
}: ItemActionOptions): ReactNode | null {
  if (!href && !onClick) return null

  const ariaCurrent = active && current ? current : undefined
  const ariaDescribedBy = mergeDescribedBy(...(describedBy ?? []))

  if (href && renderLink) {
    const element = renderLink(
      active === undefined ? { href, children, className } : { href, children, className, active }
    )
    return withItemAttrs(element, {
      'aria-current': ariaCurrent,
      'aria-describedby': ariaDescribedBy,
    })
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={className}
        aria-current={ariaCurrent}
        aria-describedby={ariaDescribedBy}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={className}
      aria-current={ariaCurrent}
      aria-describedby={ariaDescribedBy}
    >
      {children}
    </button>
  )
}

interface ItemAttrs {
  'aria-current'?: AriaAttributes['aria-current']
  'aria-describedby'?: string
}

/**
 * Clones `attrs` onto `element` when it is a single, non-Fragment element.
 * A key the element already has (not `undefined`) is kept as the consumer set
 * it, except `aria-describedby`, which is merged (consumer's ids first).
 * Anything else — a Fragment, string, number, array, null — is returned as is.
 */
export function withItemAttrs(element: ReactNode, attrs: ItemAttrs): ReactNode {
  if (!isValidElement<ItemAttrs>(element) || element.type === Fragment) return element

  const next: ItemAttrs = {}
  if (attrs['aria-current'] !== undefined && element.props['aria-current'] === undefined) {
    next['aria-current'] = attrs['aria-current']
  }
  if (attrs['aria-describedby'] !== undefined) {
    next['aria-describedby'] = mergeDescribedBy(
      element.props['aria-describedby'],
      attrs['aria-describedby']
    )
  }
  if (Object.keys(next).length === 0) return element
  return cloneElement(element, next)
}
