import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { FileUpload, FileUploadButton } from './FileUpload'

function createFile(name: string, size: number, type: string): File {
  const content = new Array(size).fill('a').join('')
  return new File([content], name, { type })
}

describe('FileUpload', () => {
  it('shows the selected file in the compact field and keeps it locked while disabled', async () => {
    const file = createFile('quarterly-report.csv', 8, 'text/csv')
    const onChange = vi.fn()
    const onFilesSelected = vi.fn()
    const { container, rerender } = render(
      <FileUpload variant="field" aria-label="Import report" onFilesSelected={onFilesSelected} />
    )
    expect(screen.getByRole('button', { name: 'Import report' })).toHaveAccessibleDescription(
      'No file selected'
    )
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
    await userEvent.upload(input, file)
    expect(onFilesSelected).toHaveBeenCalledExactlyOnceWith([file], 'picker')
    await userEvent.upload(input, file)
    expect(onFilesSelected).toHaveBeenCalledTimes(2)

    rerender(<FileUpload variant="field" value={[file]} onChange={onChange} disabled />)
    expect(screen.getByRole('button', { name: 'Replace' })).toHaveAccessibleDescription(file.name)
    expect(screen.getByRole('button', { name: 'Remove' })).toBeDisabled()
    rerender(<FileUpload variant="field" value={[file]} onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith([])
  })

  it('renders dropzone area', () => {
    render(<FileUpload />)
    expect(screen.getByText('Drop files here or click to upload')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('accepts files via input', async () => {
    const onChange = vi.fn()
    render(<FileUpload onChange={onChange} />)

    const file = createFile('document.pdf', 1024, 'application/pdf')
    const input = document.querySelector('input[type="file"]') as HTMLInputElement

    await userEvent.upload(input, file)

    expect(onChange).toHaveBeenCalledWith([file])
  })

  it('uses a picker-only button while keeping the file list and validation', async () => {
    const onChange = vi.fn()
    const existing = createFile('existing.txt', 5, 'text/plain')
    const next = createFile('next.txt', 5, 'text/plain')
    const { container } = render(
      <FileUpload showDropzone={false} multiple value={[existing]} onChange={onChange} />
    )

    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
    const picker = screen.getByRole('button', { name: 'Upload file' })
    const openPicker = vi.spyOn(input, 'click')
    await userEvent.click(picker)
    expect(openPicker).toHaveBeenCalledOnce()
    expect(screen.getByText(existing.name)).toBeVisible()
    expect(screen.queryByText('Drop files here or click to upload')).not.toBeInTheDocument()

    fireEvent.drop(picker, { dataTransfer: { files: [next] } })
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.upload(input, next)
    expect(onChange).toHaveBeenCalledWith([existing, next])
  })

  it('hands raw files and their source to the caller and keeps removal controlled', async () => {
    const onFilesSelected = vi.fn()
    const onChange = vi.fn()
    const onError = vi.fn()
    const existing = createFile('existing.pdf', 1, 'application/pdf')
    const picked = createFile('large.pdf', 10, 'application/pdf')
    const dropped = createFile('notes.txt', 10, 'text/plain')
    const { container } = render(
      <FileUpload
        accept=".pdf"
        maxSize={1}
        maxFiles={1}
        value={[existing]}
        onFilesSelected={onFilesSelected}
        onChange={onChange}
        onError={onError}
      />
    )

    await userEvent.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, picked)
    fireEvent.drop(screen.getByRole('button', { name: 'Upload files' }), {
      dataTransfer: { files: [dropped] },
    })

    expect(onFilesSelected.mock.calls).toEqual([
      [[picked], 'picker'],
      [[dropped], 'drop'],
    ])
    expect(onChange).not.toHaveBeenCalled()
    expect(onError).not.toHaveBeenCalled()
    expect(screen.queryByText(dropped.name)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('rejects files exceeding maxSize', async () => {
    const onChange = vi.fn()
    const onError = vi.fn()
    const maxSize = 1024 // 1 KB

    render(<FileUpload onChange={onChange} onError={onError} maxSize={maxSize} />)

    const largeFile = createFile('big.pdf', 2048, 'application/pdf')
    const input = document.querySelector('input[type="file"]') as HTMLInputElement

    await userEvent.upload(input, largeFile)

    expect(onError).toHaveBeenCalledWith(expect.stringContaining('exceeds maximum size'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('rejects files exceeding maxFiles', async () => {
    const onChange = vi.fn()
    const onError = vi.fn()
    const existingFile = createFile('existing.txt', 100, 'text/plain')

    render(
      <FileUpload
        multiple
        onChange={onChange}
        onError={onError}
        maxFiles={2}
        value={[existingFile]}
      />
    )

    const file1 = createFile('file1.txt', 100, 'text/plain')
    const file2 = createFile('file2.txt', 100, 'text/plain')
    const input = document.querySelector('input[type="file"]') as HTMLInputElement

    await userEvent.upload(input, [file1, file2])

    expect(onError).toHaveBeenCalledWith('Maximum 2 files allowed')
    // Should still add files up to the limit (1 more allowed)
    expect(onChange).toHaveBeenCalledWith([existingFile, file1])
  })

  it('disables interaction when disabled', async () => {
    const onChange = vi.fn()
    render(<FileUpload onChange={onChange} disabled />)

    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    expect(input).toBeDisabled()

    const dropzone = screen.getByRole('button')
    expect(dropzone.className).toContain('pointer-events-none')
    expect(dropzone.className).toContain('cursor-not-allowed')
  })

  it('shows file list after upload', () => {
    const files = [
      createFile('photo.png', 2048, 'image/png'),
      createFile('readme.txt', 512, 'text/plain'),
    ]

    render(<FileUpload value={files} showFileList />)

    expect(screen.getByText('photo.png')).toBeInTheDocument()
    expect(screen.getByText('readme.txt')).toBeInTheDocument()
    expect(screen.getByText('2 KB')).toBeInTheDocument()
    expect(screen.getByText('512 Bytes')).toBeInTheDocument()
  })

  it('removes a file when remove button is clicked', async () => {
    const onChange = vi.fn()
    const files = [createFile('a.txt', 100, 'text/plain'), createFile('b.txt', 200, 'text/plain')]

    render(<FileUpload value={files} onChange={onChange} showFileList />)

    const removeButtons = screen.getAllByText('Remove')
    await userEvent.click(removeButtons[0])

    expect(onChange).toHaveBeenCalledWith([files[1]])
  })

  it('applies custom className', () => {
    const { container } = render(<FileUpload className="my-custom-class" />)
    expect(container.firstChild).toHaveClass('my-custom-class')
  })

  it('respects accept prop for file types', async () => {
    const onChange = vi.fn()
    const onError = vi.fn()

    render(<FileUpload accept=".pdf" onChange={onChange} onError={onError} />)

    const textFile = createFile('notes.txt', 100, 'text/plain')
    const input = document.querySelector('input[type="file"]') as HTMLInputElement

    // Fire change event directly to bypass browser-level accept filtering
    // so the component's JS validation logic is exercised
    Object.defineProperty(input, 'files', { value: [textFile], configurable: true })
    input.dispatchEvent(new Event('change', { bubbles: true }))

    expect(onError).toHaveBeenCalledWith(expect.stringContaining('not an accepted file type'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('accepts files matching the accept prop', async () => {
    const onChange = vi.fn()
    const onError = vi.fn()

    render(<FileUpload accept="image/*" onChange={onChange} onError={onError} />)

    const imageFile = createFile('photo.png', 100, 'image/png')
    const input = document.querySelector('input[type="file"]') as HTMLInputElement

    await userEvent.upload(input, imageFile)

    expect(onError).not.toHaveBeenCalled()
    expect(onChange).toHaveBeenCalledWith([imageFile])
  })

  it('displays accepted file types text', () => {
    render(<FileUpload accept=".pdf,.doc" />)
    expect(screen.getByText('Accepted: .pdf,.doc')).toBeInTheDocument()
  })
})

describe('FileUpload tab order', () => {
  it('keeps the hidden input out of the tab order; the dropzone is the one stop', async () => {
    const { container } = render(<FileUpload />)
    const input = container.querySelector('input[type="file"]')!
    expect(input).toHaveAttribute('tabindex', '-1')
    expect(input).toHaveAttribute('aria-hidden', 'true')
    await userEvent.tab()
    expect(screen.getByRole('button', { name: /upload files/i })).toHaveFocus()
    await userEvent.tab()
    expect(document.body).toHaveFocus()
  })

  it('takes a disabled dropzone out of the tab order and marks it aria-disabled', () => {
    render(<FileUpload disabled />)
    const zone = screen.getByRole('button', { name: /upload files/i })
    expect(zone).toHaveAttribute('tabindex', '-1')
    expect(zone).toHaveAttribute('aria-disabled', 'true')
  })

  it('FileUploadButton: only the visible button is a tab stop', async () => {
    const { container } = render(<FileUploadButton />)
    const input = container.querySelector('input[type="file"]')!
    expect(input).toHaveAttribute('tabindex', '-1')
    expect(input).toHaveAttribute('aria-hidden', 'true')
    await userEvent.tab()
    expect(screen.getByRole('button')).toHaveFocus()
  })
})

describe('FileUpload interactive children (a11y-naming-click D11)', () => {
  it('a click on a button inside children does not open the file picker', async () => {
    const user = userEvent.setup()
    const inputClick = vi.spyOn(HTMLInputElement.prototype, 'click')
    const onInner = vi.fn()
    render(
      <FileUpload>
        <span>Drop here</span>
        <button type="button" onClick={onInner}>
          Help
        </button>
      </FileUpload>
    )
    await user.click(screen.getByRole('button', { name: 'Help' }))
    expect(onInner).toHaveBeenCalledTimes(1)
    expect(inputClick).not.toHaveBeenCalled()

    await user.click(screen.getByText('Drop here'))
    expect(inputClick).toHaveBeenCalledTimes(1)
    inputClick.mockRestore()
  })
})
