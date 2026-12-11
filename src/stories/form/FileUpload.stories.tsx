import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { Button } from '../../components/button'
import { FileTrigger, FileUpload, FileUploadButton } from '../../components/file-upload'

const meta = {
  title: 'Form/FileUpload',
  component: FileUpload,
  argTypes: {
    multiple: { control: 'boolean' },
    showFileList: { control: 'boolean' },
  },
  args: {
    accept: 'image/*',
    maxSize: 5 * 1024 * 1024,
  },
} satisfies Meta<typeof FileUpload>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
}

export const MultipleFiles: Story = {
  args: { multiple: true, maxFiles: 5 },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
}

export const ButtonVariant: Story = {
  render: () => <FileUploadButton accept="image/*">Upload Image</FileUploadButton>,
}

export const Disabled: Story = {
  args: { disabled: true },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
}

export const WithErrorCallback: Story = {
  args: {
    maxSize: 1024, // 1KB — easy to trigger error
    onError: (error: string) => alert(error),
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
}

export const SmallMaxFiles: Story = {
  args: {
    multiple: true,
    maxFiles: 2,
    onError: (error: string) => alert(error),
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
}

const FileTriggerDemo = () => {
  const [name, setName] = useState<string | null>(null)
  return (
    <div className="flex items-center gap-4">
      {/* Headless: ANY element opens the picker — here an avatar thumbnail */}
      <FileTrigger accept="image/*" onChange={([file]) => setName(file.name)}>
        <button
          type="button"
          className="border-muted-foreground/40 text-muted-foreground hover:border-muted-foreground flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed text-xs"
        >
          {name ? '✓' : '照片'}
        </button>
      </FileTrigger>
      <p className="text-muted-foreground text-sm">
        {name
          ? `Picked: ${name}`
          : 'Click the avatar to pick an image — no dropzone chrome, no wrapper element.'}
      </p>
    </div>
  )
}

export const HeadlessTrigger: Story = {
  render: () => <FileTriggerDemo />,
}

export const PickerWithFileList: Story = {
  render: () => <PickerWithFileListDemo />,
}

export const ImportFileField: Story = {
  render: () => <ImportFileFieldDemo />,
}

function ImportFileFieldDemo() {
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  return (
    <div className="grid max-w-sm gap-2">
      <p id="import-title" className="text-sm font-medium">
        Import spreadsheet
      </p>
      <FileUpload
        variant="field"
        aria-labelledby="import-title"
        aria-describedby="import-formats"
        accept=".csv,.xlsx,.xls"
        value={files}
        onChange={setFiles}
        onError={setError}
      />
      <p id="import-formats" className="text-muted-foreground text-xs">
        CSV, XLSX, or XLS
      </p>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  )
}

function PickerWithFileListDemo() {
  const [files, setFiles] = useState<File[]>([])
  return (
    <FileUpload showDropzone={false} multiple accept=".pdf" value={files} onChange={setFiles} />
  )
}

export const ReviewDroppedFiles: Story = {
  render: () => <ReviewDroppedFilesDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const files = new DataTransfer()
    files.items.add(new File(['pdf'], 'invoice.pdf', { type: 'application/pdf' }))
    files.items.add(new File(['notes'], 'notes.txt', { type: 'text/plain' }))
    canvas
      .getByRole('button', { name: 'Upload files' })
      .dispatchEvent(
        new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: files })
      )

    await expect(canvas.queryByText('invoice.pdf')).toBeNull()
    await userEvent.click(await canvas.findByRole('button', { name: 'Review dropped files (2)' }))
    await expect(canvas.getByText('invoice.pdf')).toBeVisible()
    await expect(canvas.getByRole('alert')).toHaveTextContent('notes.txt must be a PDF.')
  },
}

function ReviewDroppedFilesDemo() {
  const [files, setFiles] = useState<File[]>([])
  const [pending, setPending] = useState<File[]>([])
  const [rejected, setRejected] = useState<File[]>([])

  function review(batch: File[]) {
    const accepted = batch.filter((file) => /\.pdf$/i.test(file.name))
    setFiles((current) => [...current, ...accepted])
    setRejected(batch.filter((file) => !accepted.includes(file)))
  }

  return (
    <div className="max-w-md space-y-3">
      <FileUpload
        multiple
        value={files}
        onChange={setFiles}
        onFilesSelected={(batch, source) => {
          if (source === 'picker') review(batch)
          else setPending((current) => [...current, ...batch])
        }}
      />
      {pending.length > 0 && (
        <Button
          onClick={() => {
            review(pending)
            setPending([])
          }}
        >
          Review dropped files ({pending.length})
        </Button>
      )}
      {rejected.length > 0 && (
        <div role="alert" className="text-destructive text-sm">
          <ul>
            {rejected.map((file, index) => (
              <li key={`${file.name}-${index}`}>{file.name} must be a PDF.</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
