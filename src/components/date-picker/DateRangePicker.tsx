import {
  forwardRef,
  useState,
  useRef,
  useEffect,
  useCallback,
  useContext,
  useId,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { cn } from '../../utils/cn'
import { focusRing, focusRingTight } from '../../utils/focus'
import { invalidAttr, mergeDescribedBy } from '../../utils/field-a11y'
import { labelText } from '../../utils/label-text'
import { resolveTriggerNaming, type PopupNaming } from '../../utils/trigger-naming'
import { useHasLabel } from '../../utils/use-has-label'
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect'
import { linkText } from '../../utils/link-text'
import { useLocale } from '../../locale'
import { warnUsage } from '../../utils/deprecate'
import { FilterToolbarContext } from '../filter-bar/FilterBar'
import { toDayKey, useGridKeyboard } from '../calendar/use-grid-keyboard'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react'

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay()
}

function formatDate(date: Date, format: string): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return format.replace('yyyy', String(year)).replace('MM', month).replace('dd', day)
}

function parseDate(dateStr: string, format: string): Date | null {
  const yearMatch = format.indexOf('yyyy')
  const monthMatch = format.indexOf('MM')
  const dayMatch = format.indexOf('dd')

  if (yearMatch === -1 || monthMatch === -1 || dayMatch === -1) return null

  const year = parseInt(dateStr.slice(yearMatch, yearMatch + 4))
  const month = parseInt(dateStr.slice(monthMatch, monthMatch + 2)) - 1
  const day = parseInt(dateStr.slice(dayMatch, dayMatch + 2))

  if (isNaN(year) || isNaN(month) || isNaN(day)) return null

  return new Date(year, month, day)
}

function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

// The field the open calendar is editing. It is drawn like the focus frame of
// a text field (`focusRingTight`) but follows state, not `:focus-visible`: the
// frame stays on the field while focus is on a day in the calendar.
const ACTIVE_FIELD_FRAME = 'outline-ring outline-2 outline-offset-0'

export type DateRangePickerSize = 'sm' | 'md' | 'lg'
export type DateRangePickerVariant = 'input' | 'calendar' | 'single-input'

export interface DateRangeValue {
  start: Date | null
  end: Date | null
}

export interface DateRangePickerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Selected range (controlled). Takes precedence over `startDate`/`endDate`. */
  value?: DateRangeValue
  /** Initial range for uncontrolled usage */
  defaultValue?: DateRangeValue
  /** Called with the full range whenever either date changes */
  onChange?: (range: DateRangeValue) => void
  /** Selected start date */
  startDate?: Date | null
  /** Selected end date */
  endDate?: Date | null
  /** Called when the start date changes */
  onStartChange?: (date: Date | null) => void
  /** Called when the end date changes */
  onEndChange?: (date: Date | null) => void
  /** Called when the clear button is clicked, resetting both dates */
  onClear?: () => void
  /** Controlled open state of the calendar dropdown */
  open?: boolean
  /** Initial open state of the calendar dropdown for uncontrolled usage */
  defaultOpen?: boolean
  /** Called when the calendar dropdown opens or closes */
  onOpenChange?: (open: boolean) => void
  /** Label for the start date input */
  startLabel?: string
  /** Label for the end date input */
  endLabel?: string
  /**
   * Where the field labels go.
   *
   * - `'top'` (default) — stacked above each input. Adds a line above the
   *   control, so in a `FilterBar` it pushes the inputs out of alignment with
   *   the single-line controls beside them.
   * - `'inside'` — the label becomes the input's placeholder, keeping the whole
   *   control on one line. The expected format moves to the input's `title`.
   * - `'none'` — no visible label; the placeholder stays the date format.
   *
   * All three keep the label as the input's accessible name.
   */
  labelPlacement?: 'top' | 'inside' | 'none'
  /** Date display format */
  format?: string
  /** Minimum selectable date */
  minDate?: Date
  /** Maximum selectable date */
  maxDate?: Date
  /** Disabled state for both inputs */
  disabled?: boolean
  /** Error state for both inputs */
  error?: boolean
  /** Error message */
  errorMessage?: string
  /** Size variant */
  size?: DateRangePickerSize
  /** 'input' shows two text inputs (default). 'calendar' shows a trigger button. 'single-input' lets users type a range or select it in the same dual-month calendar used by 'calendar'. */
  variant?: DateRangePickerVariant
  /** Allow entering just one endpoint in the single input, using the range separator. */
  allowOpenEnded?: boolean
  /** Placeholder for the single input. Defaults to the supplied date format twice. */
  placeholder?: string
  /** Show an inline clear button in the single input. Defaults to true. */
  clearable?: boolean
  /** Months visible in the single input's popup. Defaults to 2. */
  calendarMonths?: 1 | 2
  /** Open the calendar when the single-input textbox is clicked. Defaults to false. */
  openOnInputClick?: boolean
}

const inputSizeStyles: Record<DateRangePickerSize, string> = {
  sm: 'h-8 px-3 pr-8 text-xs',
  md: 'h-10 px-3 pr-10 text-sm',
  lg: 'h-12 px-4 pr-12 text-base',
}

const iconSizeStyles: Record<DateRangePickerSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
}

const labelSizeStyles: Record<DateRangePickerSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
}

const triggerSizeStyles: Record<DateRangePickerSize, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-3 text-sm',
  lg: 'h-12 px-4 text-base',
}

type ActiveField = 'start' | 'end' | null

/**
 * A date range picker with two side-by-side date inputs (start and end),
 * shared calendar dropdowns, and a clear button to reset both values.
 *
 * When `variant="calendar"`, renders a single trigger button that opens
 * a dual-month calendar popover for visual range selection.
 *
 * The start date constrains the end date — the end date cannot be set
 * earlier than the start date.
 */
export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
  (
    {
      className,
      value,
      defaultValue,
      onChange,
      startDate,
      endDate,
      onStartChange,
      onEndChange,
      onClear,
      open: openProp,
      defaultOpen,
      onOpenChange,
      startLabel,
      endLabel,
      labelPlacement = 'top',
      format = 'yyyy-MM-dd',
      minDate,
      maxDate,
      disabled,
      error,
      errorMessage,
      size = 'md',
      variant = 'input',
      allowOpenEnded = false,
      placeholder,
      clearable = true,
      calendarMonths = 2,
      openOnInputClick = false,
      ...props
    },
    ref
  ) => {
    const locale = useLocale()
    const singleInput = variant === 'single-input'
    const fieldId = useId()
    const errorId = `${fieldId}-error`
    // Popup naming and trigger state (a11y-remaining Design 3.6). Both
    // variants' popups are non-modal dialogs; every trigger says which popup
    // it opens and whether it is open.
    const popoverId = `${fieldId}-calendar`
    const monthLabelId = `${fieldId}-month`
    const startNameId = `${fieldId}-start-name`
    const endNameId = `${fieldId}-end-name`
    const startBtnId = `${fieldId}-start-btn`
    const endBtnId = `${fieldId}-end-btn`
    const ariaInvalid = invalidAttr(error)
    const ariaDescribedBy = mergeDescribedBy(errorMessage && errorId)
    // Composition guard: a stacked label makes this control two lines tall, so
    // in a toolbar its inputs sit below the single-line controls beside them.
    const inToolbar = useContext(FilterToolbarContext)
    if (inToolbar && variant === 'input' && labelPlacement === 'top') {
      warnUsage(
        'DateRangePicker',
        'stacked-label-in-toolbar',
        'rendered inside a FilterBar with `labelPlacement="top"` — the stacked label adds a line, leaving the inputs out of alignment with the single-line controls next to them. Use `labelPlacement="inside"` (label becomes the placeholder) or `"none"`.'
      )
    }
    const resolvedStartLabel = startLabel ?? locale.dateRangePicker.startLabel
    const resolvedEndLabel = endLabel ?? locale.dateRangePicker.endLabel
    const [internalRange, setInternalRange] = useState<DateRangeValue>(
      () => defaultValue ?? { start: null, end: null }
    )
    // `value` (range object) wins over the legacy startDate/endDate pair,
    // which in turn wins over the internal uncontrolled state.
    const currentStart =
      value !== undefined ? value.start : startDate !== undefined ? startDate : internalRange.start
    const currentEnd =
      value !== undefined ? value.end : endDate !== undefined ? endDate : internalRange.end
    const [rangeDraft, setRangeDraft] = useState<string | null>(null)
    const [rangeInvalid, setRangeInvalid] = useState(false)
    const rangeInputRef = useRef<HTMLInputElement>(null)
    const formattedStart = currentStart ? formatDate(currentStart, format) : ''
    const formattedEnd = currentEnd ? formatDate(currentEnd, format) : ''
    const rangeText = formattedStart || formattedEnd ? `${formattedStart} – ${formattedEnd}` : ''
    const showRangeClear = singleInput && clearable && !disabled && !!(rangeDraft ?? rangeText)

    useEffect(() => {
      setRangeDraft(null)
      setRangeInvalid(false)
    }, [rangeText, format])

    const [activeField, setActiveFieldRaw] = useState<ActiveField>(
      defaultOpen && variant === 'input' ? 'start' : null
    )
    const [startInputValue, setStartInputValue] = useState(
      currentStart ? formatDate(currentStart, format) : ''
    )
    const [endInputValue, setEndInputValue] = useState(
      currentEnd ? formatDate(currentEnd, format) : ''
    )
    const [viewDate, setViewDate] = useState(currentStart || currentEnd || new Date())
    const containerRef = useRef<HTMLDivElement>(null)
    // Calendar variant: an id alone names the trigger after its <label> only
    // if one exists (round-01 F1); known after mount, so SSR and hydration
    // agree. Stays false for the input variant (no trigger).
    const calendarTriggerRef = useRef<HTMLButtonElement>(null)
    const calendarTriggerHasLabel = useHasLabel(calendarTriggerRef)

    // Which field the input-variant dropdown targets; a controlled `open`
    // prop overrides whether the dropdown shows at all.
    const effectiveActiveField: ActiveField = singleInput
      ? null
      : openProp === undefined
        ? activeField
        : openProp
          ? (activeField ?? 'start')
          : null

    const setActiveField = useCallback(
      (field: ActiveField) => {
        setActiveFieldRaw(field)
        const wasOpen = effectiveActiveField !== null
        const willOpen = field !== null
        if (wasOpen !== willOpen) onOpenChange?.(willOpen)
      },
      [effectiveActiveField, onOpenChange]
    )

    // Calendar variant state
    const [internalCalendarOpen, setInternalCalendarOpen] = useState(defaultOpen ?? false)
    const calendarOpen = openProp ?? internalCalendarOpen
    const setCalendarOpen = useCallback(
      (next: boolean) => {
        setInternalCalendarOpen(next)
        if (next !== calendarOpen) onOpenChange?.(next)
      },
      [calendarOpen, onOpenChange]
    )
    const [calendarViewDate, setCalendarViewDate] = useState(currentStart || new Date())
    const [calendarSelectionPhase, setCalendarSelectionPhase] = useState<'start' | 'end'>('start')
    const [calendarPendingStart, setCalendarPendingStart] = useState<Date | null>(null)
    const [calendarHoverDate, setCalendarHoverDate] = useState<Date | null>(null)

    // Calendar variant popup name (popup-name-portal-ssr Design 3.1): the
    // trigger's <label> text, read when the popup opens, before paint, as
    // Combobox does. Empty on the server and during hydration, so both render
    // the same DOM; the isomorphic helper keeps SSR free of the useLayoutEffect
    // warning. Hooks run for both variants; only the calendar trigger sets the
    // ref, and labelText(null) is ''.
    const calendarAriaLabel = props['aria-label']
    const calendarAriaLabelledBy = props['aria-labelledby']
    const [calendarLabelText, setCalendarLabelText] = useState('')
    useIsomorphicLayoutEffect(() => {
      if (variant === 'input' || !calendarOpen) return
      if (calendarAriaLabelledBy?.trim() || calendarAriaLabel?.trim()) return
      setCalendarLabelText(labelText(rangeInputRef.current ?? calendarTriggerRef.current))
    }, [variant, calendarOpen, calendarAriaLabelledBy, calendarAriaLabel])

    // Sync start input value with the current value
    useEffect(() => {
      if (currentStart) {
        setStartInputValue(formatDate(currentStart, format))
      } else {
        setStartInputValue('')
      }
    }, [currentStart, format])

    // Sync end input value with the current value
    useEffect(() => {
      if (currentEnd) {
        setEndInputValue(formatDate(currentEnd, format))
      } else {
        setEndInputValue('')
      }
    }, [currentEnd, format])

    // Update viewDate when the active field or dates change (input variant)
    useEffect(() => {
      if (effectiveActiveField === 'start' && currentStart) {
        setViewDate(currentStart)
      } else if (effectiveActiveField === 'end' && currentEnd) {
        setViewDate(currentEnd)
      }
    }, [effectiveActiveField, currentStart, currentEnd])

    // Close on click outside
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          if (effectiveActiveField !== null) setActiveField(null)
          if (calendarOpen) setCalendarOpen(false)
        }
      }

      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [effectiveActiveField, setActiveField, calendarOpen, setCalendarOpen])

    /**
     * Apply a partial range update: keeps the internal state in sync for
     * uncontrolled usage and fires the legacy per-field callbacks alongside
     * the range-level `onChange`.
     */
    const updateRange = (next: { start?: Date | null; end?: Date | null }) => {
      const nextRange: DateRangeValue = {
        start: next.start !== undefined ? next.start : (currentStart ?? null),
        end: next.end !== undefined ? next.end : (currentEnd ?? null),
      }
      if (singleInput) {
        setRangeDraft(null)
        setRangeInvalid(false)
      }
      setInternalRange(nextRange)
      if (next.start !== undefined) onStartChange?.(nextRange.start)
      if (next.end !== undefined) onEndChange?.(nextRange.end)
      onChange?.(nextRange)
    }

    const isDateDisabled = useCallback(
      (date: Date, field: ActiveField): boolean => {
        const d = stripTime(date)
        if (minDate && d < stripTime(minDate)) return true
        if (maxDate && d > stripTime(maxDate)) return true
        // End date cannot be before start date
        if (field === 'end' && currentStart && d < stripTime(currentStart)) return true
        return false
      },
      [minDate, maxDate, currentStart]
    )

    const commitRangeInput = () => {
      if (disabled || rangeDraft === null) return
      const text = rangeDraft.trim()
      if (!text) {
        updateRange({ start: null, end: null })
        return
      }

      // Look for the separator at the end of the first date, or at the
      // beginning for an end-only range. Date literals can contain hyphens.
      const endOnly = text.match(/^[-–—~]\s+(.+)$/)
      const startText = endOnly ? '' : text.slice(0, format.length)
      const separator = text.slice(format.length).match(/^\s*[-–—~]\s*(.*)$/)
      const endText = endOnly?.[1] ?? separator?.[1] ?? ''
      const start = startText ? parseDate(startText, format) : null
      const end = endText ? parseDate(endText, format) : null
      if (
        (!endOnly && !separator) ||
        (!start && !end) ||
        (!allowOpenEnded && (!start || !end)) ||
        (startText && (!start || formatDate(start, format) !== startText)) ||
        (endText && (!end || formatDate(end, format) !== endText)) ||
        (start && isDateDisabled(start, 'start')) ||
        (end && isDateDisabled(end, 'start')) ||
        (start && end && end < start)
      ) {
        setRangeInvalid(true)
        return
      }
      updateRange({ start, end })
      const firstDate = start ?? end
      if (firstDate) setCalendarViewDate(firstDate)
      setCalendarSelectionPhase('start')
      setCalendarPendingStart(null)
      setCalendarHoverDate(null)
    }

    const handleRangeKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
      if (event.key === 'Enter' && event.target === rangeInputRef.current && rangeDraft !== null) {
        event.preventDefault()
        commitRangeInput()
      }
      if (event.key === 'Escape' && (calendarOpen || rangeDraft !== null)) {
        event.preventDefault()
        event.stopPropagation()
        setRangeDraft(null)
        setRangeInvalid(false)
        if (calendarOpen) {
          setCalendarOpen(false)
          rangeInputRef.current?.focus()
        }
      }
    }

    // --- Input variant handlers ---

    const handleStartInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value
      setStartInputValue(val)

      const parsed = parseDate(val, format)
      if (parsed && !isNaN(parsed.getTime()) && !isDateDisabled(parsed, 'start')) {
        // If end date is now before start, clear it
        const clearEnd = currentEnd && stripTime(currentEnd) < stripTime(parsed)
        updateRange(clearEnd ? { start: parsed, end: null } : { start: parsed })
        setViewDate(parsed)
      }
    }

    const handleEndInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value
      setEndInputValue(val)

      const parsed = parseDate(val, format)
      if (parsed && !isNaN(parsed.getTime()) && !isDateDisabled(parsed, 'end')) {
        updateRange({ end: parsed })
        setViewDate(parsed)
      }
    }

    const handleDateSelect = (day: number) => {
      const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day)

      if (effectiveActiveField === 'start') {
        if (!isDateDisabled(newDate, 'start')) {
          // If end date is now before the new start, clear it
          const clearEnd = currentEnd && stripTime(currentEnd) < stripTime(newDate)
          updateRange(clearEnd ? { start: newDate, end: null } : { start: newDate })
          setActiveField('end')
        }
      } else if (effectiveActiveField === 'end') {
        if (!isDateDisabled(newDate, 'end')) {
          updateRange({ end: newDate })
          setActiveField(null)
        }
      }
    }

    const handlePrevMonth = () => {
      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
    }

    const handleNextMonth = () => {
      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
    }

    const handleClear = () => {
      updateRange({ start: null, end: null })
      onClear?.()
    }

    const hasDates = currentStart || currentEnd

    const renderCalendar = () => {
      const year = viewDate.getFullYear()
      const month = viewDate.getMonth()
      const daysInMonth = getDaysInMonth(year, month)
      const firstDay = getFirstDayOfMonth(year, month)
      const today = new Date()

      const days: (number | null)[] = []

      for (let i = 0; i < firstDay; i++) {
        days.push(null)
      }

      for (let i = 1; i <= daysInMonth; i++) {
        days.push(i)
      }

      return (
        <div className="w-64 p-3">
          {/* Header */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={locale.calendar.previousMonth}
              className={cn('hover:bg-muted rounded-sm p-1', focusRing)}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span id={monthLabelId} className="text-sm font-medium">
              {new Date(year, month).toLocaleDateString(locale.dateLocale, {
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={locale.calendar.nextMonth}
              className={cn('hover:bg-muted rounded-sm p-1', focusRing)}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Day names */}
          <div className="mb-2 grid grid-cols-7 gap-1">
            {locale.calendar.weekdaysShort.map((day) => (
              <div
                key={day}
                className="text-muted-foreground flex h-8 items-center justify-center text-xs"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => {
              if (day === null) {
                return <div key={index} className="h-8" />
              }

              const date = new Date(year, month, day)
              const dateStr = date.toDateString()
              const isDisabledDay = isDateDisabled(date, effectiveActiveField)
              const isStartSelected = currentStart?.toDateString() === dateStr
              const isEndSelected = currentEnd?.toDateString() === dateStr
              const isSelected = isStartSelected || isEndSelected
              const isInRange =
                currentStart &&
                currentEnd &&
                stripTime(date) > stripTime(currentStart) &&
                stripTime(date) < stripTime(currentEnd)
              const isToday = today.toDateString() === dateStr

              return (
                <button
                  key={index}
                  type="button"
                  disabled={isDisabledDay}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => handleDateSelect(day)}
                  className={cn(
                    'h-8 w-8 rounded-md text-sm transition-colors',
                    'hover:bg-muted',
                    focusRingTight,
                    isSelected && 'bg-primary text-primary-foreground hover:bg-primary',
                    isInRange && 'bg-primary/10',
                    isToday && !isSelected && 'border-primary text-link border font-medium',
                    isDisabledDay && 'cursor-not-allowed opacity-50 hover:bg-transparent'
                  )}
                >
                  {day}
                </button>
              )
            })}
          </div>

          {/* Today button */}
          <div className="mt-3 border-t pt-3">
            <button
              type="button"
              onClick={() => {
                const today = new Date()
                if (!isDateDisabled(today, effectiveActiveField)) {
                  handleDateSelect(today.getDate())
                  setViewDate(today)
                }
              }}
              className={cn(linkText, 'w-full text-sm', focusRing)}
            >
              {locale.datePicker.today}
            </button>
          </div>
        </div>
      )
    }

    // --- Calendar variant handlers ---

    const isCalendarDateDisabled = useCallback(
      (date: Date): boolean => {
        const d = stripTime(date)
        if (minDate && d < stripTime(minDate)) return true
        if (maxDate && d > stripTime(maxDate)) return true
        // When selecting end date, cannot be before pending start
        if (
          calendarSelectionPhase === 'end' &&
          calendarPendingStart &&
          d < stripTime(calendarPendingStart)
        )
          return true
        return false
      },
      [minDate, maxDate, calendarSelectionPhase, calendarPendingStart]
    )

    const { focusDay, handleDayKeyDown } = useGridKeyboard({
      containerRef,
      currentMonth: calendarViewDate,
      onNavigateToMonth: setCalendarViewDate,
      visibleMonthCount: calendarMonths,
      isDateDisabled: isCalendarDateDisabled,
    })

    const openCalendar = (focusCalendar: boolean) => {
      if (disabled || calendarOpen) return
      setCalendarSelectionPhase('start')
      setCalendarPendingStart(null)
      setCalendarHoverDate(null)
      let firstDate = currentStart ?? (singleInput ? currentEnd : null) ?? new Date()
      if (singleInput) {
        if (minDate && stripTime(firstDate) < stripTime(minDate)) firstDate = minDate
        if (maxDate && stripTime(firstDate) > stripTime(maxDate)) firstDate = maxDate
        if (focusCalendar) focusDay(firstDate)
      }
      setCalendarViewDate(firstDate)
      setCalendarOpen(true)
    }

    const handleCalendarToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return
      if (calendarOpen) setCalendarOpen(false)
      else openCalendar(event.detail === 0)
    }

    const handleCalendarDateSelect = (date: Date) => {
      if (isCalendarDateDisabled(date)) return

      if (calendarSelectionPhase === 'start') {
        setCalendarPendingStart(date)
        // If existing end date is before new start, clear it
        const clearEnd = currentEnd && stripTime(currentEnd) < stripTime(date)
        if (!singleInput) updateRange(clearEnd ? { start: date, end: null } : { start: date })
        setCalendarSelectionPhase('end')
      } else {
        // End date selection
        updateRange(singleInput ? { start: calendarPendingStart, end: date } : { end: date })
        setCalendarPendingStart(null)
        setCalendarHoverDate(null)
        setCalendarSelectionPhase('start')
        setCalendarOpen(false)
        if (singleInput) rangeInputRef.current?.focus()
      }
    }

    const handleCalendarPrevMonth = () => {
      setCalendarViewDate(
        new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1)
      )
    }

    const handleCalendarNextMonth = () => {
      setCalendarViewDate(
        new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1)
      )
    }

    const handleCalendarClear = () => {
      updateRange({ start: null, end: null })
      onClear?.()
      setCalendarPendingStart(null)
      setCalendarHoverDate(null)
      setCalendarSelectionPhase('start')
    }

    const handleCalendarToday = () => {
      const today = new Date()
      const stripped = stripTime(today)
      if (!isCalendarDateDisabled(stripped)) {
        handleCalendarDateSelect(stripped)
        setCalendarViewDate(stripped)
      }
    }

    const renderDualMonthCalendar = (popupNaming: PopupNaming) => {
      const leftYear = calendarViewDate.getFullYear()
      const leftMonth = calendarViewDate.getMonth()
      const rightDate = new Date(leftYear, leftMonth + 1, 1)
      const rightYear = rightDate.getFullYear()
      const rightMonth = rightDate.getMonth()

      const renderMonthGrid = (year: number, month: number) => {
        const daysInMonth = getDaysInMonth(year, month)
        const firstDay = getFirstDayOfMonth(year, month)
        const today = new Date()

        const days: (number | null)[] = []
        for (let i = 0; i < firstDay; i++) {
          days.push(null)
        }
        for (let i = 1; i <= daysInMonth; i++) {
          days.push(i)
        }

        // Determine effective start/end for highlight
        const effectiveStart = calendarPendingStart || currentStart
        const effectiveEnd =
          calendarSelectionPhase === 'end' && (calendarHoverDate || singleInput)
            ? calendarHoverDate
            : currentEnd

        return (
          <div className="w-64 p-3">
            {/* Month title (no nav arrows, arrows are in the outer header) */}
            <div className="mb-3 flex items-center justify-center">
              <span className="text-sm font-medium">
                {new Date(year, month).toLocaleDateString(locale.dateLocale, {
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>

            {/* Day names */}
            <div className="mb-2 grid grid-cols-7 gap-1">
              {locale.calendar.weekdaysShort.map((day) => (
                <div
                  key={day}
                  className="text-muted-foreground flex h-8 items-center justify-center text-xs"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, index) => {
                if (day === null) {
                  return <div key={index} className="h-8" />
                }

                const date = new Date(year, month, day)
                const dateStr = date.toDateString()
                const isDisabledDay = isCalendarDateDisabled(date)
                const showCommittedRange = !singleInput || !calendarPendingStart
                const isStartSelected =
                  showCommittedRange && currentStart?.toDateString() === dateStr
                const isEndSelected = showCommittedRange && currentEnd?.toDateString() === dateStr
                const isPendingStart = calendarPendingStart?.toDateString() === dateStr
                const isSelected = isStartSelected || isEndSelected || isPendingStart
                const isToday = today.toDateString() === dateStr

                // Range highlight
                const d = stripTime(date)
                const isInRange =
                  effectiveStart &&
                  effectiveEnd &&
                  d > stripTime(effectiveStart) &&
                  d < stripTime(effectiveEnd)

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={isDisabledDay}
                    aria-label={
                      singleInput
                        ? date.toLocaleDateString(locale.dateLocale, { dateStyle: 'full' })
                        : undefined
                    }
                    aria-pressed={singleInput ? isSelected : undefined}
                    data-day={singleInput ? toDayKey(date) : undefined}
                    aria-current={isToday ? 'date' : undefined}
                    onClick={() => handleCalendarDateSelect(date)}
                    onKeyDown={singleInput ? (event) => handleDayKeyDown(event, date) : undefined}
                    onFocus={
                      singleInput && calendarSelectionPhase === 'end'
                        ? () => setCalendarHoverDate(date)
                        : undefined
                    }
                    onMouseEnter={() => {
                      if (calendarSelectionPhase === 'end') {
                        setCalendarHoverDate(date)
                      }
                    }}
                    className={cn(
                      'h-8 w-8 rounded-md text-sm transition-colors',
                      'hover:bg-muted',
                      focusRingTight,
                      isSelected && 'bg-primary text-primary-foreground hover:bg-primary',
                      isInRange && 'bg-primary/10',
                      isToday && !isSelected && 'border-primary text-link border font-medium',
                      isDisabledDay && 'cursor-not-allowed opacity-50 hover:bg-transparent'
                    )}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
          </div>
        )
      }

      // Named "<field name> <selectRange>" (popup-name-portal-ssr Design 3.1).
      // The field name is the consumer's aria-labelledby as given, else a
      // hidden title span with their aria-label or the trigger's <label> text.
      // Never the trigger or its value span: Chromium would name the popup
      // after the current range (accname 2E). With no field name the popup
      // keeps its 0.26.0 DOM: aria-label only, no extra children.
      const { nameSpan } = popupNaming
      const fieldNameRef = nameSpan
        ? nameSpan.title.trim()
          ? nameSpan.id
          : undefined
        : popupNaming.popup['aria-labelledby']
      const selectRangeId = `${fieldId}-range-name`
      const popupName = fieldNameRef
        ? { 'aria-labelledby': `${fieldNameRef} ${selectRangeId}` }
        : { 'aria-label': locale.dateRangePicker.selectRange }

      return (
        <div
          role="dialog"
          id={popoverId}
          {...popupName}
          className={
            singleInput
              ? 'bg-card absolute top-full left-0 z-50 mt-1 w-max max-w-[calc(100dvw-2rem)] overflow-x-auto rounded-lg border shadow-lg'
              : 'bg-card absolute top-full left-0 z-50 mt-1 min-w-[540px] rounded-lg border shadow-lg'
          }
          data-testid="calendar-popover"
        >
          {/* Names carried by title (accname step 2I), not text: text would
              make getByText/getByLabelText on the field's label match a
              second element while the popup is open. */}
          {fieldNameRef && nameSpan && <span id={nameSpan.id} hidden title={nameSpan.title} />}
          {fieldNameRef && (
            <span id={selectRangeId} hidden title={locale.dateRangePicker.selectRange} />
          )}
          {/* Navigation header */}
          <div className="flex items-center justify-between px-3 pt-3">
            <button
              type="button"
              onClick={handleCalendarPrevMonth}
              className={cn('hover:bg-muted rounded-sm p-1', focusRing)}
              aria-label={locale.calendar.previousMonth}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-muted-foreground text-sm font-medium">
              {calendarSelectionPhase === 'start'
                ? locale.dateRangePicker.selectStart
                : locale.dateRangePicker.selectEnd}
            </span>
            <button
              type="button"
              onClick={handleCalendarNextMonth}
              className={cn('hover:bg-muted rounded-sm p-1', focusRing)}
              aria-label={locale.calendar.nextMonth}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Two calendars side by side */}
          <div className={singleInput ? 'flex min-w-max' : 'flex'}>
            {renderMonthGrid(leftYear, leftMonth)}
            {(!singleInput || calendarMonths === 2) && (
              <>
                <div className="bg-border my-3 w-px" />
                {renderMonthGrid(rightYear, rightMonth)}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="mx-3 flex items-center justify-between border-t px-3 pt-1 pb-3">
            <button
              type="button"
              onClick={handleCalendarToday}
              className={cn(linkText, 'text-sm', focusRing)}
            >
              {locale.datePicker.today}
            </button>
            {!singleInput && (
              <button
                type="button"
                onClick={handleCalendarClear}
                className={cn('text-muted-foreground hover:text-foreground text-sm', focusRing)}
                aria-label={locale.dateRangePicker.clearDates}
              >
                {locale.dateRangePicker.clear}
              </button>
            )}
          </div>
        </div>
      )
    }

    // --- Calendar variant render ---

    if (variant !== 'input') {
      const triggerText =
        currentStart && currentEnd
          ? `${formatDate(currentStart, format)} ~ ${formatDate(currentEnd, format)}`
          : currentStart
            ? `${formatDate(currentStart, format)} ~ ...`
            : locale.dateRangePicker.selectRange

      // The calendar variant has one control, so the naming attributes the
      // consumer passes (directly or through FormControl) belong on the
      // trigger, not the wrapper div (api-extensions D26, Design 3.6): the
      // trigger is named "<label> <range text>". Everything else stays on the
      // root. The input variant has two inputs and keeps them on the root.
      const {
        id: idProp,
        'aria-label': ariaLabelProp,
        'aria-labelledby': ariaLabelledByProp,
        'aria-describedby': ariaDescribedByProp,
        'aria-invalid': ariaInvalidProp,
        ...rootProps
      } = props
      const valueId = `${fieldId}-value`
      const naming = resolveTriggerNaming({
        id: idProp,
        ariaLabel: ariaLabelProp,
        ariaLabelledBy: ariaLabelledByProp,
        hasLabel: calendarTriggerHasLabel,
        ariaDescribedBy: ariaDescribedByProp,
        ariaInvalid: ariaInvalidProp,
        baseId: fieldId,
        valueId,
        errorId: errorMessage ? errorId : undefined,
        error,
        // Popup name only; the trigger attributes do not depend on these.
        labelText: calendarLabelText,
        fallbackName: '',
      })
      // Without a label source the name is the range text, as before; keep
      // the trigger's DOM as it was then (no generated id, no aria-labelledby).
      // A consumer id stays on the trigger: it is how a <label for> finds it.
      const {
        id: triggerId,
        'aria-labelledby': triggerLabelledBy,
        ...triggerState
      } = naming.trigger
      const triggerNaming =
        triggerLabelledBy !== valueId
          ? { id: triggerId, 'aria-labelledby': triggerLabelledBy, ...triggerState }
          : triggerId === idProp
            ? { id: triggerId, ...triggerState }
            : triggerState

      return (
        // Escape is delegated from the field and calendar controls. The
        // wrapper itself has no keyboard interaction or tab stop.
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div
          ref={(node) => {
            ;(containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node
            if (typeof ref === 'function') {
              ref(node)
            } else if (ref) {
              ;(ref as React.MutableRefObject<HTMLDivElement | null>).current = node
            }
          }}
          className={cn('relative inline-block', singleInput && 'w-72 max-w-full', className)}
          {...rootProps}
          onKeyDown={
            singleInput
              ? (event) => {
                  rootProps.onKeyDown?.(event)
                  if (!event.defaultPrevented) handleRangeKeyDown(event)
                }
              : rootProps.onKeyDown
          }
        >
          {/* The trigger is the control the user focuses, so it carries aria-invalid. ARIA 1.2
              makes it global; aria-query follows the 1.3 draft that limits it by role.
              Storybook axe is the arbiter here (a11y-semantics D8). It arrives through the
              triggerNaming spread, which jsx-a11y does not inspect. */}
          {singleInput ? (
            <div className="relative">
              <input
                ref={rangeInputRef}
                id={idProp}
                type="text"
                value={rangeDraft ?? rangeText}
                onChange={(event) => {
                  setRangeDraft(event.target.value)
                  setRangeInvalid(false)
                }}
                onBlur={commitRangeInput}
                onClick={openOnInputClick ? () => openCalendar(false) : undefined}
                placeholder={placeholder ?? `${format} – ${format}`}
                disabled={disabled}
                aria-label={
                  ariaLabelProp ??
                  (idProp || ariaLabelledByProp ? undefined : locale.dateRangePicker.selectRange)
                }
                aria-labelledby={ariaLabelledByProp}
                title={idProp && !ariaLabelProp ? locale.dateRangePicker.selectRange : undefined}
                aria-describedby={mergeDescribedBy(
                  ariaDescribedByProp,
                  (errorMessage || rangeInvalid) && errorId
                )}
                aria-invalid={invalidAttr(error || rangeInvalid, ariaInvalidProp)}
                className={cn(
                  'border-input bg-background w-full min-w-0 rounded-md border',
                  inputSizeStyles[size],
                  showRangeClear && 'pr-20',
                  'placeholder:text-muted-foreground focus-visible:border-primary',
                  focusRingTight,
                  'disabled:cursor-not-allowed disabled:opacity-50',
                  (error || rangeInvalid) && 'border-destructive focus-visible:border-destructive'
                )}
              />
              <button
                type="button"
                disabled={disabled}
                onClick={handleCalendarToggle}
                aria-label={locale.datePicker.openCalendar}
                aria-haspopup="dialog"
                aria-expanded={calendarOpen && !disabled}
                aria-controls={calendarOpen && !disabled ? popoverId : undefined}
                className={cn(
                  'text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2',
                  focusRingTight,
                  'disabled:cursor-not-allowed disabled:opacity-50'
                )}
              >
                <CalendarIcon className={iconSizeStyles[size]} />
              </button>
              {showRangeClear && (
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    handleCalendarClear()
                    rangeInputRef.current?.focus()
                  }}
                  aria-label={locale.dateRangePicker.clearDates}
                  className={cn(
                    'text-muted-foreground absolute top-1/2 right-12 -translate-y-1/2',
                    focusRingTight
                  )}
                >
                  <X className={iconSizeStyles[size]} />
                </button>
              )}
            </div>
          ) : (
            <button
              ref={calendarTriggerRef}
              type="button"
              onClick={handleCalendarToggle}
              disabled={disabled}
              data-testid="calendar-trigger"
              aria-haspopup="dialog"
              aria-expanded={calendarOpen}
              aria-controls={calendarOpen ? popoverId : undefined}
              {...triggerNaming}
              className={cn(
                'border-input bg-background inline-flex items-center gap-2 rounded-md border',
                triggerSizeStyles[size],
                'ring-offset-background',
                'focus-visible:border-primary',
                focusRingTight,
                'disabled:cursor-not-allowed disabled:opacity-50',
                error && 'border-destructive focus-visible:border-destructive',
                calendarOpen && ACTIVE_FIELD_FRAME,
                !(currentStart && currentEnd) && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className={iconSizeStyles[size]} />
              <span id={valueId}>{triggerText}</span>
            </button>
          )}

          {calendarOpen && (!singleInput || !disabled) && renderDualMonthCalendar(naming)}

          {(errorMessage || (singleInput && rangeInvalid)) && (
            <p id={errorId} className="text-destructive mt-1.5 text-xs">
              {errorMessage ?? locale.dateRangePicker.invalidRange ?? 'Enter a valid date range.'}
            </p>
          )}
        </div>
      )
    }

    // --- Input variant render (original behavior) ---

    const inputVariant = (
      <div
        ref={(node) => {
          // Merge forwarded ref with internal ref
          ;(containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node
          if (typeof ref === 'function') {
            ref(node)
          } else if (ref) {
            ;(ref as React.MutableRefObject<HTMLDivElement | null>).current = node
          }
        }}
        className={cn(
          'relative inline-flex gap-2',
          // items-end aligns the inputs when labels stack above them; without
          // top labels every child is one row, so centre them instead.
          labelPlacement === 'top' ? 'items-end' : 'items-center',
          className
        )}
        {...props}
      >
        {/* Start date field */}
        <div className="flex flex-col gap-1">
          {labelPlacement === 'top' && (
            <label
              htmlFor={`${fieldId}-start`}
              className={cn('text-foreground font-medium', labelSizeStyles[size])}
            >
              {resolvedStartLabel}
            </label>
          )}
          <div className="relative">
            <input
              id={`${fieldId}-start`}
              type="text"
              value={startInputValue}
              onChange={handleStartInputChange}
              onFocus={() => setActiveField('start')}
              placeholder={labelPlacement === 'inside' ? resolvedStartLabel : format.toLowerCase()}
              title={labelPlacement === 'inside' ? format.toLowerCase() : undefined}
              // The visible label only names the input in 'top' mode; the other
              // placements must carry the name themselves.
              aria-label={labelPlacement === 'top' ? undefined : resolvedStartLabel}
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedBy}
              disabled={disabled}
              className={cn(
                'border-input bg-background flex w-full rounded-md border',
                inputSizeStyles[size],
                'ring-offset-background placeholder:text-muted-foreground',
                'focus-visible:border-primary',
                focusRingTight,
                'disabled:cursor-not-allowed disabled:opacity-50',
                error && 'border-destructive focus-visible:border-destructive',
                effectiveActiveField === 'start' && ACTIVE_FIELD_FRAME
              )}
            />
            <button
              type="button"
              id={startBtnId}
              aria-label={locale.datePicker.openCalendar}
              aria-labelledby={`${startBtnId} ${startNameId}`}
              aria-haspopup="dialog"
              aria-expanded={effectiveActiveField === 'start'}
              aria-controls={effectiveActiveField === 'start' ? popoverId : undefined}
              onClick={() =>
                !disabled && setActiveField(effectiveActiveField === 'start' ? null : 'start')
              }
              className={cn(
                'text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2',
                focusRingTight,
                disabled && 'cursor-not-allowed'
              )}
            >
              <CalendarIcon className={iconSizeStyles[size]} />
            </button>
          </div>
        </div>

        {/* Separator */}
        <div
          className={cn(
            'text-muted-foreground flex shrink-0 items-center',
            size === 'sm' && 'h-8',
            size === 'md' && 'h-10',
            size === 'lg' && 'h-12'
          )}
        >
          <span className="px-1">&mdash;</span>
        </div>

        {/* End date field */}
        <div className="flex flex-col gap-1">
          {labelPlacement === 'top' && (
            <label
              htmlFor={`${fieldId}-end`}
              className={cn('text-foreground font-medium', labelSizeStyles[size])}
            >
              {resolvedEndLabel}
            </label>
          )}
          <div className="relative">
            <input
              id={`${fieldId}-end`}
              type="text"
              value={endInputValue}
              onChange={handleEndInputChange}
              onFocus={() => setActiveField('end')}
              placeholder={labelPlacement === 'inside' ? resolvedEndLabel : format.toLowerCase()}
              title={labelPlacement === 'inside' ? format.toLowerCase() : undefined}
              aria-label={labelPlacement === 'top' ? undefined : resolvedEndLabel}
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedBy}
              disabled={disabled}
              className={cn(
                'border-input bg-background flex w-full rounded-md border',
                inputSizeStyles[size],
                'ring-offset-background placeholder:text-muted-foreground',
                'focus-visible:border-primary',
                focusRingTight,
                'disabled:cursor-not-allowed disabled:opacity-50',
                error && 'border-destructive focus-visible:border-destructive',
                effectiveActiveField === 'end' && ACTIVE_FIELD_FRAME
              )}
            />
            <button
              type="button"
              id={endBtnId}
              aria-label={locale.datePicker.openCalendar}
              aria-labelledby={`${endBtnId} ${endNameId}`}
              aria-haspopup="dialog"
              aria-expanded={effectiveActiveField === 'end'}
              aria-controls={effectiveActiveField === 'end' ? popoverId : undefined}
              onClick={() =>
                !disabled && setActiveField(effectiveActiveField === 'end' ? null : 'end')
              }
              className={cn(
                'text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2',
                focusRingTight,
                disabled && 'cursor-not-allowed'
              )}
            >
              <CalendarIcon className={iconSizeStyles[size]} />
            </button>
          </div>
        </div>

        {/* Clear button */}
        {hasDates && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className={cn(
              'text-muted-foreground hover:text-foreground hover:bg-muted flex shrink-0 items-center justify-center rounded-md transition-colors',
              focusRingTight,
              size === 'sm' && 'h-8 w-8',
              size === 'md' && 'h-10 w-10',
              size === 'lg' && 'h-12 w-12'
            )}
            aria-label={locale.dateRangePicker.clearDates}
          >
            <X className={iconSizeStyles[size]} />
          </button>
        )}

        {/* Field names for the calendar buttons and the popup, rendered in
            every labelPlacement so all three take the same path. The name is
            carried by title (accname step 2I), not by text or aria-label:
            either of those would make getByText/getByLabelText on the
            visible label match this span too. */}
        <span id={startNameId} hidden title={resolvedStartLabel} />
        <span id={endNameId} hidden title={resolvedEndLabel} />

        {/* Calendar dropdown */}
        {effectiveActiveField && (
          <div
            role="dialog"
            id={popoverId}
            aria-labelledby={`${effectiveActiveField === 'start' ? startNameId : endNameId} ${monthLabelId}`}
            className="bg-card absolute top-full left-0 z-50 mt-1 rounded-md border shadow-lg"
          >
            {renderCalendar()}
          </div>
        )}
      </div>
    )

    if (!errorMessage) {
      return inputVariant
    }

    return (
      <div className="inline-block">
        {inputVariant}
        <p id={errorId} className="text-destructive mt-1.5 text-xs">
          {errorMessage}
        </p>
      </div>
    )
  }
)

DateRangePicker.displayName = 'DateRangePicker'
