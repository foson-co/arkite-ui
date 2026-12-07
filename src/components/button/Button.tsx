import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { warnDeprecated } from '../../utils/deprecate'
import { focusRing } from '../../utils/focus'
import { linkText } from '../../utils/link-text'
import { Spinner } from '../spinner/Spinner'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  /** @deprecated use `'primary'` (or omit `variant`) instead — removed in v1.0. Looks and behaves exactly like `'primary'` since v0.25.0. */
  | 'gradient'
  | 'link'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button style variant */
  variant?: ButtonVariant
  /** Button size */
  size?: ButtonSize
  /** Show loading spinner */
  loading?: boolean
  /** Icon to show before text */
  leftIcon?: ReactNode
  /** Icon to show after text */
  rightIcon?: ReactNode
  /** Full width button */
  fullWidth?: boolean
}

const primaryStyles = 'bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm'

const variantStyles: Record<ButtonVariant, string> = {
  primary: primaryStyles,
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
  outline:
    'border border-input bg-background hover:bg-secondary-hover hover:text-secondary-foreground',
  ghost: 'hover:bg-secondary-hover hover:text-secondary-foreground',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive-hover shadow-sm',
  // Deprecated (#9): the hard-coded violet gradient ignored the theme and its
  // faded hover dropped white text below AA. Now exactly the primary button.
  gradient: primaryStyles,
  // Inline text link *appearance* with button semantics — for actions styled
  // as links (e.g. inside table cells). For real navigation use an <a>.
  link: linkText,
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-md',
  md: 'h-10 px-4 text-sm rounded-md',
  lg: 'h-12 px-6 text-base rounded-lg',
  icon: 'h-10 w-10 rounded-md',
}

/** General-purpose button with multiple style variants, sizes, loading state, and icon slots. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      fullWidth = false,
      children,
      ...props
    },
    ref
  ) => {
    if (variant === 'gradient') {
      warnDeprecated('Button', 'variant="gradient"', 'variant="primary"')
    }
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center gap-2',
          'font-medium transition duration-200',
          focusRing,
          'disabled:pointer-events-none disabled:opacity-50',
          // Variant styles
          variantStyles[variant],
          // Size styles
          sizeStyles[size],
          // Link variant keeps the size's text scale but no box dimensions
          variant === 'link' && 'h-auto rounded-none p-0',
          // Full width
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading ? (
          <>
            <Spinner size="sm" className="shrink-0" />
            <span>{children}</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'
