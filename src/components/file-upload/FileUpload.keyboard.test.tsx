import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { FileUpload } from './FileUpload'

/**
 * Keyboard spec for the FileUpload drop zone. Runs in `unit` and in a real
 * browser (`keyboard-browser`).
 */
describe('FileUpload keyboard interaction', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('Enter on a button inside children activates that button, not the picker', async () => {
    const user = userEvent.setup()
    // Stub out the picker: in a real browser click() on a file input opens it.
    const inputClick = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
    const onInner = vi.fn()
    render(
      <FileUpload>
        <button type="button" onClick={onInner}>
          Help
        </button>
      </FileUpload>
    )
    screen.getByRole('button', { name: 'Help' }).focus()
    await user.keyboard('{Enter}')
    expect(onInner).toHaveBeenCalledTimes(1)
    expect(inputClick).not.toHaveBeenCalled()
  })

  it('Enter on the focused drop zone opens the picker once', async () => {
    const user = userEvent.setup()
    const inputClick = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
    render(<FileUpload />)
    screen.getByRole('button', { name: 'Upload files' }).focus()
    await user.keyboard('{Enter}')
    expect(inputClick).toHaveBeenCalledTimes(1)
  })
})
