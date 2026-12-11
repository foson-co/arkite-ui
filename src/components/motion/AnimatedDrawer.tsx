import { DialogValidationMessage, useDialogValidation } from '../form/dialog-validation'
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../utils/cn'
import { focusRing } from '../../utils/focus'
import { mergeDescribedBy } from '../../utils/field-a11y'
import { useHasMounted } from '../../utils/use-has-mounted'
import { useIsClient } from '../../utils/use-is-client'
import { useLocale } from '../../locale'
import { X } from 'lucide-react'
import { useReducedMotion } from './use-reduced-motion'
import type { DrawerPosition, DrawerSize } from '../drawer/Drawer'
import { drawerPositionStyles } from '../drawer/position-styles'

// framer-motion redefines these handlers with its own signatures on motion.div,
// so they are excluded from the passthrough props
type MotionConflictProps = 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'

export interface AnimatedDrawerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | MotionConflictProps
> {
  open: boolean
  onClose: () => void
  position?: DrawerPosition
  size?: DrawerSize
  title?: ReactNode
  description?: ReactNode
  showCloseButton?: boolean
  closeOnBackdropClick?: boolean
  closeOnEscape?: boolean
  footer?: ReactNode
  /**
   * Keep the drawer mounted while closed: it renders (hidden, out of the
   * accessibility tree) from the first client render on, so state inside it
   * (input values, scroll position) survives closing and reopening. It is
   * hidden once the exit animation completes. Not rendered on the server or
   * before hydration. Relies on Tailwind preflight's
   * `[hidden] { display: none !important }`.
   */
  keepMounted?: boolean
}

const sizeStyles: Record<DrawerPosition, Record<DrawerSize, string>> = {
  left: {
    sm: 'w-64',
    md: 'w-80',
    lg: 'w-96',
    xl: 'w-[480px]',
    '2xl': 'w-[600px]',
    '3xl': 'w-[720px]',
    '4xl': 'w-[900px]',
    '5xl': 'w-[1024px]',
    '6xl': 'w-[1200px]',
    full: 'w-screen',
  },
  right: {
    sm: 'w-64',
    md: 'w-80',
    lg: 'w-96',
    xl: 'w-[480px]',
    '2xl': 'w-[600px]',
    '3xl': 'w-[720px]',
    '4xl': 'w-[900px]',
    '5xl': 'w-[1024px]',
    '6xl': 'w-[1200px]',
    full: 'w-screen',
  },
  top: {
    sm: 'h-32',
    md: 'h-48',
    lg: 'h-64',
    xl: 'h-96',
    '2xl': 'h-[400px]',
    '3xl': 'h-[500px]',
    '4xl': 'h-[600px]',
    '5xl': 'h-[700px]',
    '6xl': 'h-[800px]',
    full: 'h-screen',
  },
  bottom: {
    sm: 'h-32',
    md: 'h-48',
    lg: 'h-64',
    xl: 'h-96',
    '2xl': 'h-[400px]',
    '3xl': 'h-[500px]',
    '4xl': 'h-[600px]',
    '5xl': 'h-[700px]',
    '6xl': 'h-[800px]',
    full: 'h-screen',
  },
}

const slideVariants: Record<
  DrawerPosition,
  { hidden: Record<string, number>; visible: Record<string, number> }
> = {
  left: { hidden: { x: -100 }, visible: { x: 0 } },
  right: { hidden: { x: 100 }, visible: { x: 0 } },
  top: { hidden: { y: -100 }, visible: { y: 0 } },
  bottom: { hidden: { y: 100 }, visible: { y: 0 } },
}

/**
 * Animated slide-in drawer panel with framer-motion transitions.
 *
 * `aria-label`, `aria-labelledby`, `aria-describedby` and `role` land on the
 * `role="dialog"` element; every other prop (`ref`, `className`, `id`,
 * `style`, `data-*`, handlers) lands on the panel.
 */
export const AnimatedDrawer = forwardRef<HTMLDivElement, AnimatedDrawerProps>(
  (
    {
      open,
      onClose,
      position = 'right',
      size = 'md',
      title,
      description,
      showCloseButton = true,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      footer,
      keepMounted = false,
      children,
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      role,
      ...rest
    },
    ref
  ) => {
    const drawerRef = useRef<HTMLDivElement>(null)
    const locale = useLocale()
    const validation = useDialogValidation(open, rest)
    const titleId = useId()
    const descriptionId = useId()
    const prefersReducedMotion = useReducedMotion()
    const hasMounted = useHasMounted()
    // False on the server and in the hydration pass: no portal (and no scroll
    // lock or focus) until the dialog can actually be in the DOM
    const isClient = useIsClient()
    // `keepMounted` bypasses AnimatePresence: the panel animates between its
    // open and exit targets, and the dialog is hidden once the exit completes
    const [exited, setExited] = useState(!open)

    useEffect(() => {
      if (open) setExited(false)
    }, [open])

    const handleAnimationComplete = () => {
      if (!open) setExited(true)
    }

    useEffect(() => {
      if (!open || !closeOnEscape) return
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && !e.isComposing) onClose()
      }
      document.addEventListener('keydown', handleEscape)
      return () => document.removeEventListener('keydown', handleEscape)
    }, [open, closeOnEscape, onClose])

    useEffect(() => {
      if (open && isClient) {
        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
          document.body.style.overflow = originalOverflow
        }
      }
    }, [open, isClient])

    useEffect(() => {
      if (!open) return
      const drawer = drawerRef.current
      if (!drawer) return

      const previouslyFocused = document.activeElement as HTMLElement | null

      const focusableElements = drawer.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      const firstElement = focusableElements[0] as HTMLElement
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

      const handleTab = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault()
            lastElement?.focus()
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault()
            firstElement?.focus()
          }
        }
      }

      drawer.addEventListener('keydown', handleTab)
      firstElement?.focus()
      return () => {
        drawer.removeEventListener('keydown', handleTab)
        previouslyFocused?.focus?.()
      }
      // `isClient`: after hydration the dialog first appears on a re-render
      // with `open` unchanged, so the effect must run again then
    }, [open, isClient])

    const duration = prefersReducedMotion ? 0 : 0.3
    const variant = slideVariants[position]

    // Use percentage-based slide for smooth feel
    const slideInitial =
      position === 'left' || position === 'right'
        ? { x: `${variant.hidden.x}%` }
        : { y: `${variant.hidden.y}%` }

    const slideAnimate =
      position === 'left' || position === 'right'
        ? { x: `${variant.visible.x}%` }
        : { y: `${variant.visible.y}%` }

    const dialog = (
      <div
        className="fixed inset-0 z-50"
        // Only reachable after the exit animation under `keepMounted`
        hidden={keepMounted && !open && exited}
        role={role ?? 'dialog'}
        aria-modal="true"
        aria-label={ariaLabel}
        // A consumer name wins outright: `aria-labelledby` replaces the title
        // id, and a bare `aria-label` suppresses it (labelledby would outrank it)
        aria-labelledby={ariaLabelledBy ?? (ariaLabel || !title ? undefined : titleId)}
        aria-describedby={mergeDescribedBy(
          ariaDescribedBy,
          description ? descriptionId : undefined
        )}
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: keepMounted && !open ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className="fixed inset-0 bg-black/50"
          onClick={closeOnBackdropClick ? onClose : undefined}
          aria-hidden="true"
        />

        {/* Drawer */}
        <motion.div
          ref={(node) => {
            ;(drawerRef as React.MutableRefObject<HTMLDivElement | null>).current = node
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          initial={{ ...slideInitial, opacity: prefersReducedMotion ? 0 : 1 }}
          animate={
            keepMounted && !open
              ? { ...slideInitial, opacity: prefersReducedMotion ? 0 : 1 }
              : { ...slideAnimate, opacity: 1 }
          }
          exit={{ ...slideInitial, opacity: prefersReducedMotion ? 0 : 1 }}
          onAnimationComplete={keepMounted ? handleAnimationComplete : undefined}
          transition={{ duration, ease: [0.32, 0.72, 0, 1] }}
          className={cn(
            'bg-card fixed flex flex-col shadow-xl',
            drawerPositionStyles[position],
            sizeStyles[position][size],
            className
          )}
          {...rest}
          {...validation.panelHandlers}
        >
          {(title || description || showCloseButton) && (
            <div className="flex items-start justify-between gap-4 border-b p-4">
              <div className="space-y-1">
                {title && (
                  <h2 id={titleId} className="text-lg leading-none font-semibold">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descriptionId} className="text-muted-foreground text-sm">
                    {description}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className={cn(
                    'text-muted-foreground hover:text-foreground shrink-0 rounded-md p-1',
                    focusRing
                  )}
                >
                  <X className="h-5 w-5" />
                  <span className="sr-only">{locale.drawer.close}</span>
                </button>
              )}
            </div>
          )}
          <DialogValidationMessage>{validation.message}</DialogValidationMessage>
          <div className="flex-1 overflow-auto p-4">{children}</div>
          {footer && (
            <div className="flex items-center justify-end gap-2 border-t p-4">{footer}</div>
          )}
        </motion.div>
      </div>
    )

    // Never on the server or in the hydration pass (`document` / no portal)
    if (!isClient) return null

    if (keepMounted) {
      // Closed: not before mount either (`keepMounted` mount timing, unchanged)
      if (!open && !hasMounted) return null
      return createPortal(dialog, document.body)
    }

    const drawerContent = <AnimatePresence>{open && dialog}</AnimatePresence>

    return createPortal(drawerContent, document.body)
  }
)

AnimatedDrawer.displayName = 'AnimatedDrawer'
