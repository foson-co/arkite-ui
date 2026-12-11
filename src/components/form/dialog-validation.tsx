import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react'

type PanelHandlers = Pick<
  HTMLAttributes<HTMLDivElement>,
  'onInvalid' | 'onInput' | 'onReset' | 'onSubmitCapture'
>
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement

function isField(target: EventTarget): target is Field {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLButtonElement
  )
}

/** Mirror the browser's first validation message in a visible part of the panel. */
export function useDialogValidation(open: boolean, handlers: PanelHandlers) {
  const [error, setError] = useState<{ field: Field; message: string } | null>(null)

  useEffect(() => {
    if (!open) setError(null)
  }, [open])

  const panelHandlers: PanelHandlers = {
    onInvalid(event) {
      handlers.onInvalid?.(event)
      const { target, currentTarget } = event
      if (
        !open ||
        event.defaultPrevented ||
        !isField(target) ||
        !currentTarget.contains(target) ||
        !target.validationMessage
      ) {
        return
      }

      const nextError = { field: target, message: target.validationMessage }
      setError((current) =>
        current &&
        current.field !== target &&
        current.field.form === target.form &&
        currentTarget.contains(current.field) &&
        current.field.willValidate &&
        !current.field.validity.valid
          ? current
          : nextError
      )
    },
    onInput(event) {
      handlers.onInput?.(event)
      const { target } = event
      if (target !== error?.field) return
      setError(
        error.field.validity.valid
          ? null
          : { field: error.field, message: error.field.validationMessage }
      )
    },
    onReset(event) {
      handlers.onReset?.(event)
      if (!event.defaultPrevented && event.target === error?.field.form) setError(null)
    },
    onSubmitCapture(event) {
      handlers.onSubmitCapture?.(event)
      if (event.target === error?.field.form) setError(null)
    },
  }

  return { panelHandlers, message: open ? error?.message : undefined }
}

export function DialogValidationMessage({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" className="text-destructive shrink-0 px-4 pt-3 text-sm">
      {children}
    </p>
  )
}
