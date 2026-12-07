import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from 'react'
import { cn } from '../../utils/cn'
import { focusRing, focusRingTight, focusRingWithinTight } from '../../utils/focus'
import { invalidAttr, mergeDescribedBy } from '../../utils/field-a11y'
import { useLocale } from '../../locale'

export type ColorPickerSize = 'sm' | 'md' | 'lg'

export interface ColorPickerProps {
  /**
   * Current hex color value (e.g. "#ff0000") for controlled usage.
   * Provide either `value` (controlled) or `defaultValue` (uncontrolled);
   * when neither is given the picker starts at `#000000`.
   */
  value?: string
  /** Initial hex color value for uncontrolled usage */
  defaultValue?: string
  /** Callback fired when the color changes */
  onChange?: (color: string) => void
  /** Whether the picker is disabled */
  disabled?: boolean
  /** Size variant */
  size?: ColorPickerSize
  /** Error state */
  error?: boolean
  /** Error message */
  errorMessage?: string
  /** Additional class name for the root element */
  className?: string
  /** Optional preset color swatches */
  presets?: string[]
}

const sizeConfig: Record<
  ColorPickerSize,
  { swatch: string; input: string; text: string; preset: string }
> = {
  sm: {
    swatch: 'h-8 w-8',
    input: 'h-8 px-3 text-xs',
    text: 'text-xs',
    preset: 'h-5 w-5',
  },
  md: {
    swatch: 'h-10 w-10',
    input: 'h-10 px-3 text-sm',
    text: 'text-sm',
    preset: 'h-6 w-6',
  },
  lg: {
    swatch: 'h-12 w-12',
    input: 'h-12 px-4 text-base',
    text: 'text-base',
    preset: 'h-7 w-7',
  },
}

/** Normalize a hex string: ensure # prefix and lowercase. */
function normalizeHex(raw: string): string {
  let hex = raw.trim().toLowerCase()
  if (!hex.startsWith('#')) hex = `#${hex}`
  return hex
}

/** Validate a hex color string (# + 3 or 6 hex chars). */
function isValidHex(hex: string): boolean {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)
}

/** Expand shorthand hex (#abc -> #aabbcc) for the native color input. */
function expandHex(hex: string): string {
  if (/^#[0-9a-f]{3}$/i.test(hex)) {
    const [, r, g, b] = hex
    return `#${r}${r}${g}${g}${b}${b}`
  }
  return hex
}

/**
 * Color picker with a clickable swatch, native color input, hex text input,
 * and optional preset color swatches.
 */
export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      disabled = false,
      size = 'md',
      error = false,
      errorMessage,
      className,
      presets,
    },
    ref
  ) => {
    const locale = useLocale()
    const nativeInputRef = useRef<HTMLInputElement>(null)
    const cfg = sizeConfig[size]
    const errorId = useId()
    const describedBy = mergeDescribedBy(errorMessage && errorId)

    const isControlled = value !== undefined
    const [internalValue, setInternalValue] = useState(defaultValue ?? '#000000')
    const currentValue = isControlled ? value : internalValue

    const setValue = useCallback(
      (color: string) => {
        if (!isControlled) setInternalValue(color)
        onChange?.(color)
      },
      [isControlled, onChange]
    )

    const openNativePicker = useCallback(
      (e: MouseEvent) => {
        e.preventDefault()
        if (disabled) return
        nativeInputRef.current?.click()
      },
      [disabled]
    )

    const handleNativeChange = useCallback(
      (e: ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value.toLowerCase())
      },
      [setValue]
    )

    const handleHexInput = useCallback(
      (e: ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value
        const normalized = normalizeHex(raw)

        // Always reflect what the user typed (normalized)
        if (isValidHex(normalized)) {
          setValue(normalized)
        }
      },
      [setValue]
    )

    const handleHexBlur = useCallback(() => {
      // On blur, ensure we have a valid value; if current text is invalid, reset
      const normalized = normalizeHex(currentValue)
      if (isValidHex(normalized) && normalized !== currentValue) {
        setValue(normalized)
      }
    }, [currentValue, setValue])

    const handlePresetClick = useCallback(
      (color: string) => {
        if (disabled) return
        setValue(normalizeHex(color))
      },
      [disabled, setValue]
    )

    // Display value without # in the text input
    const displayHex = currentValue.startsWith('#') ? currentValue.slice(1) : currentValue

    return (
      <div ref={ref} className={cn('inline-flex flex-col gap-2', className)}>
        <div className="inline-flex items-center gap-2">
          {/* Color swatch — opens native picker on click */}
          <button
            type="button"
            disabled={disabled}
            onClick={openNativePicker}
            className={cn(
              'shrink-0 rounded-md border transition-colors duration-200',
              focusRingTight,
              'disabled:cursor-not-allowed disabled:opacity-50',
              error ? 'border-destructive' : 'border-input',
              cfg.swatch
            )}
            style={{
              backgroundColor: isValidHex(currentValue) ? expandHex(currentValue) : undefined,
            }}
            aria-label={locale.colorPicker.pickColor}
            aria-describedby={describedBy}
          />

          {/* Hidden native color input */}
          <input
            ref={nativeInputRef}
            type="color"
            value={isValidHex(currentValue) ? expandHex(currentValue) : '#000000'}
            onChange={handleNativeChange}
            disabled={disabled}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />

          {/* Hex text input */}
          <div
            className={cn(
              'bg-background inline-flex items-center rounded-md border',
              'transition-colors duration-200',
              focusRingWithinTight,
              error ? 'border-destructive' : 'border-input',
              disabled && 'cursor-not-allowed opacity-50'
            )}
          >
            <span className={cn('text-muted-foreground pl-3 font-mono select-none', cfg.text)}>
              #
            </span>
            <input
              type="text"
              value={displayHex}
              onChange={handleHexInput}
              onBlur={handleHexBlur}
              disabled={disabled}
              maxLength={6}
              spellCheck={false}
              autoComplete="off"
              className={cn(
                'w-[6.5ch] border-0 bg-transparent font-mono uppercase',
                'placeholder:text-muted-foreground',
                'focus:outline-none',
                'disabled:cursor-not-allowed',
                cfg.input,
                'pl-0'
              )}
              aria-label={locale.colorPicker.hexValue}
              aria-invalid={invalidAttr(error)}
              aria-describedby={describedBy}
            />
          </div>
        </div>

        {/* Preset swatches */}
        {presets && presets.length > 0 && (
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={locale.colorPicker.presetColors}
          >
            {presets.map((color) => {
              const normalized = normalizeHex(color)
              const isActive =
                normalizeHex(currentValue) === normalized ||
                expandHex(normalizeHex(currentValue)) === expandHex(normalized)

              return (
                <button
                  key={color}
                  type="button"
                  disabled={disabled}
                  onClick={() => handlePresetClick(color)}
                  className={cn(
                    // The transition leaves the outline out: on the selected
                    // swatch it changes color and offset when focus arrives,
                    // and a focus frame must not fade in.
                    'rounded-full border transition-[border-color,box-shadow,opacity] duration-150',
                    focusRing,
                    'hover:ring-primary hover:ring-2 hover:ring-offset-1',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    // Selected is a `primary` frame, 1px clear of the swatch;
                    // the `ring` color is for keyboard focus only, and the
                    // focus frame takes over while the swatch has it.
                    isActive
                      ? 'border-primary outline-primary outline-2 outline-offset-1'
                      : 'border-input',
                    cfg.preset
                  )}
                  style={{
                    backgroundColor: isValidHex(normalized) ? expandHex(normalized) : undefined,
                  }}
                  aria-label={locale.colorPicker.selectColor(normalized)}
                />
              )
            })}
          </div>
        )}

        {errorMessage && (
          <p id={errorId} className="text-destructive text-xs">
            {errorMessage}
          </p>
        )}
      </div>
    )
  }
)

ColorPicker.displayName = 'ColorPicker'
