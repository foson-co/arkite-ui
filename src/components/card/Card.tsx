import {
  createContext,
  forwardRef,
  useContext,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { cn } from '../../utils/cn'
import { warnUsage } from '../../utils/deprecate'
import { focusRing, focusRingCardLink } from '../../utils/focus'
import { INTERACTIVE_SELECTOR, isInteractiveTarget } from '../../utils/interactive-target'
import { renderItemAction } from '../../utils/item-action'

// Replaced statically by bundlers; declared here since the lib tsconfig has no node types.
declare const process: { env: { NODE_ENV?: string } }

export type CardDensity = 'default' | 'compact'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Card padding */
  padding?: 'none' | 'sm' | 'md' | 'lg'
  /**
   * Card shadow. Defaults to `'none'`: a card is separated from the page by
   * its border, and shadows are kept for surfaces that float above it
   * (popovers, menus, dialogs). Pass `'sm'` to get the previous default back.
   */
  shadow?: 'none' | 'sm' | 'md' | 'lg'
  /** Hover effect */
  hoverable?: boolean
  /** Card border */
  bordered?: boolean
  /**
   * @deprecated No longer read — `onClick` alone now grants button semantics.
   *
   * Until v0.23 the condition was `interactive && onClick != null`, so a card
   * given only `onClick` fired on click yet had no `role`, no `tabIndex`, and
   * no keyboard activation: reachable with a mouse, unreachable with a
   * keyboard (WCAG 2.1.1). A fleet scan found 11 such sites, and the prop's
   * own documentation described the broken combination as the supported one.
   * Rather than keep a footgun that the docs actively recommended, the
   * keyboard path now follows `onClick`.
   *
   * Passing it is harmless and changes nothing. It is kept so existing call
   * sites keep compiling and will be removed in the next major.
   */
  interactive?: boolean
  /** Content density — `compact` tightens header/content/footer padding and typography for dashboard widgets. Inherited by CardHeader/CardContent/CardFooter. */
  density?: CardDensity
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Header title */
  title?: ReactNode
  /** Header description */
  description?: ReactNode
  /** Header action (button, etc.) */
  action?: ReactNode
  /** Right-aligned row of actions (e.g. multiple icon buttons) */
  actions?: ReactNode
  /** Density override — defaults to the parent Card's `density` */
  density?: CardDensity
  /**
   * Heading level of the `title` element (visual style is unchanged).
   * Defaults to 3; set to match the document outline — e.g. `2` when the
   * card sits directly under a PageHeader's `h1`.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Density override — defaults to the parent Card's `density` */
  density?: CardDensity
}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Density override — defaults to the parent Card's `density` */
  density?: CardDensity
}

export interface CardLinkProps {
  /** Destination. With `renderLink`, passed to it; otherwise rendered as `<a href>`. */
  href?: string
  /** Without `href`: rendered as a `type="button"` button. With `href` and no `renderLink`: also called on the `<a>`. */
  onClick?: () => void
  /**
   * The library's Navigation convention (`Breadcrumb`, `Steps`, `Timeline`):
   * called with `{ href, children, className }` (no `active`). Must apply
   * `className` — it carries `arkite-card-link`, the class the Card finds its
   * primary action by. A link without it still works on its own, but the
   * Card no longer forwards clicks to it or draws its focus frame.
   */
  renderLink?: (props: {
    href: string
    children: ReactNode
    className?: string
    active?: boolean
  }) => ReactNode
  className?: string
  children: ReactNode
}

const CardDensityContext = createContext<CardDensity>('default')

/**
 * The class `CardLink` puts on its element. Public contract: a Card finds its
 * primary action by it (`renderLink` must pass `className` through), and its
 * pointer cursor, hover lift and focus frame are keyed to it with `:has()`.
 */
const CARD_LINK_CLASS = 'arkite-card-link'

/**
 * Click handler of a Card without `onClick`: a plain click on a part of the
 * card that is not interactive is passed on to its `CardLink` (the first one
 * in DOM order). Not a plain click — another button, a modifier key, text
 * being selected — and the Card does nothing: opening the link in a new tab
 * is done on the link itself, where the browser handles it natively. A click
 * on the link itself, on another control, or from a portal is left alone.
 */
function proxyToCardLink(e: MouseEvent<HTMLDivElement>) {
  if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  const link = e.currentTarget.querySelector<HTMLElement>(`.${CARD_LINK_CLASS}`)
  if (
    !link ||
    isInteractiveTarget(e.target, e.currentTarget) ||
    window.getSelection()?.toString()
  ) {
    return
  }
  link.click()
}

/**
 * Lets descendants know they are inside a Card's surface. `DataTable` uses it
 * to warn about double-border nesting — reading React context rather than
 * inspecting parent DOM nodes, which would be slower and wrong under portals.
 */
export const CardSurfaceContext = createContext(false)

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

const shadowStyles = {
  none: '',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
}

/**
 * Styled container surface with configurable padding, shadow, and hover effects.
 *
 * A card that does something when clicked — pick one:
 *
 * - **`CardLink`** — the card navigates, or it holds controls of its own (an
 *   action button, a deep link). Put a `CardLink` around the title text: it
 *   is the card's one real link or button, a click anywhere else on the card
 *   that is not on another control is passed on to it, and Cmd/Ctrl-click,
 *   middle-click and "Open in new tab" work on it as on any link.
 * - **`onClick`** — the whole card is one action and holds no controls: it
 *   becomes a `role="button"` with Enter/Space. Buttons or links inside such
 *   a card are nested interactive content (WCAG 4.1.2), so a dev warning
 *   points to `CardLink` when the first click finds one. With `onClick`,
 *   a `CardLink` inside is not forwarded to.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      padding = 'none',
      shadow = 'none',
      hoverable = false,
      bordered = true,
      // 仍要解構，否則會落進 ...props 被灑到 <div> 上（React 會對未知的
      // interactive="false" 屬性告警）。`_` 前綴標明刻意不使用。
      interactive: _interactive,
      density = 'default',
      children,
      onClick,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const isInteractive = onClick != null
    return (
      <CardDensityContext.Provider value={density}>
        <CardSurfaceContext.Provider value={true}>
          {/* role / tabIndex / Enter-Space 三者是跟著 isInteractive 一起上的，
              而 isInteractive 現在就是「有沒有 onClick」。規則看不出這個連動
              ——它只看到 onClick 掛在 div 上，看不到同一個條件也決定了 role
              與鍵盤處理。 */}
          {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
          <div
            ref={ref}
            role={isInteractive ? 'button' : undefined}
            tabIndex={isInteractive ? 0 : undefined}
            onClick={
              onClick
                ? (e) => {
                    if (
                      process.env.NODE_ENV !== 'production' &&
                      e.currentTarget.querySelector(INTERACTIVE_SELECTOR)
                    ) {
                      warnUsage(
                        'Card',
                        'nested-interactive',
                        '`onClick` makes the card a button, and it contains buttons or links of its own — nested interactive content that screen readers cannot reach (WCAG 4.1.2). Remove `onClick` and wrap the title in `CardLink` instead: the card then forwards clicks to it, and the other controls stay separate.'
                      )
                    }
                    // A click meant for a button or link inside the card, or
                    // one bubbling in through a portal opened from it (a
                    // ConfirmDialog's confirm button), is not a card click.
                    if (isInteractiveTarget(e.target, e.currentTarget)) return
                    onClick(e)
                  }
                : proxyToCardLink
            }
            onKeyDown={
              isInteractive
                ? (e) => {
                    onKeyDown?.(e)
                    // Only when the card itself is focused — Enter/Space on
                    // inner interactive children must not double-activate.
                    if (e.target !== e.currentTarget || e.defaultPrevented) return
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onClick?.(e as unknown as MouseEvent<HTMLDivElement>)
                    }
                  }
                : onKeyDown
            }
            className={cn(
              'bg-card text-card-foreground rounded-lg',
              bordered && 'border',
              paddingStyles[padding],
              shadowStyles[shadow],
              hoverable && 'cursor-pointer transition-shadow hover:shadow-md',
              isInteractive && 'cursor-pointer transition-shadow hover:shadow-md',
              isInteractive && focusRing,
              // A CardLink inside: pointer, lift and focus frame as for
              // `onClick`, decided by CSS so the first server render has them.
              'has-[.arkite-card-link]:cursor-pointer has-[.arkite-card-link]:transition-shadow has-[.arkite-card-link]:hover:shadow-md',
              focusRingCardLink,
              className
            )}
            {...props}
          >
            {children}
          </div>
        </CardSurfaceContext.Provider>
      </CardDensityContext.Provider>
    )
  }
)

Card.displayName = 'Card'

/**
 * A Card's primary action: a real link (`href`, or `renderLink` for a router
 * link) or button (`onClick` alone), usually wrapped around the title text so
 * the title is its name — `<CardHeader title={<CardLink href="/x">Name</CardLink>} />`,
 * or inside a heading of your own.
 *
 * The Card has no role and is not a tab stop. A plain click — primary button,
 * no modifier key, no text selected — on a part of the card that is not
 * another control is passed on to this element; other buttons and links in
 * the card keep their own clicks. Cmd/Ctrl-click, middle-click and the
 * context menu work on the link itself. The Card draws the focus frame and
 * the pointer cursor while it holds one.
 *
 * One per card; with more, the first in DOM order receives the card's
 * clicks. A Card nested inside another Card's surface is not supported. On a
 * Card with `onClick`, clicks are not forwarded (the `onClick` card stays a
 * button).
 */
export function CardLink({ href, onClick, renderLink, className, children }: CardLinkProps) {
  const inCard = useContext(CardSurfaceContext)
  if (!inCard) {
    warnUsage(
      'CardLink',
      'outside-card',
      'rendered outside a Card. It still works as a link or button, but nothing forwards clicks to it — use it inside a Card, or use a plain link.'
    )
  }
  const action = renderItemAction({
    href,
    onClick,
    renderLink,
    // Inside a Card, the Card draws the frame around the whole surface a
    // pointer can click (focusRingCardLink); outside one, the link draws its own.
    className: cn(CARD_LINK_CLASS, inCard ? 'outline-none' : focusRing, 'rounded-sm', className),
    children,
  })
  if (action == null) {
    warnUsage(
      'CardLink',
      'no-action',
      'has neither `href` nor `onClick`, so it renders its children as plain content and the Card has no primary action.'
    )
  }
  // A Fragment keeps the return type a JSX element for every supported
  // `@types/react`, whatever `renderLink` returns.
  return <>{action ?? children}</>
}

/** Card header section with title, description, and optional action slots. */
export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  (
    {
      className,
      title,
      description,
      action,
      actions,
      density,
      headingLevel = 3,
      children,
      ...props
    },
    ref
  ) => {
    const contextDensity = useContext(CardDensityContext)
    const compact = (density ?? contextDensity) === 'compact'
    const Heading = `h${headingLevel}` as const
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-start justify-between gap-4',
          compact ? 'px-4 py-3' : 'p-4',
          className
        )}
        {...props}
      >
        <div className={compact ? 'min-w-0 space-y-1' : 'space-y-1.5'}>
          {title && (
            <Heading
              className={cn(
                'leading-none font-semibold tracking-tight',
                compact ? 'text-sm' : 'text-lg'
              )}
            >
              {title}
            </Heading>
          )}
          {description && (
            <p className={cn('text-muted-foreground', compact ? 'text-xs' : 'text-sm')}>
              {description}
            </p>
          )}
          {children}
        </div>
        {action && <div className="shrink-0">{action}</div>}
        {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      </div>
    )
  }
)

CardHeader.displayName = 'CardHeader'

/** Main body section of a Card. */
export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, density, ...props }, ref) => {
    const contextDensity = useContext(CardDensityContext)
    const compact = (density ?? contextDensity) === 'compact'
    return (
      <div
        ref={ref}
        className={cn(
          // `pt-0` only when something sits above (CardHeader, another section):
          // as the Card's first child it must keep its own top padding, or the
          // content sits flush against the top border while the other three
          // sides stay inset — asymmetric and immediately visible.
          compact ? 'px-4 py-3' : 'p-4',
          '[&:not(:first-child)]:pt-0',
          className
        )}
        {...props}
      />
    )
  }
)

CardContent.displayName = 'CardContent'

/** Bottom section of a Card, typically used for actions or metadata. */
export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, density, ...props }, ref) => {
    const contextDensity = useContext(CardDensityContext)
    const compact = (density ?? contextDensity) === 'compact'
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center',
          // Same first-child rule as CardContent — a footer-only Card keeps its
          // top padding instead of collapsing onto the border.
          compact ? 'px-4 py-3' : 'p-4',
          '[&:not(:first-child)]:pt-0',
          className
        )}
        {...props}
      />
    )
  }
)

CardFooter.displayName = 'CardFooter'
