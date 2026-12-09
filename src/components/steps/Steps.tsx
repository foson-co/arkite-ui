import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { cn } from '../../utils/cn'
import { useLocale } from '../../locale'
import { warnUsage } from '../../utils/deprecate'
import { focusRing } from '../../utils/focus'
import { renderItemAction } from '../../utils/item-action'

export interface StepItem {
  /** Step label */
  label: string
  /** Optional description */
  description?: string
  /** Optional icon (replaces the dot's number, check, warning or ✕ icon) */
  icon?: ReactNode
  /**
   * This step's status. Left out, it follows `currentStep`: steps before it
   * are `complete`, the step at it is `current`, the steps after it
   * `upcoming`.
   */
  status?: StepsStatus
  /** Extra hint shown under the description — what to fix, say. */
  hint?: ReactNode
  /**
   * Makes the step's label a link: `renderLink`'s element when the `Steps`
   * has one, else an `<a>`.
   */
  href?: string
  /**
   * Makes the step's label a button; with `href` and no `renderLink`, it
   * is called when the link is clicked. Not passed to `renderLink`, whose
   * signature has no slot for it — handle the click in the element it returns.
   */
  onClick?: () => void
}

/**
 * A step's state on the progress axis. `warning` and `destructive` are told
 * apart by their dot icon and a screen-reader status text, not by color
 * alone. Issue #25's `pending` is `upcoming`, its `error` is `destructive`.
 */
export type StepsStatus = 'complete' | 'current' | 'upcoming' | 'warning' | 'destructive'

export interface StepsProps extends HTMLAttributes<HTMLOListElement> {
  /** Step definitions */
  steps: StepItem[]
  /** Current step index (0-based) */
  currentStep: number
  /** Orientation */
  orientation?: 'horizontal' | 'vertical'
  /** Size */
  size?: 'sm' | 'md'
  /**
   * Custom link renderer for framework integration (React Router, Next.js),
   * with `Breadcrumb`'s signature. Called for every step that has an `href`
   * with `{ href, children, className, active }` — `active` is true when the
   * step's status is `current`. When it returns one element, the step's
   * `aria-current="step"` (when current, unless already set) and
   * `aria-describedby` are cloned onto it; a Fragment, string or array is
   * rendered as is, and `null` leaves the step without a label.
   */
  renderLink?: (props: {
    href: string
    children: ReactNode
    className?: string
    active?: boolean
  }) => ReactNode
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M11.6 3.7a.7.7 0 0 1 0 1l-5.6 5.6a.7.7 0 0 1-1 0l-2.8-2.8a.7.7 0 1 1 1-1L5.5 8.8l5.1-5.1a.7.7 0 0 1 1 0Z"
        fill="currentColor"
      />
    </svg>
  )
}

function effectiveStatus(step: StepItem, index: number, currentStep: number): StepsStatus {
  if (step.status) return step.status
  return index < currentStep ? 'complete' : index === currentStep ? 'current' : 'upcoming'
}

/** The connector after a step takes that step's color. */
const connectorColor: Record<StepsStatus, string> = {
  complete: 'bg-primary',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  current: 'bg-muted-foreground/20',
  upcoming: 'bg-muted-foreground/20',
}

const actionClassName = cn(focusRing, 'rounded-sm underline underline-offset-4 hover:decoration-2')

/** Multi-step progress indicator with horizontal or vertical orientation. */
export const Steps = forwardRef<HTMLOListElement, StepsProps>(
  (
    {
      steps,
      currentStep,
      orientation = 'horizontal',
      size = 'md',
      renderLink,
      className,
      ...props
    },
    ref
  ) => {
    const locale = useLocale()
    const baseId = useId()
    const isVertical = orientation === 'vertical'

    const statuses = steps.map((step, index) => effectiveStatus(step, index, currentStep))
    if (statuses.filter((s) => s === 'current').length > 1) {
      warnUsage(
        'Steps',
        'multiple-current',
        'more than one step has the status `current`; each is marked `aria-current="step"`. Give at most one step `current`.'
      )
    }

    return (
      <ol
        ref={ref}
        className={cn('flex', isVertical ? 'flex-col gap-0' : 'items-center gap-0', className)}
        {...props}
      >
        {steps.map((step, index) => {
          const status = statuses[index]
          const isLast = index === steps.length - 1
          const dotSize = size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm'
          const isCurrent = status === 'current'
          const statusText =
            status === 'complete' || status === 'warning' || status === 'destructive'
              ? locale.steps[status]
              : undefined

          const interactive = Boolean(step.href || step.onClick)
          const descId = interactive && step.description ? `${baseId}-${index}-desc` : undefined
          const hintId = interactive && step.hint ? `${baseId}-${index}-hint` : undefined

          const labelContent = (
            <>
              {step.label}
              {/* The space is outside the span: a name computation trims each element's text. */}
              {statusText && (
                <>
                  {' '}
                  <span className="sr-only">{statusText}</span>
                </>
              )}
            </>
          )
          const action = renderItemAction({
            href: step.href,
            onClick: step.onClick,
            renderLink,
            className: actionClassName,
            children: labelContent,
            active: isCurrent,
            current: 'step',
            describedBy: [descId, hintId],
          })

          let dotContent: ReactNode = step.icon ?? index + 1
          if (status === 'complete') dotContent = step.icon ?? <CheckIcon />
          else if (status === 'warning')
            dotContent = step.icon ?? <AlertTriangle className="h-3.5 w-3.5" />
          else if (status === 'destructive') dotContent = step.icon ?? <X className="h-3.5 w-3.5" />

          return (
            <li
              key={index}
              aria-current={isCurrent && !interactive ? 'step' : undefined}
              className={cn(
                'flex',
                isVertical ? 'flex-row gap-3' : 'flex-1 flex-col items-center gap-2'
              )}
            >
              <div
                className={cn('flex', isVertical ? 'flex-col items-center' : 'w-full items-center')}
              >
                {/* Dot */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'flex shrink-0 items-center justify-center rounded-full font-medium transition-colors',
                    dotSize,
                    status === 'complete' && 'bg-primary text-primary-foreground',
                    status === 'current' && 'border-primary text-link bg-background border-2',
                    status === 'upcoming' &&
                      'border-muted-foreground/30 text-muted-foreground bg-background border-2',
                    status === 'warning' && 'bg-warning text-warning-foreground',
                    status === 'destructive' && 'bg-destructive text-destructive-foreground'
                  )}
                >
                  {dotContent}
                </div>

                {/* Connector line */}
                {!isLast && (
                  <div
                    className={cn(
                      'transition-colors',
                      isVertical ? 'mx-auto my-1 min-h-[24px] w-0.5 flex-1' : 'mx-2 h-0.5 flex-1',
                      connectorColor[status]
                    )}
                  />
                )}
              </div>

              {/* Label */}
              <div className={cn(isVertical ? 'pt-0.5 pb-4' : 'text-center')}>
                <p
                  className={cn(
                    'text-sm leading-tight font-medium',
                    status === 'upcoming' && 'text-muted-foreground'
                  )}
                >
                  {action ?? labelContent}
                </p>
                {step.description && (
                  <p id={descId} className="text-muted-foreground mt-0.5 text-xs">
                    {step.description}
                  </p>
                )}
                {step.hint && (
                  <p id={hintId} className="text-muted-foreground mt-0.5 text-xs">
                    {step.hint}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    )
  }
)

Steps.displayName = 'Steps'
