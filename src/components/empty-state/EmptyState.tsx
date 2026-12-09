import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { Button } from '../button/Button'
import { Inbox, Search, FileX, AlertCircle, Plus } from 'lucide-react'
import { useLocale } from '../../locale'

export type EmptyStateVariant = 'default' | 'search' | 'error' | 'no-data'

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Variant */
  variant?: EmptyStateVariant
  /** Icon to display */
  icon?: ReactNode
  /** Title text */
  title?: ReactNode
  /** Description text */
  description?: ReactNode
  /** Action button or element */
  action?: ReactNode
  /** Size */
  size?: 'sm' | 'md' | 'lg'
  /**
   * Heading level of the `title` element (visual style is unchanged).
   * Defaults to 3; set to match the document outline — e.g. `2` when the
   * empty state sits directly under a PageHeader's `h1`.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

const variantIcons: Record<EmptyStateVariant, typeof Inbox> = {
  default: Inbox,
  search: Search,
  error: AlertCircle,
  'no-data': FileX,
}

const sizeStyles = {
  sm: {
    container: 'py-8',
    icon: 'h-8 w-8',
    title: 'text-base',
    description: 'text-sm',
  },
  md: {
    container: 'py-12',
    icon: 'h-12 w-12',
    title: 'text-lg',
    description: 'text-sm',
  },
  lg: {
    container: 'py-16',
    icon: 'h-16 w-16',
    title: 'text-xl',
    description: 'text-base',
  },
}

/** Placeholder display for empty views with an icon, message, and optional action. */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      className,
      variant = 'default',
      icon,
      title,
      description,
      action,
      size = 'md',
      headingLevel = 3,
      ...props
    },
    ref
  ) => {
    const IconComponent = variantIcons[variant]
    const styles = sizeStyles[size]
    const Heading = `h${headingLevel}` as const

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center text-center',
          styles.container,
          className
        )}
        {...props}
      >
        <div className="text-muted-foreground mb-4">
          {icon || <IconComponent className={styles.icon} />}
        </div>
        {title && (
          <Heading className={cn('text-foreground font-semibold', styles.title)}>{title}</Heading>
        )}
        {description && (
          <p className={cn('text-muted-foreground mt-1 max-w-sm', styles.description)}>
            {description}
          </p>
        )}
        {action && <div className="mt-4">{action}</div>}
      </div>
    )
  }
)

EmptyState.displayName = 'EmptyState'

// Pre-configured empty states
export interface EmptyStatePresetProps extends Omit<
  EmptyStateProps,
  'variant' | 'title' | 'description' | 'icon'
> {
  /** Custom title (overrides preset) */
  title?: ReactNode
  /** Custom description (overrides preset) */
  description?: ReactNode
}

/** Preset empty state for search queries that returned no results. */
export const NoResults = forwardRef<HTMLDivElement, EmptyStatePresetProps>(
  ({ title, description, ...props }, ref) => {
    const locale = useLocale()
    return (
      <EmptyState
        ref={ref}
        variant="search"
        title={title ?? locale.emptyState.noResultsTitle}
        description={description ?? locale.emptyState.noResultsDescription}
        {...props}
      />
    )
  }
)

NoResults.displayName = 'NoResults'

/** Preset empty state prompting the user to create their first item. */
export const NoData = forwardRef<HTMLDivElement, EmptyStatePresetProps>(
  ({ title, description, ...props }, ref) => {
    const locale = useLocale()
    return (
      <EmptyState
        ref={ref}
        variant="no-data"
        title={title ?? locale.emptyState.noDataTitle}
        description={description ?? locale.emptyState.noDataDescription}
        icon={<Plus className="h-12 w-12" />}
        {...props}
      />
    )
  }
)

NoData.displayName = 'NoData'

export interface ErrorStateProps extends EmptyStatePresetProps {
  /** Callback fired when the retry button is clicked. When provided, a retry button is rendered automatically. */
  onRetry?: () => void
  /** Label for the retry button */
  retryLabel?: string
}

/** Preset empty state indicating a data loading error occurred. */
export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  ({ title, description, onRetry, retryLabel, action, ...props }, ref) => {
    const locale = useLocale()
    return (
      <EmptyState
        ref={ref}
        variant="error"
        title={title ?? locale.emptyState.errorTitle}
        description={description ?? locale.emptyState.errorDescription}
        action={
          action ??
          (onRetry ? (
            <Button variant="outline" size="sm" onClick={onRetry}>
              {retryLabel ?? locale.emptyState.retryLabel}
            </Button>
          ) : undefined)
        }
        {...props}
      />
    )
  }
)

ErrorState.displayName = 'ErrorState'
