import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { cn } from '../../utils/cn'
import { focusRing } from '../../utils/focus'
import { useLocale } from '../../locale'
// Only the context file: importing `AdminLayout` would pull the sidebar,
// navbar and toast into PageHeader's chunk (layout-sticky-sidebar Design I-8).
import { AdminLayoutStateContext } from '../admin-layout/admin-layout-context'

export type PageHeaderSize = 'sm' | 'md' | 'lg'

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Page title */
  title: ReactNode
  /** Typography scale — `md` (default) matches the original rendering; `sm` for sub-pages, `lg` for dashboards / detail pages */
  size?: PageHeaderSize
  /** Optional description below the title */
  description?: ReactNode
  /** Actions slot (right side) */
  actions?: ReactNode
  /** Breadcrumb or back link slot (above title) */
  breadcrumb?: ReactNode
  /** Badge or status slot (next to title) */
  badge?: ReactNode
  /** Back button callback — renders a ← button before the title */
  onBack?: () => void
  /** Back button aria-label */
  backLabel?: string
  /**
   * Keeps the whole header — including any `children`, such as a tabs row — at
   * the top of the scroll container, with a bottom border and an opaque
   * background. Inside `AdminLayout` it sticks to the top of `<main>`, reaches
   * main's edges, and publishes its height as `--arkite-sticky-top` on main so
   * a table header or side rail can sit right below it. Use one per layout.
   *
   * Sticky only holds within the header's parent: when a `Tabs` root wraps the
   * header, that root must span the whole page content.
   */
  sticky?: boolean
}

function ArrowLeftIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <path
        d="M6.85355 3.14645C7.04882 3.34171 7.04882 3.65829 6.85355 3.85355L3.70711 7H12.5C12.7761 7 13 7.22386 13 7.5C13 7.77614 12.7761 8 12.5 8H3.70711L6.85355 11.1464C7.04882 11.3417 7.04882 11.6583 6.85355 11.8536C6.65829 12.0488 6.34171 12.0488 6.14645 11.8536L2.14645 7.85355C1.95118 7.65829 1.95118 7.34171 2.14645 7.14645L6.14645 3.14645C6.34171 2.95118 6.65829 2.95118 6.85355 3.14645Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  )
}

/**
 * Where the stuck header's top edge sits. A sticky element's `top` is measured
 * from the scroll container's padding edge inset by its padding, so `top: 0`
 * inside a padded `<main>` would stop one padding below main's top; pulling it
 * up by `--arkite-main-padding-top` puts it on main's top edge. Outside
 * `AdminLayout` the variable is unset and this resolves to `0px`.
 * (layout-sticky-sidebar Design 3.5, pending revision 3.)
 */
const stickyTop = '-top-[var(--arkite-main-padding-top,0px)]'

/**
 * Sticky root classes. The negative margins stretch the header over main's
 * padding and the matching padding puts the content back where a non-sticky
 * header would have it. All read `--arkite-main-padding-*`, unset (so `0px`)
 * outside `AdminLayout`. Classes, not inline style, so a consumer
 * `className` / `style` can still override them.
 */
const stickyStyles = cn(
  'sticky z-30 border-b bg-background pb-4',
  stickyTop,
  '-mt-[var(--arkite-main-padding-top,0px)] pt-[var(--arkite-main-padding-top,0px)]',
  '-ml-[var(--arkite-main-padding-left,0px)] pl-[var(--arkite-main-padding-left,0px)]',
  '-mr-[var(--arkite-main-padding-right,0px)] pr-[var(--arkite-main-padding-right,0px)]'
)

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Merges the internal root ref with a forwarded ref. */
function useMergedRef(
  localRef: { current: HTMLDivElement | null },
  forwardedRef: ForwardedRef<HTMLDivElement>
) {
  return useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node
      if (typeof forwardedRef === 'function') {
        forwardedRef(node)
      } else if (forwardedRef) {
        forwardedRef.current = node
      }
    },
    [localRef, forwardedRef]
  )
}

/**
 * Reports a sticky header's border-box height to the enclosing `AdminLayout`,
 * which writes it to `--arkite-sticky-top` on main. Does nothing when not
 * sticky, outside `AdminLayout`, or without `ResizeObserver`. Heights go
 * straight to the layout's registry — never through React state.
 */
function useStickyHeaderHeight(enabled: boolean, rootRef: { current: HTMLDivElement | null }) {
  const layout = useContext(AdminLayoutStateContext)
  const registerStickyHeader = layout?.registerStickyHeader

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current
    // No `ResizeObserver`: the layout writes no variables either, so register
    // nothing rather than publish a height that would never update (I-2).
    if (!enabled || !registerStickyHeader || !root || typeof ResizeObserver === 'undefined') return
    const registration = registerStickyHeader()
    registration.setHeight(root.getBoundingClientRect().height)
    const observer = new ResizeObserver((entries) => {
      const size = entries[entries.length - 1]?.borderBoxSize?.[0]
      registration.setHeight(size ? size.blockSize : root.getBoundingClientRect().height)
    })
    observer.observe(root, { box: 'border-box' })
    return () => {
      observer.disconnect()
      registration.unregister()
    }
  }, [enabled, registerStickyHeader, rootRef])
}

const sizeStyles: Record<PageHeaderSize, { title: string; description: string }> = {
  sm: { title: 'text-xl', description: 'text-sm' },
  md: { title: 'text-2xl', description: 'text-sm' },
  lg: { title: 'text-3xl', description: 'text-base' },
}

/** Page header with title, description, breadcrumb, and action slots. */
export const PageHeader = forwardRef<HTMLDivElement, PageHeaderProps>(
  (
    {
      title,
      size = 'md',
      description,
      actions,
      breadcrumb,
      badge,
      onBack,
      backLabel,
      sticky = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const locale = useLocale()
    const rootRef = useRef<HTMLDivElement | null>(null)
    const setRefs = useMergedRef(rootRef, ref)
    useStickyHeaderHeight(sticky, rootRef)
    return (
      <div ref={setRefs} className={cn('space-y-1', sticky && stickyStyles, className)} {...props}>
        {breadcrumb && <div className="mb-2">{breadcrumb}</div>}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className={cn(
                    'text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors',
                    focusRing
                  )}
                  aria-label={backLabel ?? locale.pageHeader.back}
                >
                  <ArrowLeftIcon />
                </button>
              )}
              <h1 className={cn(sizeStyles[size].title, 'font-bold tracking-tight')}>{title}</h1>
              {badge}
            </div>
            {description && (
              <p className={cn(sizeStyles[size].description, 'text-muted-foreground')}>
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
        {children}
      </div>
    )
  }
)

PageHeader.displayName = 'PageHeader'
