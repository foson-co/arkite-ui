import {
  forwardRef,
  useId,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
} from 'react'
import { cn } from '../../utils/cn'
import { focusRing, focusRingPeerFocus } from '../../utils/focus'
import { isInteractiveTarget } from '../../utils/interactive-target'
import { Upload, X, File, Image, FileText, FileArchive } from 'lucide-react'
import { useLocale } from '../../locale'
import { mergeDescribedBy } from '../../utils/field-a11y'

export interface FileUploadProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'onChange' | 'onError'
> {
  /** Accepted file types */
  accept?: string
  /** Allow multiple files */
  multiple?: boolean
  /** Max file size in bytes */
  maxSize?: number
  /** Max number of files */
  maxFiles?: number
  /** Uploaded files */
  value?: File[]
  /** On files change */
  onChange?: (files: File[]) => void
  /**
   * Handle raw files from the picker or dropzone. When provided, the caller
   * owns validation and updates value. onChange still handles removals.
   * accept remains a hint to the native file picker.
   */
  onFilesSelected?: (files: File[], source: 'picker' | 'drop') => void
  /** Show the dropzone when variant is omitted. Defaults to true. */
  showDropzone?: boolean
  /** 'field' renders a picker-only row with the selected filename or file count. */
  variant?: 'dropzone' | 'button' | 'field'
  /** On error */
  onError?: (error: string) => void
  /** Disabled state */
  disabled?: boolean
  /** Show file list */
  showFileList?: boolean
  /**
   * Custom dropzone content. Presentational: clicks and Enter/Space on an
   * interactive element placed here (a button, a link) go to that element and
   * do not open the file picker. To offer a "Browse" button, let the drop zone
   * itself be the control, or use `FileUploadButton`.
   */
  children?: React.ReactNode
  /** Dropzone class name */
  dropzoneClassName?: string
}

const filePickerButtonStyles = cn(
  'bg-background inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors',
  'hover:bg-muted'
)
const disabledPickerStyles = 'disabled:pointer-events-none disabled:opacity-50'

const fileTypeIcons: Record<string, typeof File> = {
  image: Image,
  text: FileText,
  application: FileArchive,
}

function getFileIcon(file: File) {
  const type = file.type.split('/')[0]
  return fileTypeIcons[type] || File
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/** Drag-and-drop file upload zone with validation and a file list preview. */
export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  (
    {
      className,
      accept,
      multiple = false,
      maxSize,
      maxFiles,
      value = [],
      onChange,
      onError,
      onFilesSelected,
      showDropzone = true,
      variant,
      disabled = false,
      showFileList = variant !== 'field' || multiple,
      children,
      dropzoneClassName,
      ...props
    },
    ref
  ) => {
    const locale = useLocale()
    const selectionId = useId()
    const inputRef = useRef<HTMLInputElement>(null)
    const [isDragging, setIsDragging] = useState(false)
    const layout = variant ?? (showDropzone ? 'dropzone' : 'button')

    const handleFiles = (fileList: FileList | null, source: 'picker' | 'drop') => {
      if (!fileList || disabled) return

      const files = Array.from(fileList)
      if (onFilesSelected) {
        if (files.length > 0) onFilesSelected(files, source)
        return
      }

      let validFiles: File[] = []
      let error: string | null = null

      for (const file of files) {
        // Check file size
        if (maxSize && file.size > maxSize) {
          error = locale.fileUpload.fileTooLarge(file.name, formatFileSize(maxSize))
          continue
        }

        // Check file type
        if (accept) {
          const acceptedTypes = accept.split(',').map((t) => t.trim())
          const isAccepted = acceptedTypes.some((type) => {
            if (type.startsWith('.')) {
              return file.name.toLowerCase().endsWith(type.toLowerCase())
            }
            if (type.endsWith('/*')) {
              return file.type.startsWith(type.replace('/*', '/'))
            }
            return file.type === type
          })

          if (!isAccepted) {
            error = locale.fileUpload.fileNotAccepted(file.name)
            continue
          }
        }

        validFiles.push(file)
      }

      // Check max files
      if (maxFiles) {
        const totalFiles = value.length + validFiles.length
        if (totalFiles > maxFiles) {
          error = locale.fileUpload.tooManyFiles(maxFiles)
          validFiles = validFiles.slice(0, maxFiles - value.length)
        }
      }

      if (error) {
        onError?.(error)
      }

      if (validFiles.length > 0) {
        const newFiles = multiple ? [...value, ...validFiles] : validFiles
        onChange?.(newFiles)
      }
    }

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
      if (!disabled) {
        setIsDragging(true)
      }
    }

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      handleFiles(e.dataTransfer.files, 'drop')
    }

    const handleClick = () => {
      if (!disabled) {
        inputRef.current?.click()
      }
    }

    const handleRemove = (index: number) => {
      if (!multiple && inputRef.current) inputRef.current.value = ''
      const newFiles = value.filter((_, i) => i !== index)
      onChange?.(newFiles)
    }
    const fieldSummary =
      value.length > 1
        ? (locale.fileUpload.selectedFiles?.(value.length) ?? `${value.length} files selected`)
        : (value[0]?.name ?? locale.fileUpload.noFilesSelected ?? 'No file selected')

    return (
      <div className={cn('space-y-4', className)}>
        {/* Hidden input — out of the tab order. If a form library or native validation
            focuses it, the visible control draws the frame (focusRingPeerFocus). */}
        <input
          ref={(node) => {
            ;(inputRef as React.MutableRefObject<HTMLInputElement | null>).current = node
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="peer sr-only"
          tabIndex={-1}
          aria-hidden="true"
          aria-label={locale.fileUpload.uploadFile}
          onChange={(event) => {
            const input = event.currentTarget
            handleFiles(input.files, 'picker')
            // App-owned uploads may retry the same file. Keep native form
            // selections intact when a form needs to validate or submit them.
            if (onFilesSelected && !input.name && !input.required) input.value = ''
          }}
          {...props}
        />

        {layout === 'field' ? (
          <div
            className={cn(
              'border-input bg-background flex min-w-0 items-center gap-2 rounded-md border p-1.5',
              focusRingPeerFocus
            )}
          >
            <button
              type="button"
              onClick={handleClick}
              disabled={disabled}
              aria-label={props['aria-label']}
              aria-labelledby={props['aria-labelledby']}
              aria-describedby={mergeDescribedBy(props['aria-describedby'], selectionId)}
              className={cn(
                filePickerButtonStyles,
                'shrink-0 px-2 py-1',
                focusRing,
                disabledPickerStyles
              )}
            >
              <File className="size-4" aria-hidden="true" />
              {value.length > 0 && !multiple
                ? locale.fileUpload.replace
                : (locale.fileUpload.chooseFiles ?? locale.fileUpload.uploadFile)}
            </button>
            <span
              id={selectionId}
              aria-live="polite"
              className={cn(
                'min-w-0 flex-1 text-sm wrap-anywhere',
                !value.length && 'text-muted-foreground'
              )}
            >
              {fieldSummary}
            </span>
            {!showFileList && value.length === 1 && onChange && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => handleRemove(0)}
                className={cn(
                  'text-muted-foreground hover:text-foreground shrink-0 rounded-md p-1',
                  focusRing,
                  disabledPickerStyles
                )}
                aria-label={locale.fileUpload.remove}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : layout === 'dropzone' ? (
          <div
            role="button"
            aria-label={locale.fileUpload.uploadFiles}
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            onClick={(e) => {
              // `children` are presentational: a button or link placed there
              // handles its own click and does not open the file picker.
              if (isInteractiveTarget(e.target, e.currentTarget)) return
              handleClick()
            }}
            onKeyDown={(e) => {
              // Only when the drop zone itself is focused — preventDefault on a
              // focused inner button's Enter/Space would cancel its own click.
              if (e.target !== e.currentTarget) return
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleClick()
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
              focusRing,
              focusRingPeerFocus,
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/25 hover:border-muted-foreground/50',
              disabled && 'pointer-events-none cursor-not-allowed',
              dropzoneClassName
            )}
          >
            {children || (
              <>
                <Upload className="text-muted-foreground mb-4 h-10 w-10" />
                <p className="mb-1 text-sm font-medium">{locale.fileUpload.dropzone}</p>
                <p className="text-muted-foreground text-xs">
                  {accept ? locale.fileUpload.acceptedTypes(accept) : locale.fileUpload.anyFileType}
                  {maxSize &&
                    !onFilesSelected &&
                    ` \u2022 ${locale.fileUpload.maxSizeNote(formatFileSize(maxSize))}`}
                </p>
              </>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className={cn(
              filePickerButtonStyles,
              focusRing,
              focusRingPeerFocus,
              disabledPickerStyles
            )}
          >
            <Upload className="h-4 w-4" />
            {locale.fileUpload.uploadFile}
          </button>
        )}

        {/* File list */}
        {showFileList && value.length > 0 && (
          <ul className="space-y-2">
            {value.map((file, index) => {
              const Icon = getFileIcon(file)
              return (
                <li
                  key={`${file.name}-${index}`}
                  className="bg-card flex items-center gap-3 rounded-lg border p-3"
                >
                  <Icon className="text-muted-foreground h-8 w-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="text-muted-foreground text-xs">{formatFileSize(file.size)}</p>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemove(index)
                    }}
                    className={cn(
                      'text-muted-foreground hover:text-foreground shrink-0 rounded-md p-1',
                      focusRing,
                      disabledPickerStyles
                    )}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">{locale.fileUpload.remove}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    )
  }
)

FileUpload.displayName = 'FileUpload'

// Compact variant
export interface FileUploadButtonProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onChange'> {
  /** Accepted file types */
  accept?: string
  /** Allow multiple files */
  multiple?: boolean
  /** On files change */
  onChange?: (files: File[]) => void
  /** Disabled state */
  disabled?: boolean
}

/** Compact button variant that opens a native file picker on click. */
export const FileUploadButton = forwardRef<HTMLButtonElement, FileUploadButtonProps>(
  (
    { className, accept, multiple = false, onChange, disabled = false, children, ...props },
    ref
  ) => {
    const locale = useLocale()
    const inputRef = useRef<HTMLInputElement>(null)

    const handleClick = () => {
      inputRef.current?.click()
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files) {
        onChange?.(Array.from(files))
      }
    }

    return (
      <>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          aria-label={locale.fileUpload.uploadFile}
          onChange={handleChange}
        />
        <button
          ref={ref}
          type="button"
          onClick={handleClick}
          disabled={disabled}
          className={cn(filePickerButtonStyles, focusRing, disabledPickerStyles, className)}
          {...props}
        >
          <Upload className="h-4 w-4" />
          {children || locale.fileUpload.upload}
        </button>
      </>
    )
  }
)

FileUploadButton.displayName = 'FileUploadButton'
