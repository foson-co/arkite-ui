import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { currentMarkerBottom, currentMarkerBottomOverBorder } from '../../utils/current-marker'
import { focusGroup, focusRing, focusRingInGroupTight } from '../../utils/focus'

// True inside an active NavbarItem. An active NavbarLink in there leaves the
// "you are here" bar to the item, so the pair shows one bar, not two.
const NavbarItemActiveContext = createContext(false)

// True inside a bordered Navbar. The "you are here" bar sits on the Navbar's
// bottom edge: NavbarContent and the items in it stretch to the Navbar's
// content box, whose bottom is the top of the 1px `border-b`, so the bar is
// moved down 1px to cover that border instead of resting on it.
const NavbarBorderedContext = createContext(false)

/** The bar class for an active item, given whether the Navbar is bordered. */
const useCurrentMarker = () =>
  useContext(NavbarBorderedContext) ? currentMarkerBottomOverBorder : currentMarkerBottom

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  /** Sticky navbar */
  sticky?: boolean
  /** Bordered navbar */
  bordered?: boolean
  /** Navbar height */
  height?: string
}

/** Top navigation bar with optional sticky positioning and bottom border. */
export const Navbar = forwardRef<HTMLElement, NavbarProps>(
  (
    { className, sticky = false, bordered = true, height = '64px', style, children, ...props },
    ref
  ) => (
    <header
      ref={ref}
      className={cn(
        'bg-background flex items-center px-4',
        sticky && 'sticky top-0 z-40',
        bordered && 'border-b',
        className
      )}
      style={{ height, ...style }}
      {...props}
    >
      <NavbarBorderedContext.Provider value={bordered}>{children}</NavbarBorderedContext.Provider>
    </header>
  )
)

Navbar.displayName = 'Navbar'

// Navbar Brand
export interface NavbarBrandProps extends HTMLAttributes<HTMLDivElement> {
  /** Logo element */
  logo?: ReactNode
  /** Brand name */
  name?: ReactNode
  /** Link href */
  href?: string
  /** Custom link renderer for framework integration (React Router, Next.js). Only used when `href` is set; defaults to a native `<a>`. */
  renderLink?: (props: {
    href: string
    children: ReactNode
    className?: string
    active?: boolean
  }) => ReactNode
}

/** Brand section of the navbar displaying a logo and/or name. */
export const NavbarBrand = forwardRef<HTMLDivElement, NavbarBrandProps>(
  ({ className, logo, name, href, renderLink, children, ...props }, ref) => {
    const content = (
      <>
        {logo && <span className="shrink-0">{logo}</span>}
        {name && <span className="font-bold">{name}</span>}
        {children}
      </>
    )

    if (href) {
      return (
        <div ref={ref} className={cn('flex items-center gap-2', className)} {...props}>
          {renderLink ? (
            renderLink({
              href,
              children: content,
              className: cn('flex items-center gap-2 hover:opacity-80', focusRing),
            })
          ) : (
            <a href={href} className={cn('flex items-center gap-2 hover:opacity-80', focusRing)}>
              {content}
            </a>
          )}
        </div>
      )
    }

    return (
      <div ref={ref} className={cn('flex items-center gap-2', className)} {...props}>
        {content}
      </div>
    )
  }
)

NavbarBrand.displayName = 'NavbarBrand'

// Navbar Content
export interface NavbarContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Content alignment */
  align?: 'left' | 'center' | 'right'
}

/**
 * Flexible content area within the navbar with configurable alignment. It
 * fills the navbar's height, so the bar under an active item lands on the
 * navbar's bottom edge; its children stay vertically centered.
 */
export const NavbarContent = forwardRef<HTMLDivElement, NavbarContentProps>(
  ({ className, align = 'left', ...props }, ref) => {
    const alignStyles = {
      left: 'justify-start',
      center: 'justify-center',
      right: 'justify-end ml-auto',
    }

    return (
      <div
        ref={ref}
        className={cn('flex items-center gap-4 self-stretch', alignStyles[align], className)}
        {...props}
      />
    )
  }
)

NavbarContent.displayName = 'NavbarContent'

// Navbar Item
export interface NavbarItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Active state */
  active?: boolean
}

/** Individual item wrapper within the navbar. Fills the height of a NavbarContent. */
export const NavbarItem = forwardRef<HTMLDivElement, NavbarItemProps>(
  ({ className, active, children, ...props }, ref) => {
    const currentMarker = useCurrentMarker()
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center self-stretch',
          active && 'text-primary',
          active && currentMarker,
          className
        )}
        {...props}
      >
        <NavbarItemActiveContext.Provider value={active === true}>
          {children}
        </NavbarItemActiveContext.Provider>
      </div>
    )
  }
)

NavbarItem.displayName = 'NavbarItem'

// Navbar Link
export interface NavbarLinkProps extends HTMLAttributes<HTMLAnchorElement> {
  /** Link href */
  href?: string
  /** Active state */
  active?: boolean
  /** Custom link renderer for framework integration (React Router, Next.js). Only used when `href` is set; defaults to a native `<a>` (ref and extra DOM props are not forwarded to a custom link). */
  renderLink?: (props: {
    href: string
    children: ReactNode
    className?: string
    active?: boolean
  }) => ReactNode
}

/**
 * Styled anchor link for use within the navbar. Inside a NavbarContent it
 * fills the navbar's height (the whole height is clickable), text centered.
 *
 * The link is a flex container, so its content is wrapped in one `<span>`: the
 * children stay in ordinary inline layout there (the space between an icon and
 * its label is kept), and the keyboard focus frame is drawn around that span —
 * a frame on the full-height link would reach past the top of the viewport.
 * The span is padded so the frame clears the text by a few pixels.
 */
export const NavbarLink = forwardRef<HTMLAnchorElement, NavbarLinkProps>(
  ({ className, href, active, renderLink, children, ...props }, ref) => {
    const markedByItem = useContext(NavbarItemActiveContext)
    const currentMarker = useCurrentMarker()
    const linkClassName = cn(
      'inline-flex items-center self-stretch text-sm font-medium transition-colors hover:text-foreground',
      // The frame is drawn by the span inside (see above), so the link's own
      // one, the browser default, is removed.
      'focus-visible:outline-none',
      focusGroup,
      active ? 'text-foreground' : 'text-muted-foreground',
      active && !markedByItem && currentMarker,
      className
    )

    // The frame sits on the span's edge, so the span is padded to keep it off
    // the glyphs; the matching negative margin keeps the link's width and the
    // text where they were.
    const content = (
      <span className={cn('-mx-1 -my-0.5 px-1 py-0.5', focusRingInGroupTight)}>{children}</span>
    )

    if (renderLink && href != null) {
      return <>{renderLink({ href, children: content, className: linkClassName, active })}</>
    }

    return (
      // `aria-current` is set before `{...props}`, so a consumer's own value wins.
      <a
        ref={ref}
        href={href}
        className={linkClassName}
        aria-current={active ? 'page' : undefined}
        {...props}
      >
        {content}
      </a>
    )
  }
)

NavbarLink.displayName = 'NavbarLink'

// Navbar Divider
export type NavbarDividerProps = HTMLAttributes<HTMLDivElement>

/** Vertical divider line between navbar items. */
export const NavbarDivider = forwardRef<HTMLDivElement, NavbarDividerProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('bg-border h-6 w-px', className)} {...props} />
  )
)

NavbarDivider.displayName = 'NavbarDivider'

// Navbar Spacer
export type NavbarSpacerProps = HTMLAttributes<HTMLDivElement>

/** Flexible spacer that pushes adjacent navbar items apart. */
export const NavbarSpacer = forwardRef<HTMLDivElement, NavbarSpacerProps>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('flex-1', className)} {...props} />
)

NavbarSpacer.displayName = 'NavbarSpacer'
