import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Drawer } from '../drawer/Drawer'
import { Modal } from '../modal/Modal'
import { AnimatedDrawer } from '../motion/AnimatedDrawer'
import { AnimatedModal } from '../motion/AnimatedModal'

afterEach(cleanup)

it.each([
  { name: 'Modal', Dialog: Modal },
  { name: 'Drawer', Dialog: Drawer },
  { name: 'AnimatedModal', Dialog: AnimatedModal },
  { name: 'AnimatedDrawer', Dialog: AnimatedDrawer },
])('$name displays the native message and preserves submit behavior', async ({ Dialog }) => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  render(
    <Dialog open title="Edit profile" onClose={() => {}}>
      <form onSubmit={onSubmit}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" defaultValue="invalid" required />
        </label>
        <button type="submit">Save</button>
      </form>
    </Dialog>
  )

  const dialog = within(await screen.findByRole('dialog', { name: 'Edit profile' }))
  const name = dialog.getByRole<HTMLInputElement>('textbox', { name: 'Name' })
  const email = dialog.getByRole<HTMLInputElement>('textbox', { name: 'Email' })
  const form = name.form!
  form.requestSubmit()
  const alert = await dialog.findByRole('alert')
  await expect.poll(() => alert.checkVisibility({ opacityProperty: true })).toBe(true)
  expect(dialog.getByRole('alert').textContent).toBe(name.validationMessage)
  expect(name).toHaveFocus()
  expect(onSubmit).not.toHaveBeenCalled()

  await userEvent.fill(name, 'Ada')
  expect(dialog.queryByRole('alert')).not.toBeInTheDocument()
  form.requestSubmit()
  expect((await dialog.findByRole('alert')).textContent).toBe(email.validationMessage)
  expect(email).toHaveFocus()
  await userEvent.fill(email, 'ada@example.com')
  form.requestSubmit()
  expect(onSubmit).toHaveBeenCalledOnce()
  expect(dialog.queryByRole('alert')).not.toBeInTheDocument()
})
