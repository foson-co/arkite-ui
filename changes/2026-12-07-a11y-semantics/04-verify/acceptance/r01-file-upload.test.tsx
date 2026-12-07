// Verify round 01 (independent): a11y-semantics #19 — AC-41, AC-44, AC-45,
// AC-46, AC-47 attribute and behaviour checks (jsdom, `unit` project).
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FileUpload, FileUploadButton } from '../components/file-upload/FileUpload'
import { ImageUpload } from '../components/file-upload/ImageUpload'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const fileInput = (c: HTMLElement) => c.querySelector('input[type="file"]') as HTMLInputElement
const dropzone = () => screen.getByRole('button', { name: 'Upload files' })
const file = (name: string, size = 1, type = 'text/plain') =>
  new File(['x'.repeat(size)], name, { type })

describe('AC-41 hidden input of FileUpload', () => {
  it('tabindex=-1 and aria-hidden=true', () => {
    const { container } = render(<FileUpload />)
    expect(fileInput(container)).toHaveAttribute('tabindex', '-1')
    expect(fileInput(container)).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('AC-44 disabled FileUpload', () => {
  it('drop zone aria-disabled=true, tabindex=-1; input disabled', () => {
    const { container } = render(<FileUpload disabled />)
    expect(dropzone()).toHaveAttribute('aria-disabled', 'true')
    expect(dropzone()).toHaveAttribute('tabindex', '-1')
    expect(fileInput(container)).toBeDisabled()
  })
  it('enabled: no aria-disabled, tabindex=0', () => {
    render(<FileUpload />)
    expect(dropzone()).not.toHaveAttribute('aria-disabled')
    expect(dropzone()).toHaveAttribute('tabindex', '0')
  })
})

describe('AC-45 behaviour unchanged', () => {
  it('Enter, Space and click on the drop zone each call input.click() once', async () => {
    const { container } = render(<FileUpload />)
    const click = vi.spyOn(fileInput(container), 'click')
    dropzone().focus()
    await userEvent.keyboard('{Enter}')
    expect(click).toHaveBeenCalledTimes(1)
    await userEvent.keyboard(' ')
    expect(click).toHaveBeenCalledTimes(2)
    await userEvent.click(dropzone())
    expect(click).toHaveBeenCalledTimes(3)
  })

  it('ref points at the hidden input; consumer name/id/required land on it', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<FileUpload ref={ref} name="docs" id="docs-in" required />)
    const input = fileInput(container)
    expect(ref.current).toBe(input)
    expect(input).toHaveAttribute('name', 'docs')
    expect(input).toHaveAttribute('id', 'docs-in')
    expect(input).toBeRequired()
  })

  it('choosing through the input: onChange gets the files', async () => {
    const onChange = vi.fn()
    const { container } = render(<FileUpload onChange={onChange} />)
    const f = file('a.txt')
    await userEvent.upload(fileInput(container), f)
    expect(onChange).toHaveBeenCalledWith([f])
  })

  it('drop: onChange gets the dropped files', () => {
    const onChange = vi.fn()
    render(<FileUpload onChange={onChange} multiple />)
    const f = file('b.txt')
    fireEvent.drop(dropzone(), { dataTransfer: { files: [f] } })
    expect(onChange).toHaveBeenCalledWith([f])
  })

  it('maxSize and accept errors go to onError, file rejected', async () => {
    const onChange = vi.fn()
    const onError = vi.fn()
    const { container } = render(
      <FileUpload onChange={onChange} onError={onError} maxSize={2} accept=".txt" />
    )
    await userEvent.upload(fileInput(container), file('big.txt', 10), { applyAccept: false })
    expect(onError).toHaveBeenCalledTimes(1)
    await userEvent.upload(fileInput(container), file('pic.png', 1, 'image/png'), {
      applyAccept: false,
    })
    expect(onError).toHaveBeenCalledTimes(2)
  })
})

describe('AC-46 FileUploadButton hidden input', () => {
  it('tabindex=-1, aria-hidden=true', () => {
    const { container } = render(<FileUploadButton />)
    expect(fileInput(container)).toHaveAttribute('tabindex', '-1')
    expect(fileInput(container)).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('AC-47 ImageUpload hidden input', () => {
  it.each([
    ['single', 1, [] as string[]],
    ['single with image', 1, ['https://x.test/a.png']],
    ['multiple', 3, []],
  ])('%s: tabindex=-1, aria-hidden=true; pick button opens the picker', async (_, max, value) => {
    const { container } = render(<ImageUpload max={max} value={value} />)
    const input = fileInput(container)
    expect(input).toHaveAttribute('tabindex', '-1')
    expect(input).toHaveAttribute('aria-hidden', 'true')
    const click = vi.spyOn(input, 'click')
    const pick = [...container.querySelectorAll('button')].find(
      (b) => !/remove/i.test(b.getAttribute('aria-label') ?? '')
    )!
    await userEvent.click(pick)
    expect(click).toHaveBeenCalledTimes(1)
  })
})
