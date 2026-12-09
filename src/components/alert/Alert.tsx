import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { focusRing } from '../../utils/focus'
import { warnDeprecated } from '../../utils/deprecate'
import { useLocale } from '../../locale'
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'

export type AlertVariant =
  | 'info'
  | 'success'
  | 'warning'
  | 'destructive'
  /** @deprecated use `'destructive'` instead — removed in v1.0 */
  | 'error'

type ResolvedAlertVariant = Exclude<AlertVariant, 'error'>

/**
 * Live role per variant: the urgent ones interrupt (`alert`), the rest are
 * polite status messages (`status`).
 */
const liveRole: Record<ResolvedAlertVariant, 'alert' | 'status'> = {
  info: 'status',
  success: 'status',
  warning: 'alert',
  destructive: 'alert',
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * Alert variant. `info` and `success` render as a polite `role="status"`,
   * `warning` and `destructive` as `role="alert"`; a `role` you pass wins.
   * A status message that appears after the page has loaded and must be read
   * out right away needs `role="alert"`, or a place inside a live region that
   * is already on the page — a polite region inserted with its content is
   * often not announced.
   */
  variant?: AlertVariant
  /** Alert title */
  title?: ReactNode
  /**
   * Heading level of the `title` element (visual style is unchanged). When
   * omitted the title is a plain paragraph, not a heading — most alerts are a
   * one-line notice that does not belong in the document outline.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Show icon */
  icon?: boolean
  /** Custom icon */
  customIcon?: ReactNode
  /** Dismissible alert */
  dismissible?: boolean
  /** On close callback */
  onClose?: () => void
  /** @deprecated use `onClose` instead — removed in v1.0 */
  onDismiss?: () => void
}

const variantStyles: Record<ResolvedAlertVariant, string> = {
  info: 'bg-info-soft border-info-border text-info-soft-foreground',
  success: 'bg-success-soft border-success-border text-success-soft-foreground',
  warning: 'bg-warning-soft border-warning-border text-warning-soft-foreground',
  destructive: 'bg-destructive-soft border-destructive-border text-destructive-soft-foreground',
}

const iconMap: Record<ResolvedAlertVariant, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: AlertCircle,
}

/** Contextual feedback message with variant-based styling, optional icon, and dismissible support. */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      className,
      variant = 'info',
      title,
      headingLevel,
      icon = true,
      customIcon,
      dismissible = false,
      onClose,
      onDismiss,
      role,
      children,
      ...props
    },
    ref
  ) => {
    if (variant === 'error') {
      warnDeprecated('Alert', 'variant="error"', 'variant="destructive"')
    }
    if (onDismiss) {
      warnDeprecated('Alert', 'onDismiss', 'onClose')
    }
    const resolvedVariant: ResolvedAlertVariant = variant === 'error' ? 'destructive' : variant
    const handleClose = onClose ?? onDismiss
    const IconComponent = iconMap[resolvedVariant]
    const Title = headingLevel ? (`h${headingLevel}` as const) : 'p'
    const locale = useLocale()

    return (
      <div
        ref={ref}
        // A consumer's role wins; an explicit role={undefined} (a wrapper
        // forwarding an optional prop) still gets the variant's live role.
        role={role ?? liveRole[resolvedVariant]}
        className={cn(
          'relative flex gap-3 rounded-lg border p-4',
          variantStyles[resolvedVariant],
          className
        )}
        {...props}
      >
        {icon && (
          <div className="shrink-0">{customIcon || <IconComponent className="h-5 w-5" />}</div>
        )}
        <div className="flex-1 space-y-1">
          {title && <Title className="leading-none font-medium">{title}</Title>}
          {children && <div className="text-sm opacity-90">{children}</div>}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={handleClose}
            className={cn(
              'shrink-0 rounded-md p-1 opacity-70 hover:opacity-100 focus-visible:opacity-100',
              focusRing
            )}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">{locale.alert.dismiss}</span>
          </button>
        )}
      </div>
    )
  }
)

Alert.displayName = 'Alert'
