import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { Spinner } from '../spinner/Spinner'
import { warnDeprecated } from '../../utils/deprecate'

export interface LoadingOverlayProps extends HTMLAttributes<HTMLDivElement> {
  /** Show the overlay */
  open?: boolean
  /** @deprecated use `open` instead — removed in v1.0 */
  visible?: boolean
  /** Custom spinner or content */
  children?: ReactNode
  /** Overlay background blur */
  blur?: boolean
  /** Cover the whole viewport (fixed inset-0, high z-index, backdrop blur) instead of the nearest positioned container */
  fullscreen?: boolean
  /** Spinner size */
  size?: 'sm' | 'md' | 'lg'
  /**
   * Loading text below spinner. It also becomes the spinner's accessible name
   * (the status reads "Saving…" instead of the generic "Loading"); ignored
   * when `children` replaces the default content.
   */
  label?: string
}

/** Semi-transparent overlay with a centered spinner. Wrap around any element to indicate loading. */
export const LoadingOverlay = forwardRef<HTMLDivElement, LoadingOverlayProps>(
  (
    {
      className,
      open,
      visible,
      blur = false,
      fullscreen = false,
      size = 'md',
      label,
      children,
      ...props
    },
    ref
  ) => {
    if (open === undefined && visible !== undefined) {
      warnDeprecated('LoadingOverlay', 'visible', 'open')
    }
    // Called before the early return so the hook order never changes
    const labelId = useId()
    const isOpen = open ?? visible ?? true
    if (!isOpen) return null

    // The visible label names the status: aria-labelledby wins over the
    // Spinner's own locale aria-label, so the text a sighted user sees is the
    // text a screen reader announces — one source, nothing hidden.
    const content = children || (
      <>
        <Spinner size={size} aria-labelledby={label ? labelId : undefined} />
        {label && (
          <p id={labelId} className={cn('text-muted-foreground text-sm', !fullscreen && 'mt-2')}>
            {label}
          </p>
        )}
      </>
    )

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center',
          fullscreen ? 'fixed inset-0 z-50' : 'absolute inset-0 z-10',
          'bg-background/60',
          (blur || fullscreen) && 'backdrop-blur-sm',
          className
        )}
        {...props}
      >
        {fullscreen ? (
          <div className="bg-background flex flex-col items-center gap-3 rounded-lg border px-6 py-5 shadow-lg">
            {content}
          </div>
        ) : (
          content
        )}
      </div>
    )
  }
)

LoadingOverlay.displayName = 'LoadingOverlay'
