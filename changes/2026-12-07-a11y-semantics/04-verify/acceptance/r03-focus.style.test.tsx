// Verify round 03, FIX-2 regression (style-browser, real Chromium + stylesheet): for Checkbox,
// Radio and Toggle, with and without the error state (aria-invalid / aria-describedby added by
// #14), a real pointer click on the drawn box / circle / track or on the text label leaves the
// frame off, and a real Tab draws the 2px solid frame. Each test starts on a fresh page state:
// it first clicks a neutral button so earlier tests' focus state cannot make it pass.
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Checkbox } from '../components/checkbox/Checkbox'
import { Radio } from '../components/radio/Radio'
import { Toggle } from '../components/toggle/Toggle'
import { clickAndPark, readOutline, tabTo } from '../theme/__fixtures__/interaction'

afterEach(() => cleanup())

type Case = { name: string; ui: ReactElement; role: string; frame: (i: HTMLElement) => Element }
const box = (i: HTMLElement) => i.nextElementSibling!
const track = (i: HTMLElement) => i.closest('label')!

const err = { error: true, errorMessage: 'Required' }
const cases: Case[] = [
  { name: 'Checkbox', ui: <Checkbox label="Remember me" />, role: 'checkbox', frame: box },
  {
    name: 'Checkbox error',
    ui: <Checkbox label="Remember me" {...err} />,
    role: 'checkbox',
    frame: box,
  },
  { name: 'Radio', ui: <Radio label="Monthly" name="b" />, role: 'radio', frame: box },
  {
    name: 'Radio error',
    ui: <Radio label="Monthly" name="b" {...err} />,
    role: 'radio',
    frame: box,
  },
  { name: 'Toggle', ui: <Toggle label="Notifications" />, role: 'switch', frame: track },
  {
    name: 'Toggle error',
    ui: <Toggle label="Notifications" {...err} />,
    role: 'switch',
    frame: track,
  },
]

function mount(ui: ReactElement) {
  render(
    <>
      <button>Before</button>
      {ui}
    </>
  )
}

describe('r03 FIX-2: pointer focus draws no frame, keyboard focus does', () => {
  it.each(cases)(
    '$name: click on the drawn control, first interaction',
    async ({ ui, role, frame }) => {
      mount(ui)
      const input = screen.getByRole(role)
      await clickAndPark(frame(input))
      expect(document.activeElement).toBe(input)
      expect(input.matches(':focus-visible')).toBe(false)
      expect(readOutline(frame(input)).style).toBe('none')
    }
  )

  it.each(cases)('$name: Tab first, then click the drawn control', async ({ ui, role, frame }) => {
    mount(ui)
    screen.getByRole('button').focus()
    await userEvent.keyboard('{Tab}{Shift>}{Tab}{/Shift}')
    const input = screen.getByRole(role)
    await clickAndPark(frame(input))
    expect(document.activeElement).toBe(input)
    expect(readOutline(frame(input)).style).toBe('none')
  })

  it.each(cases)('$name: click on the text label', async ({ ui, role, frame }) => {
    mount(ui)
    const input = screen.getByRole(role)
    await clickAndPark(screen.getByText(/Remember me|Monthly|Notifications/))
    expect(document.activeElement).toBe(input)
    expect(readOutline(frame(input)).style).toBe('none')
  })

  it.each(cases)('$name: Tab draws the 2px solid frame', async ({ ui, role, frame }) => {
    mount(ui)
    await userEvent.click(screen.getByRole('button'))
    const input = screen.getByRole(role)
    await tabTo(input)
    expect(input.matches(':focus-visible')).toBe(true)
    expect(readOutline(frame(input))).toMatchObject({ style: 'solid', width: 2, alpha: 1 })
  })
})
