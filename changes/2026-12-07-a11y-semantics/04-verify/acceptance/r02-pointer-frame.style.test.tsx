// Verify round 02 (FIX candidate): a pointer click on the drawn Checkbox box / Radio circle must not
// draw the keyboard focus frame (0.24.0 behaviour; DESIGN.md "focus frame only for keyboard focus").
// Expected to pass at 1b6b106.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Checkbox } from '../components/checkbox/Checkbox'
import { Radio } from '../components/radio/Radio'
import { Toggle } from '../components/toggle/Toggle'
import { clickAndPark, readOutline } from '../theme/__fixtures__/interaction'

afterEach(() => cleanup())

describe('r02: pointer click on the drawn control draws no frame', () => {
  it.each([
    ['Checkbox with label, first interaction', 'checkbox'],
    ['Radio with label, first interaction', 'radio'],
  ])('%s', async (_n, role) => {
    render(
      <>
        <Checkbox label="Remember me" />
        <Radio label="Monthly" name="billing" />
        <Toggle label="Notifications" />
      </>
    )
    const input = screen.getByRole(role)
    const frame = input.nextElementSibling!
    await clickAndPark(frame)
    expect(document.activeElement).toBe(input)
    expect(input.matches(':focus-visible'), ':focus-visible on the input').toBe(false)
    expect(readOutline(frame).style, 'outline on the box').toBe('none')
  })

  it('after a pointer click on a text field elsewhere first', async () => {
    render(
      <>
        <button>Other</button>
        <Checkbox label="Remember me" />
      </>
    )
    await userEvent.click(screen.getByRole('button'))
    const input = screen.getByRole('checkbox')
    const frame = input.nextElementSibling!
    await clickAndPark(frame)
    expect(document.activeElement).toBe(input)
    expect(readOutline(frame).style).toBe('none')
  })

  it.each(['checkbox', 'radio'])(
    'keyboard user Tabs to a button, then clicks the %s with the mouse',
    async (role) => {
      render(
        <>
          <button>Other</button>
          <Checkbox label="Remember me" />
          <Radio label="Monthly" name="billing" />
        </>
      )
      screen.getByRole('button').focus()
      await userEvent.keyboard('{Tab}{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).toBe(screen.getByRole('button'))
      const input = screen.getByRole(role)
      const frame = input.nextElementSibling!
      await clickAndPark(frame)
      expect(document.activeElement).toBe(input)
      expect(readOutline(frame).style).toBe('none')
    }
  )

  it('Checkbox without label (aria-label), as in focus.style.test.tsx', async () => {
    render(<Checkbox aria-label="Remember me" />)
    const input = screen.getByRole('checkbox')
    const frame = input.nextElementSibling!
    await clickAndPark(frame)
    expect(document.activeElement).toBe(input)
    expect(readOutline(frame).style).toBe('none')
  })
})
