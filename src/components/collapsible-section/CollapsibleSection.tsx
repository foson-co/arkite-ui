import {
  forwardRef,
  useCallback,
  useId,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../utils/cn'
import { focusRingInset } from '../../utils/focus'

export interface CollapsibleSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Section title displayed in the header */
  title: ReactNode
  /** Content to show/hide when toggling */
  children: ReactNode
  /** Whether the section is open by default (uncontrolled mode) */
  defaultOpen?: boolean
  /** Controlled open state */
  open?: boolean
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void
  /**
   * Subtitle text displayed below the title. It is the toggle button's
   * accessible description (`aria-describedby`), not part of its name.
   */
  description?: string
  /** Content rendered on the right side of the header (e.g. badge, counter) */
  rightSlot?: ReactNode
  /** Prevents toggling when true */
  disabled?: boolean
  /**
   * Keep the content mounted while collapsed: it renders from the first
   * render (also with `defaultOpen={false}`) and is `hidden` when collapsed,
   * so state inside it (input values) survives collapsing. Relies on
   * Tailwind preflight's `[hidden] { display: none !important }`.
   */
  keepMounted?: boolean
  /**
   * Wraps the toggle button in an `<hN>` so the section shows up in the
   * document outline (visual style is unchanged). No heading by default;
   * set to match the outline — e.g. `2` directly under a PageHeader's `h1`.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/**
 * Independent collapsible block for form sections, advanced settings, etc.
 *
 * Supports both controlled (`open` / `onOpenChange`) and uncontrolled (`defaultOpen`) modes.
 * Unlike Accordion, each CollapsibleSection operates independently.
 */
export const CollapsibleSection = forwardRef<HTMLDivElement, CollapsibleSectionProps>(
  (
    {
      title,
      children,
      defaultOpen = true,
      open: controlledOpen,
      onOpenChange,
      description,
      rightSlot,
      disabled = false,
      keepMounted = false,
      headingLevel,
      className,
      ...props
    },
    ref
  ) => {
    const isControlled = controlledOpen !== undefined
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen
    // Without `keepMounted` the content unmounts when closed, so
    // `aria-controls` is only set while it is rendered: a reference to a
    // missing element helps no one.
    const contentId = useId()
    const descId = useId()
    const isContentRendered = isOpen || keepMounted

    const handleToggle = useCallback(() => {
      if (disabled) return
      const next = !isOpen
      if (!isControlled) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    }, [disabled, isOpen, isControlled, onOpenChange])

    const button = (
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={isContentRendered ? contentId : undefined}
        aria-describedby={description ? descId : undefined}
        disabled={disabled}
        onClick={handleToggle}
        className={cn(
          'flex min-w-0 flex-1 items-center gap-2 text-left select-none',
          focusRingInset,
          rightSlot ? 'py-4 pr-2 pl-4' : 'p-4',
          !disabled && 'cursor-pointer'
        )}
      >
        <ChevronRight
          className={cn(
            'text-muted-foreground h-4 w-4 shrink-0 transition-transform duration-200',
            isOpen && 'rotate-90'
          )}
        />
        {/* Phrasing content only: the button may sit inside a heading */}
        <span className="block min-w-0 flex-1">
          <span className="text-sm font-medium">{title}</span>
          {/* The name is the title alone; the description reaches the
                  button through aria-describedby, so the visible copy is
                  hidden from the tree to keep it from joining the name */}
          {description && (
            <span
              id={descId}
              aria-hidden="true"
              className="text-muted-foreground mt-0.5 block text-xs"
            >
              {description}
            </span>
          )}
        </span>
      </button>
    )
    const Heading = headingLevel ? (`h${headingLevel}` as const) : null

    return (
      <div
        ref={ref}
        className={cn(
          'bg-card text-card-foreground rounded-lg border',
          disabled && 'opacity-50',
          className
        )}
        {...props}
      >
        <div
          className={cn(
            'flex w-full items-center',
            !disabled && 'hover:bg-muted/50',
            isOpen && 'border-b'
          )}
        >
          {Heading ? <Heading className="flex min-w-0 flex-1">{button}</Heading> : button}
          {rightSlot && <div className="shrink-0 pr-4">{rightSlot}</div>}
        </div>
        {isContentRendered && (
          <div id={contentId} hidden={!isOpen} className="p-4">
            {children}
          </div>
        )}
      </div>
    )
  }
)

CollapsibleSection.displayName = 'CollapsibleSection'
