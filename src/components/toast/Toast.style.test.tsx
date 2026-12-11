import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Drawer } from '../drawer/Drawer'
import { Modal } from '../modal/Modal'
import { ToastContainer } from './Toast'
import { toast } from './toast-api'
import { useImperativeToastStore } from './toast-store'

afterEach(() => {
  cleanup()
  useImperativeToastStore.getState().dismissAllToasts()
})

it.each([Modal, Drawer])('keeps toast actions above the dialog backdrop', async (Dialog) => {
  const onClick = vi.fn()
  toast.success('Saved', { action: { label: 'Undo', onClick } })
  render(
    <>
      <ToastContainer />
      <Dialog open title="Edit" onClose={() => {}}>
        Edit details
      </Dialog>
    </>
  )

  const dialog = await screen.findByRole('dialog', { name: 'Edit' })
  const action = screen.getByRole('button', { name: 'Undo' })
  const { x, y, width, height } = action.getBoundingClientRect()
  const hit = document.elementFromPoint(x + width / 2, y + height / 2)

  expect(dialog).toBeVisible()
  expect(action.contains(hit)).toBe(true)
})
