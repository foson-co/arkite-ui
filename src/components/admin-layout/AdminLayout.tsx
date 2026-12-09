import {
  Fragment,
  cloneElement,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarItem,
  SidebarToggle,
  useSidebar,
} from '../sidebar/Sidebar'
import { SidebarItemContent, sidebarItemClassName } from '../sidebar/sidebar-item-parts'
import { SidebarIdContext } from '../sidebar/sidebar-id-context'
import { Navbar, NavbarContent, NavbarSpacer } from '../navbar/Navbar'
import { Avatar } from '../avatar/Avatar'
import { Badge, type BadgeVariant } from '../badge/Badge'
import { ToastContainer } from '../toast/Toast'
import { cn } from '../../utils/cn'
import { currentMarkerStart } from '../../utils/current-marker'
import { focusRing, focusRingTight } from '../../utils/focus'
import { mergeDescribedBy } from '../../utils/field-a11y'
import { useLocale } from '../../locale'
import { warnUsage } from '../../utils/deprecate'
import {
  AdminLayoutStateContext,
  type AdminLayoutContextValue,
  type StickyHeaderRegistration,
} from './admin-layout-context'
import { useLayoutMetrics, writeLayoutVariable } from './use-layout-metrics'
import {
  NavHintPopup,
  useNavHintController,
  type NavHintController,
  type NavHintTriggerProps,
} from './nav-hint'

// --- Types ---

export interface AdminNavItem {
  /** Route path */
  path: string
  /** Display label */
  label: string
  /** Icon element */
  icon?: ReactNode
  /** Badge content (e.g., notification count) */
  badge?: ReactNode
  /** Required permissions (any match grants access) */
  permissions?: string[]
  /** External link (opens new tab) */
  external?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Additional path patterns that should highlight this item (supports /stores/:id/appointments style) */
  activeMatch?: string[]
  /**
   * One-line explanation of the item. Becomes the item's accessible
   * description (`aria-describedby`, also on a `renderLink` element) and shows
   * in a hint on hover and keyboard focus. Plain text: the hint holds no
   * interactive content. Do not also wrap the item in `SimpleTooltip`.
   */
  description?: string
}

export interface AdminNavGroup {
  /** Group heading label */
  label: string
  /** Navigation items in this group */
  items: AdminNavItem[]
  /** Only visible when `visibleWhen` returns true */
  visibleWhen?: (context: AdminNavVisibilityContext) => boolean
  /** Group icon (used by `sidebarVariant="rail"`; ignored in classic) */
  icon?: ReactNode
  /** Optional group-level route (used by `sidebarVariant="rail"` when the rail item is clicked; falls back to the first visible item's path) */
  path?: string
  /** One-line explanation of the group's rail item: its accessible description and the second line of its hint (used by `sidebarVariant="rail"`; ignored in classic). */
  description?: string
}

export interface AdminBrandConfig {
  /** Brand name */
  name: string
  /** Short name or letter for collapsed state */
  shortName?: string
  /** Logo element (replaces default letter icon) */
  logo?: ReactNode
  /** Collapsed logo element */
  collapsedLogo?: ReactNode
}

export interface AdminUserConfig {
  /** User display name */
  name?: string
  /** User email */
  email?: string
  /** Avatar fallback (initials) */
  avatarFallback?: string
  /** Avatar image URL */
  avatarSrc?: string
  /** Role display name */
  roleLabel?: string
  /** Role badge variant */
  roleBadgeVariant?: BadgeVariant
}

/** What `AdminNavGroup.visibleWhen` is called with. */
export interface AdminNavVisibilityContext {
  /** Current path */
  currentPath: string
  /** Check if user has any of the given permissions */
  hasPermission?: (permissions: string[]) => boolean
}

/** @deprecated Renamed to `AdminNavVisibilityContext`; removed in v1.0. */
export type AdminLayoutContext = AdminNavVisibilityContext

/** What `useAdminLayout()` returns inside an `AdminLayout`. */
export interface AdminLayoutState {
  /** The `<main>` element — the layout's only scroll container. */
  mainRef: RefObject<HTMLElement | null>
  /** Whether the sidebar is collapsed (for `sidebarVariant="rail"`, the stored value; the rail itself does not change). */
  sidebarCollapsed: boolean
  /** Requests a collapsed state — the same path as the sidebar's own buttons: uncontrolled, it updates the state and calls `onSidebarCollapsedChange`; controlled, it only calls `onSidebarCollapsedChange`. */
  setSidebarCollapsed: (collapsed: boolean) => void
}

/** What a `sidebarHeader` render function is called with. */
export interface AdminLayoutSidebarHeaderState {
  /** Whether the classic sidebar is collapsed. Always `false` for the rail. */
  collapsed: boolean
  variant: 'classic' | 'rail'
}

export interface AdminLayoutProps {
  /** Current pathname for active state */
  currentPath: string
  /** Navigation groups */
  navigation: AdminNavGroup[]
  /** Brand configuration */
  brand: AdminBrandConfig
  /** User info for navbar display */
  user?: AdminUserConfig
  /** Base path prefix for all routes */
  basePath?: string
  /** Navigate callback */
  onNavigate: (path: string) => void
  /** Custom link renderer for framework integration (React Router, Next.js) */
  renderLink?: (props: {
    href: string
    children: ReactNode
    className?: string
    active?: boolean
  }) => ReactNode
  /** Permission check function */
  hasPermission?: (permissions: string[]) => boolean
  /** Logout handler */
  onLogout?: () => void
  /** Extra content in the navbar (left side, after brand area) */
  navbarLeft?: ReactNode
  /** Extra content in the navbar (right side, before user info) */
  navbarRight?: ReactNode
  /** Sidebar footer content (replaces default logout button) */
  sidebarFooter?: ReactNode
  /**
   * Controlled collapsed state of the classic sidebar. Pair with
   * `onSidebarCollapsedChange`; the sidebar's buttons and
   * `useAdminLayout().setSidebarCollapsed` only request a change. Ignored by
   * `sidebarVariant="rail"`, which keeps its width.
   */
  sidebarCollapsed?: boolean
  /** Initial collapsed state when uncontrolled (default `false`). */
  defaultSidebarCollapsed?: boolean
  /** Called with the requested state, only when it differs from the current one. */
  onSidebarCollapsedChange?: (collapsed: boolean) => void
  /**
   * Slot between the sidebar's brand and its navigation, outside the
   * navigation's scroll area (a menu filter, a `TenantSwitcher`). Classic and
   * rail. Pass a function to swap the content by state: the collapsed classic
   * sidebar is 64px wide and the rail 72px. Nothing renders, container
   * included, when it is or returns `null`, `undefined` or `false`.
   */
  sidebarHeader?: ReactNode | ((state: AdminLayoutSidebarHeaderState) => ReactNode)
  /** Sidebar visual variant: `"classic"` (default, 240/64px collapsible with labels) or `"rail"` (72px fixed icon rail where each nav group becomes one item). */
  sidebarVariant?: 'classic' | 'rail'
  /** Optional sub-navigation slot rendered between the navbar and main content. Intended for the rail variant's "sub pill" row, but works with any variant. */
  subNav?: ReactNode
  /** Toast position */
  toastPosition?:
    | 'top-right'
    | 'top-left'
    | 'top-center'
    | 'bottom-right'
    | 'bottom-left'
    | 'bottom-center'
  /** Hide toast container (if consumer manages their own) */
  hideToast?: boolean
  /**
   * Class overrides for the internal regions — the supported way to restyle
   * parts AdminLayout renders itself. Use this instead of global CSS that
   * targets internal DOM (aria-labels, utility-class combos): those selectors
   * break silently on any markup change, with no build-time signal.
   */
  classNames?: {
    root?: string
    sidebar?: string
    sidebarHeader?: string
    navbar?: string
    subNav?: string
    main?: string
    bottomNav?: string
  }
  /** Hide the sidebar: `true` removes it, `'mobile'` hides it below the `md` breakpoint */
  hideSidebar?: boolean | 'mobile'
  /** Hide the navbar: `true` removes it, `'mobile'` hides it below the `md` breakpoint */
  hideNavbar?: boolean | 'mobile'
  /**
   * Mobile bottom navigation slot — rendered as a fixed bar below the `md`
   * breakpoint with safe-area padding built in on all three exposed edges
   * (home indicator plus the side notch in landscape); the main
   * area gets matching bottom padding so content is never hidden behind it.
   * Pair with `hideSidebar="mobile"` for the sidebar-on-desktop /
   * bottom-tabs-on-mobile pattern.
   */
  bottomNav?: ReactNode
  /** Main content */
  children: ReactNode
  className?: string
}

// --- Internal components ---

/**
 * Collapsing swaps the expanded header (brand + `SidebarToggle`) for the
 * collapsed brand button and back, so the button just pressed unmounts. When
 * it held focus, focus moves to the button that replaced it instead of falling
 * to `body`. A programmatic `setCollapsed` leaves focus where it is.
 *
 * Controlled (`sidebarCollapsed`), a press is only a request. When the
 * consumer turns it down the button stays mounted and keeps focus, and the
 * pending handoff is dropped at the next commit, so a later prop-driven change
 * does not move focus (layout-sticky-sidebar Design 3.2, I-5).
 */
function SidebarBrand({ brand }: { brand: AdminBrandConfig }) {
  const locale = useLocale()
  const { collapsed, setCollapsed } = useSidebar()
  const sidebarId = useContext(SidebarIdContext)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const expandRef = useRef<HTMLButtonElement>(null)
  // Lives here, not in either branch: `SidebarBrand` stays mounted, only the
  // subtree it returns is swapped.
  // `from`: the collapsed state the press was made in.
  const pendingFocus = useRef<{ target: 'toggle' | 'expand'; from: boolean } | null>(null)
  // Bumped on every recorded press, so the press always ends in a commit of
  // this component — even a turned-down request, where nothing else changes.
  // Each button bumps it in the same handler that issues the request, so the
  // bump and an accepted change always land in one commit.
  const [, setPresses] = useState(0)

  useEffect(() => {
    const pending = pendingFocus.current
    pendingFocus.current = null
    if (pending?.target === 'expand' && collapsed) expandRef.current?.focus()
    if (pending?.target === 'toggle' && !collapsed) toggleRef.current?.focus()
  }, [collapsed])

  // Every commit, after the one above: a handoff still pending while the state
  // is the one it was recorded in belongs to a request that was turned down.
  useEffect(() => {
    if (pendingFocus.current?.from === collapsed) pendingFocus.current = null
  })

  const recordPress = (event: MouseEvent<HTMLButtonElement>, target: 'toggle' | 'expand') => {
    if (document.activeElement !== event.currentTarget) return
    pendingFocus.current = { target, from: collapsed }
    setPresses((count) => count + 1)
  }

  if (collapsed) {
    return (
      <SidebarHeader className="flex items-center justify-center">
        <button
          ref={expandRef}
          type="button"
          onClick={(event) => {
            recordPress(event, 'toggle')
            setCollapsed(false)
          }}
          aria-label={locale.adminLayout.expandMenu}
          aria-expanded={false}
          aria-controls={sidebarId}
          className={cn(
            'bg-primary text-primary-foreground hover:bg-primary-hover flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold transition-colors',
            focusRing
          )}
          title={locale.adminLayout.expandMenu}
        >
          {brand.collapsedLogo || brand.shortName || brand.name.charAt(0)}
        </button>
      </SidebarHeader>
    )
  }

  return (
    <SidebarHeader className="flex items-center justify-between">
      <div className="flex items-center gap-2 px-2">
        {brand.logo || (
          <div className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold">
            {brand.shortName || brand.name.charAt(0)}
          </div>
        )}
        <span className="font-semibold">{brand.name}</span>
      </div>
      {/* Replaces the toggle's own `onClick` (it only flips the state) so the
          press is recorded and the request issued in one handler, one commit.
          Recording it in `onClickCapture` let a real browser commit the press
          alone — React's capture and bubble root listeners run with a
          microtask checkpoint between them — and the rejection check above
          then dropped the handoff before the collapse arrived. */}
      <SidebarToggle
        ref={toggleRef}
        onClick={(event) => {
          recordPress(event, 'expand')
          setCollapsed(true)
        }}
      />
    </SidebarHeader>
  )
}

function NavItemContent({ item }: { item: AdminNavItem }) {
  return (
    <>
      {item.label}
      {item.badge && <span className="ml-auto">{item.badge}</span>}
    </>
  )
}

type RenderLink = NonNullable<AdminLayoutProps['renderLink']>

/**
 * Marks the element `renderLink` returned as the current page. Only a single
 * element is touched, and only when the consumer has not set `aria-current`
 * on it themselves; a Fragment, string, array or null renders as returned.
 * The element must pass the prop on to its `<a>` — React Router's and
 * Next.js's `Link` do.
 */
function withAriaCurrent(element: ReactNode, active: boolean): ReactNode {
  if (!active) return element
  if (!isValidElement<{ 'aria-current'?: unknown }>(element) || element.type === Fragment) {
    return element
  }
  if (element.props['aria-current'] !== undefined) return element
  return cloneElement(element, { 'aria-current': 'page' })
}

/**
 * A classic sidebar item drawn by the consumer's `renderLink`: the link gets
 * the item's full classes and content, so it is the item's only interactive
 * element. Rendered inside `Sidebar`, where the collapsed state is known.
 */
function SidebarRenderedLink({
  item,
  href,
  active,
  renderLink,
  descriptionId,
}: {
  item: AdminNavItem
  href: string
  active: boolean
  renderLink: RenderLink
  descriptionId?: string
}) {
  const { collapsed } = useSidebar()

  return withAriaCurrent(
    withDescribedBy(
      renderLink({
        href,
        active,
        className: sidebarItemClassName({ active, collapsed }),
        children: (
          <>
            <SidebarItemContent icon={item.icon} collapsed={collapsed}>
              {/* Collapsed, only the label is kept (sr-only), so it is the link's name. */}
              {collapsed ? item.label : <NavItemContent item={item} />}
            </SidebarItemContent>
            <NavDescription id={descriptionId} text={item.description} />
          </>
        ),
      }),
      descriptionId
    ),
    active
  )
}

// --- Layout state ---

/**
 * The enclosing `AdminLayout`'s main scroll container and sidebar state, or
 * `null` outside one. Works anywhere the layout renders: page content and
 * every slot (navbar, sub-navigation, sidebar footer, bottom navigation).
 */
export function useAdminLayout(): AdminLayoutState | null {
  const context = useContext(AdminLayoutStateContext)
  // Only the three public keys; `registerStickyHeader` stays internal.
  return useMemo(
    () =>
      context && {
        mainRef: context.mainRef,
        sidebarCollapsed: context.sidebarCollapsed,
        setSidebarCollapsed: context.setSidebarCollapsed,
      },
    [context]
  )
}

/**
 * An item's description, always in the DOM so `aria-describedby` never
 * dangles. `hidden`: it adds nothing to the accessible name or the layout.
 * Rendered inside the item, not beside it — a sibling would shift the
 * `space-y-1` spacing of the group's last item.
 */
function NavDescription({ id, text }: { id?: string; text?: string }) {
  if (!id || !text) return null
  return (
    <span id={id} hidden>
      {text}
    </span>
  )
}

/**
 * Sticky `PageHeader` registry: the first registered header is the active
 * one and its height is `--arkite-sticky-top` on main. Kept in a ref and
 * written straight to the DOM — registering and reporting render nothing
 * (Design 3.5, I-3).
 */
function useStickyHeaderRegistry(mainRef: RefObject<HTMLElement | null>) {
  const headers = useRef<{ height: number | null }[]>([])

  return useCallback((): StickyHeaderRegistration => {
    const writeActive = () => {
      const main = mainRef.current
      if (!main) return
      const height = headers.current[0]?.height
      if (height == null) main.style.removeProperty('--arkite-sticky-top')
      else writeLayoutVariable(main, '--arkite-sticky-top', height)
    }

    const entry: { height: number | null } = { height: null }
    headers.current.push(entry)
    if (headers.current.length > 1) {
      warnUsage(
        'PageHeader',
        'multiple-sticky',
        'more than one `sticky` PageHeader in the same AdminLayout — only the first one sets `--arkite-sticky-top`; the others overlap it.'
      )
    }

    return {
      setHeight(px) {
        entry.height = px
        if (headers.current[0] === entry) writeActive()
      },
      unregister() {
        const index = headers.current.indexOf(entry)
        if (index === -1) return
        headers.current.splice(index, 1)
        if (index === 0) writeActive()
      },
    }
  }, [mainRef])
}

/**
 * Points the element `renderLink` returned at the item's description, after
 * the consumer's own `aria-describedby` tokens. Same rules as
 * `withAriaCurrent`: only a single, non-Fragment element can carry it;
 * anything else renders as returned, with a dev warning.
 */
function withDescribedBy(element: ReactNode, descriptionId: string | undefined): ReactNode {
  if (!descriptionId) return element
  if (!isValidElement<{ 'aria-describedby'?: string }>(element) || element.type === Fragment) {
    warnUsage(
      'AdminLayout',
      'description-not-attached',
      "`renderLink` returned something other than a single element (a Fragment, string, array or null) for a nav item with a `description`, so the description could not be attached with `aria-describedby`. Return one element, such as your router's `Link`."
    )
    return element
  }
  return cloneElement(element, {
    'aria-describedby': mergeDescribedBy(element.props['aria-describedby'], descriptionId),
  })
}

/** The slot between the sidebar's brand and its navigation. */
function SidebarHeaderSlot({
  content,
  state,
  className,
}: {
  content: AdminLayoutProps['sidebarHeader']
  state: AdminLayoutSidebarHeaderState
  className?: string
}) {
  const resolved = typeof content === 'function' ? content(state) : content
  if (resolved === null || resolved === undefined || resolved === false) return null
  return <div className={cn('border-b px-2 py-2', className)}>{resolved}</div>
}

/** The classic slot reads the collapsed state, which only exists inside `Sidebar`. */
function ClassicSidebarHeaderSlot({
  content,
  className,
}: {
  content: AdminLayoutProps['sidebarHeader']
  className?: string
}) {
  const { collapsed } = useSidebar()
  return (
    <SidebarHeaderSlot
      content={content}
      state={{ collapsed, variant: 'classic' }}
      className={className}
    />
  )
}

const externalIcon = (
  <svg width="12" height="12" viewBox="0 0 15 15" fill="none" className="ml-1 opacity-50">
    <path
      d="M3 2C2.44772 2 2 2.44772 2 3V12C2 12.5523 2.44772 13 3 13H12C12.5523 13 13 12.5523 13 12V8.5C13 8.22386 12.7761 8 12.5 8C12.2239 8 12 8.22386 12 8.5V12H3V3H6.5C6.77614 3 7 2.77614 7 2.5C7 2.22386 6.77614 2 6.5 2H3ZM12.8536 2.14645C12.9015 2.19439 12.9377 2.24964 12.9621 2.30861C12.9861 2.36669 12.9996 2.4303 13 2.497L13 2.5V2.50049V5.5C13 5.77614 12.7761 6 12.5 6C12.2239 6 12 5.77614 12 5.5V3.70711L6.85355 8.85355C6.65829 9.04882 6.34171 9.04882 6.14645 8.85355C5.95118 8.65829 5.95118 8.34171 6.14645 8.14645L11.2929 3H9.5C9.22386 3 9 2.77614 9 2.5C9 2.22386 9.22386 2 9.5 2H12.4999H12.5C12.5678 2 12.6324 2.01349 12.6914 2.03794C12.7504 2.06234 12.8056 2.09851 12.8536 2.14645Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
  </svg>
)

/**
 * One item of the classic sidebar. Its hint shows the description while
 * expanded, and the label (then the description) while collapsed, when only
 * the icon is visible. A disabled item gets no hint, but keeps its
 * description.
 */
function ClassicNavItem({
  item,
  href,
  active,
  renderLink,
  onClick,
  hint,
}: {
  item: AdminNavItem
  href: string
  active: boolean
  renderLink?: RenderLink
  onClick: () => void
  hint: NavHintController
}) {
  const { collapsed } = useSidebar()
  const token = useId()
  const descriptionId = item.description ? `${token}-description` : undefined

  // Collapsing re-lays the sidebar out under the hint; unmounting removes its anchor.
  useEffect(() => () => hint.release(token), [hint, token, collapsed])

  const triggers: Partial<NavHintTriggerProps> =
    !item.disabled && (collapsed || item.description)
      ? hint.triggerProps(token, {
          label: collapsed ? item.label : undefined,
          description: item.description,
        })
      : {}
  const description = <NavDescription id={descriptionId} text={item.description} />

  if (renderLink && !item.external) {
    // A disabled item gets no link: a link would still navigate.
    if (item.disabled) {
      return (
        <SidebarItem icon={item.icon} active={active} disabled aria-describedby={descriptionId}>
          <NavItemContent item={item} />
          {description}
        </SidebarItem>
      )
    }
    return (
      // React's focus and key events bubble from the consumer's link to here.
      <div {...triggers}>
        <SidebarRenderedLink
          item={item}
          href={href}
          active={active}
          renderLink={renderLink}
          descriptionId={descriptionId}
        />
      </div>
    )
  }

  return (
    <SidebarItem
      icon={item.icon}
      active={active}
      disabled={item.disabled}
      onClick={onClick}
      aria-describedby={descriptionId}
      {...triggers}
    >
      <NavItemContent item={item} />
      {item.external && externalIcon}
      {description}
    </SidebarItem>
  )
}

/**
 * The default footer action (`onLogout` without `sidebarFooter`). Collapsed,
 * it gets the same label hint as a nav item (layout-sticky-sidebar AC-33,
 * revision 4); consumer `sidebarFooter` content gets none.
 */
function ClassicLogoutItem({ onLogout, hint }: { onLogout: () => void; hint: NavHintController }) {
  const locale = useLocale()
  const { collapsed } = useSidebar()
  const token = useId()
  const label = locale.adminLayout.logout

  useEffect(() => () => hint.release(token), [hint, token, collapsed])

  const triggers: Partial<NavHintTriggerProps> = collapsed
    ? hint.triggerProps(token, { label })
    : {}
  return (
    <SidebarItem onClick={onLogout} {...triggers}>
      {label}
    </SidebarItem>
  )
}

/**
 * One group of the rail. The rail's 72px often truncates the label, so every
 * group gets a hint: the label, then `group.description`.
 */
function RailNavItem({
  group,
  href,
  active,
  renderLink,
  onClick,
  hint,
}: {
  group: AdminNavGroup
  href?: string
  active: boolean
  renderLink?: RenderLink
  onClick: () => void
  hint: NavHintController
}) {
  const token = useId()
  const descriptionId = group.description ? `${token}-description` : undefined

  useEffect(() => () => hint.release(token), [hint, token])

  const triggers = hint.triggerProps(token, {
    label: group.label,
    description: group.description,
  })
  const itemClassName = cn(
    'flex flex-col items-center gap-1 rounded-md px-1 py-2 text-xs font-medium leading-tight transition-colors',
    'hover:bg-muted hover:text-foreground',
    focusRingTight,
    active ? 'bg-primary/10 text-foreground' : 'text-muted-foreground',
    active && currentMarkerStart
  )
  const itemContent = (
    <>
      <span className="flex h-6 w-6 items-center justify-center">
        {group.icon || <span className="text-sm font-semibold">{group.label.charAt(0)}</span>}
      </span>
      <span className="w-full truncate text-center">{group.label}</span>
      <NavDescription id={descriptionId} text={group.description} />
    </>
  )

  if (renderLink && href) {
    return (
      // React's focus and key events bubble from the consumer's link to here.
      <div {...triggers}>
        {withAriaCurrent(
          withDescribedBy(
            renderLink({ href, active, className: itemClassName, children: itemContent }),
            descriptionId
          ),
          active
        )}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={group.label}
      aria-current={active ? 'page' : undefined}
      aria-describedby={descriptionId}
      className={itemClassName}
      {...triggers}
    >
      {itemContent}
    </button>
  )
}

// --- Main component ---

/**
 * Full admin page layout with a collapsible sidebar, top navbar, and
 * permission-aware navigation.
 *
 * **In context:** [Tenant Admin Shell](https://ui.foson.co/storybook/?path=/docs/recipes-tenant-admin-shell--docs)
 */
export function AdminLayout({
  currentPath,
  navigation,
  brand,
  user,
  basePath = '',
  onNavigate,
  renderLink,
  hasPermission,
  onLogout,
  navbarLeft,
  navbarRight,
  sidebarFooter,
  sidebarHeader,
  sidebarVariant = 'classic',
  sidebarCollapsed,
  defaultSidebarCollapsed = false,
  onSidebarCollapsedChange,
  subNav,
  toastPosition = 'top-right',
  hideToast = false,
  classNames,
  hideSidebar = false,
  hideNavbar = false,
  bottomNav,
  children,
  className,
}: AdminLayoutProps) {
  const locale = useLocale()
  const navHint = useNavHintController()
  const context: AdminNavVisibilityContext = { currentPath, hasPermission }

  // Collapsed state, lifted here from `Sidebar` so main and every slot can
  // read it (Design 3.2). The classic `Sidebar` is always controlled by it.
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultSidebarCollapsed)
  const collapsed = sidebarCollapsed ?? uncontrolledCollapsed
  // Latest values for the stable `requestCollapsed` below. Refreshed during
  // render rather than in an effect: a request from a child's effect in the
  // same commit then already compares against this render's state, and the
  // layout gets no second layout effect to trip React 18's server warning.
  const latest = useRef({ collapsed: false, controlled: false, onChange: onSidebarCollapsedChange })
  latest.current = {
    collapsed,
    controlled: sidebarCollapsed !== undefined,
    onChange: onSidebarCollapsedChange,
  }
  const requestCollapsed = useCallback((next: boolean) => {
    const current = latest.current
    // Same value: no state change and no callback (Design I-4).
    if (next === current.collapsed) return
    if (!current.controlled) {
      setUncontrolledCollapsed(next)
      // A second request before the re-render compares against this one.
      current.collapsed = next
    }
    current.onChange?.(next)
  }, [])

  const rootRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const bottomNavRef = useRef<HTMLElement>(null)
  useLayoutMetrics(rootRef, mainRef, bottomNavRef, bottomNav != null)
  const registerStickyHeader = useStickyHeaderRegistry(mainRef)

  const layoutState = useMemo<AdminLayoutContextValue>(
    () => ({
      mainRef,
      sidebarCollapsed: collapsed,
      setSidebarCollapsed: requestCollapsed,
      registerStickyHeader,
    }),
    [collapsed, requestCollapsed, registerStickyHeader]
  )

  // Filter navigation based on permissions and visibility
  const visibleGroups = navigation
    .filter((group) => {
      if (group.visibleWhen && !group.visibleWhen(context)) return false
      return true
    })
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.permissions && item.permissions.length > 0 && hasPermission) {
          return hasPermission(item.permissions)
        }
        return true
      }),
    }))
    .filter((group) => group.items.length > 0)

  const resolvePath = (path: string) => `${basePath}${path}`

  const handleItemClick = (item: AdminNavItem) => {
    if (item.external) {
      window.open(resolvePath(item.path), '_blank', 'noopener,noreferrer')
    } else {
      onNavigate(resolvePath(item.path))
    }
  }

  const isActive = (item: AdminNavItem) => {
    // Check activeMatch first (more specific patterns take priority)
    if (item.activeMatch) {
      const matched = item.activeMatch.some((pattern) => {
        const regex = new RegExp(`^${resolvePath(pattern).replace(/:[^/]+/g, '[^/]+')}(/|$)`)
        return regex.test(currentPath)
      })
      if (matched) return true
    }
    // Check if any OTHER item's activeMatch claims this path (avoid double highlight)
    const claimedByOther = visibleGroups.some((group) =>
      group.items.some(
        (other) =>
          other.path !== item.path &&
          other.activeMatch?.some((pattern) => {
            const regex = new RegExp(`^${resolvePath(pattern).replace(/:[^/]+/g, '[^/]+')}(/|$)`)
            return regex.test(currentPath)
          })
      )
    )
    if (claimedByOther) return false
    // Default: exact match or startsWith
    const resolved = resolvePath(item.path)
    return currentPath === resolved || currentPath.startsWith(`${resolved}/`)
  }

  const isGroupActive = (group: AdminNavGroup) => {
    if (group.path) {
      const resolved = resolvePath(group.path)
      if (currentPath === resolved || currentPath.startsWith(`${resolved}/`)) return true
    }
    return group.items.some((item) => isActive(item))
  }

  const handleGroupClick = (group: AdminNavGroup) => {
    const target = group.path ?? group.items[0]?.path
    if (!target) return
    onNavigate(resolvePath(target))
  }

  // Assigned, not returned directly: the provider wraps it below, so every
  // slot (sidebar, navbar, sub-navigation, main, bottom navigation) reads it.
  const shell = (
    <div ref={rootRef} className={cn('bg-background flex h-screen', classNames?.root, className)}>
      {/* Sidebar */}
      {hideSidebar === true ? null : sidebarVariant === 'rail' ? (
        <aside
          className={cn(
            'bg-card flex w-[72px] min-w-[72px] flex-col border-r',
            hideSidebar === 'mobile' && 'hidden md:flex',
            classNames?.sidebar
          )}
          aria-label={locale.adminLayout.primaryNavigation}
        >
          <div className="flex h-14 items-center justify-center border-b">
            {brand.collapsedLogo || (
              <div className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold">
                {brand.shortName || brand.name.charAt(0)}
              </div>
            )}
          </div>
          <SidebarHeaderSlot
            content={sidebarHeader}
            state={{ collapsed: false, variant: 'rail' }}
            className={classNames?.sidebarHeader}
          />
          <div className="flex-1 overflow-x-hidden overflow-y-auto py-2">
            <div className="flex flex-col items-stretch gap-1 px-2">
              {visibleGroups.map((group) => (
                <RailNavItem
                  key={group.label}
                  group={group}
                  href={group.path ? resolvePath(group.path) : undefined}
                  active={isGroupActive(group)}
                  renderLink={renderLink}
                  onClick={() => handleGroupClick(group)}
                  hint={navHint}
                />
              ))}
            </div>
          </div>
          {(sidebarFooter || onLogout) && (
            <div className="border-t p-2">
              {sidebarFooter ||
                (onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    aria-label={locale.adminLayout.logout}
                    className={cn(
                      'text-muted-foreground hover:bg-muted hover:text-foreground flex w-full flex-col items-center gap-1 rounded-md px-1 py-2 text-xs font-medium transition-colors',
                      focusRingTight
                    )}
                  >
                    {locale.adminLayout.logout}
                  </button>
                ))}
            </div>
          )}
        </aside>
      ) : (
        <Sidebar
          collapsible
          collapsed={collapsed}
          onCollapsedChange={requestCollapsed}
          className={cn(hideSidebar === 'mobile' && 'hidden md:flex', classNames?.sidebar)}
        >
          <SidebarBrand brand={brand} />
          <ClassicSidebarHeaderSlot content={sidebarHeader} className={classNames?.sidebarHeader} />

          <SidebarContent>
            {visibleGroups.map((group) => (
              <SidebarGroup key={group.label} label={group.label}>
                {group.items.map((item) => (
                  <ClassicNavItem
                    key={item.path}
                    item={item}
                    href={resolvePath(item.path)}
                    active={isActive(item)}
                    renderLink={renderLink}
                    onClick={() => handleItemClick(item)}
                    hint={navHint}
                  />
                ))}
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter>
            {sidebarFooter ||
              (onLogout && <ClassicLogoutItem onLogout={onLogout} hint={navHint} />)}
          </SidebarFooter>
        </Sidebar>
      )}

      {/* Hint next to a sidebar item: portalled to body, renders nothing here */}
      {hideSidebar !== true && <NavHintPopup controller={navHint} />}

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Navbar */}
        {hideNavbar !== true && (
          <Navbar
            sticky
            bordered
            className={cn(hideNavbar === 'mobile' && 'hidden md:flex', classNames?.navbar)}
          >
            <NavbarContent align="left">{navbarLeft}</NavbarContent>
            <NavbarSpacer />
            <NavbarContent align="right">
              {navbarRight}
              {user && (
                <div className="flex items-center gap-3">
                  <Avatar
                    fallback={user.avatarFallback || user.name?.charAt(0) || 'U'}
                    src={user.avatarSrc}
                    size="sm"
                  />
                  <div className="hidden md:block">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{user.name || user.email}</p>
                      {user.roleLabel && (
                        <Badge variant={user.roleBadgeVariant || 'secondary'} className="text-xs">
                          {user.roleLabel}
                        </Badge>
                      )}
                    </div>
                    {user.email && user.name && (
                      <p className="text-muted-foreground text-xs">{user.email}</p>
                    )}
                  </div>
                </div>
              )}
            </NavbarContent>
          </Navbar>
        )}

        {/* Sub-navigation slot (e.g., rail variant's sub pill row) */}
        {subNav && (
          <div className={cn('bg-card/50 border-b px-6 py-2', classNames?.subNav)}>{subNav}</div>
        )}

        {/* Page Content */}
        <main
          ref={mainRef}
          className={cn(
            // `scroll-padding-top`: focus and `scrollIntoView` stop below a
            // sticky PageHeader (0 when there is none).
            'flex-1 scroll-pt-[var(--arkite-sticky-top,0px)] overflow-auto p-6',
            bottomNav != null && 'max-md:pb-24',
            classNames?.main
          )}
        >
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      {bottomNav != null && (
        <nav
          ref={bottomNavRef}
          aria-label={locale.adminLayout.bottomNavigation}
          className={cn(
            'bg-card fixed inset-x-0 bottom-0 z-40 border-t md:hidden',
            'pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]',
            classNames?.bottomNav
          )}
        >
          {bottomNav}
        </nav>
      )}

      {/* Toast Container */}
      {!hideToast && <ToastContainer position={toastPosition} />}
    </div>
  )

  return (
    <AdminLayoutStateContext.Provider value={layoutState}>{shell}</AdminLayoutStateContext.Provider>
  )
}
