// The look of a sidebar item, shared by `SidebarItem` and the links
// `AdminLayout` asks `renderLink` for. Internal: `sidebar/index.ts` does not
// export this file, so nothing here is public API.
//
// One source for the classes means a `renderLink` link and a `SidebarItem`
// button in the same state cannot drift apart (a11y-semantics Design 3.1).

import { type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { currentMarkerStart } from '../../utils/current-marker'
import { focusRingTight } from '../../utils/focus'

export interface SidebarItemClassNameOptions {
  active?: boolean
  disabled?: boolean
  collapsed?: boolean
  className?: string
}

/** The classes of a sidebar item's root element, in `SidebarItem`'s order. */
export function sidebarItemClassName({
  active,
  disabled,
  collapsed,
  className,
}: SidebarItemClassNameOptions) {
  return cn(
    'flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
    'hover:bg-muted hover:text-foreground',
    focusRingTight,
    active && 'bg-primary/5 text-primary',
    active && currentMarkerStart,
    disabled && 'pointer-events-none opacity-50',
    collapsed && 'justify-center px-2',
    className
  )
}

export interface SidebarItemContentProps {
  icon?: ReactNode
  collapsed?: boolean
  children?: ReactNode
}

/**
 * Icon and text of a sidebar item. Collapsed, the text stays in the DOM as
 * `sr-only`: only the icon shows, and the item keeps its accessible name.
 */
export function SidebarItemContent({ icon, collapsed, children }: SidebarItemContentProps) {
  return (
    <>
      {icon && <span className={cn('shrink-0', collapsed ? '' : 'mr-3')}>{icon}</span>}
      {collapsed ? (
        <span className="sr-only">{children}</span>
      ) : (
        <span className="truncate">{children}</span>
      )}
    </>
  )
}
