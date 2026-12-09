import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useState,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from 'react'
import { cn } from '../../utils/cn'
import { focusRingTight } from '../../utils/focus'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLocale } from '../../locale'
import { SidebarItemContent, sidebarItemClassName } from './sidebar-item-parts'
import { SidebarIdContext } from './sidebar-id-context'

// Sidebar Context
interface SidebarContextValue {
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
  collapsible: boolean
}

const SidebarContext = createContext<SidebarContextValue | null>(null)

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a Sidebar')
  }
  return context
}

// Sidebar Root
export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Collapsible sidebar */
  collapsible?: boolean
  /** Default collapsed state */
  defaultCollapsed?: boolean
  /** Controlled collapsed state */
  collapsed?: boolean
  /** On collapsed change */
  onCollapsedChange?: (collapsed: boolean) => void
  /** Sidebar width */
  width?: string
  /** Collapsed width */
  collapsedWidth?: string
}

/** Collapsible sidebar navigation panel with controlled or uncontrolled state. */
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  (
    {
      className,
      collapsible = true,
      defaultCollapsed = false,
      collapsed: controlledCollapsed,
      onCollapsedChange,
      width = '240px',
      collapsedWidth = '64px',
      children,
      style,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId()
    // `||`, not `??`: an empty id would give aria-controls="" (no target)
    const sidebarId = id || generatedId
    const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultCollapsed)

    const collapsed = controlledCollapsed ?? uncontrolledCollapsed
    const setCollapsed = (value: boolean) => {
      setUncontrolledCollapsed(value)
      onCollapsedChange?.(value)
    }

    return (
      <SidebarContext.Provider value={{ collapsed, setCollapsed, collapsible }}>
        <SidebarIdContext.Provider value={sidebarId}>
          <aside
            ref={ref}
            id={sidebarId}
            className={cn('bg-card flex flex-col border-r transition-all duration-300', className)}
            style={{
              width: collapsed ? collapsedWidth : width,
              minWidth: collapsed ? collapsedWidth : width,
              ...style,
            }}
            {...props}
          >
            {children}
          </aside>
        </SidebarIdContext.Provider>
      </SidebarContext.Provider>
    )
  }
)

Sidebar.displayName = 'Sidebar'

// Sidebar Header
export type SidebarHeaderProps = HTMLAttributes<HTMLDivElement>

/** Header area at the top of the sidebar. */
export const SidebarHeader = forwardRef<HTMLDivElement, SidebarHeaderProps>(
  ({ className, ...props }, ref) => {
    const { collapsed } = useSidebar()

    return (
      <div
        ref={ref}
        className={cn(
          'flex h-14 items-center border-b px-4',
          collapsed && 'justify-center px-2',
          className
        )}
        {...props}
      />
    )
  }
)

SidebarHeader.displayName = 'SidebarHeader'

// Sidebar Content
export type SidebarContentProps = HTMLAttributes<HTMLDivElement>

/** Scrollable main content area of the sidebar. */
export const SidebarContent = forwardRef<HTMLDivElement, SidebarContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex-1 overflow-auto py-2', className)} {...props} />
  )
)

SidebarContent.displayName = 'SidebarContent'

// Sidebar Footer
export type SidebarFooterProps = HTMLAttributes<HTMLDivElement>

/** Footer area at the bottom of the sidebar. */
export const SidebarFooter = forwardRef<HTMLDivElement, SidebarFooterProps>(
  ({ className, ...props }, ref) => {
    const { collapsed } = useSidebar()

    return (
      <div ref={ref} className={cn('border-t p-4', collapsed && 'px-2', className)} {...props} />
    )
  }
)

SidebarFooter.displayName = 'SidebarFooter'

// Sidebar Group
export interface SidebarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Group label */
  label?: ReactNode
}

/** Labeled group of sidebar items. */
export const SidebarGroup = forwardRef<HTMLDivElement, SidebarGroupProps>(
  ({ className, label, children, ...props }, ref) => {
    const { collapsed } = useSidebar()

    return (
      <div ref={ref} className={cn('px-2 py-2', className)} {...props}>
        {label && !collapsed && (
          <div className="text-muted-foreground mb-2 px-2 text-xs font-medium tracking-wider uppercase">
            {label}
          </div>
        )}
        <div className="space-y-1">{children}</div>
      </div>
    )
  }
)

SidebarGroup.displayName = 'SidebarGroup'

// Sidebar Item
export interface SidebarItemProps extends HTMLAttributes<HTMLButtonElement> {
  /** Item icon */
  icon?: ReactNode
  /** Active state */
  active?: boolean
  /** Disabled state */
  disabled?: boolean
  /** As link */
  href?: string
}

/** Clickable navigation item within the sidebar, rendered as a button or link. */
export const SidebarItem = forwardRef<HTMLButtonElement | HTMLAnchorElement, SidebarItemProps>(
  ({ className, icon, active, disabled, href, children, onClick, ...props }, ref) => {
    const { collapsed } = useSidebar()

    const content = (
      <SidebarItemContent icon={icon} collapsed={collapsed}>
        {children}
      </SidebarItemContent>
    )

    const itemClassName = sidebarItemClassName({ active, disabled, collapsed, className })

    // Set before `{...props}` below, so a consumer's own `aria-current` wins.
    const ariaCurrent = active ? 'page' : undefined

    if (href) {
      return (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          href={href}
          className={itemClassName}
          onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
          aria-current={ariaCurrent}
          {...(props as HTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      )
    }

    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={itemClassName}
        aria-current={ariaCurrent}
        {...props}
      >
        {content}
      </button>
    )
  }
)

SidebarItem.displayName = 'SidebarItem'

// Sidebar Toggle
export type SidebarToggleProps = HTMLAttributes<HTMLButtonElement>

/** Button that toggles the sidebar between collapsed and expanded states. */
export const SidebarToggle = forwardRef<HTMLButtonElement, SidebarToggleProps>(
  ({ className, ...props }, ref) => {
    const locale = useLocale()
    const { collapsed, setCollapsed, collapsible } = useSidebar()
    const sidebarId = useContext(SidebarIdContext)

    if (!collapsible) return null

    // Set before `{...props}` below, so a consumer's own `aria-*` wins.
    return (
      <button
        ref={ref}
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
        aria-controls={sidebarId}
        className={cn(
          'bg-background text-muted-foreground flex h-8 w-8 items-center justify-center rounded-md border',
          'hover:text-foreground hover:bg-muted',
          focusRingTight,
          className
        )}
        {...props}
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        <span className="sr-only">{locale.sidebar.toggle}</span>
      </button>
    )
  }
)

SidebarToggle.displayName = 'SidebarToggle'
