import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { Combobox, type ComboboxProps } from './Combobox'
import { FormControl, FormField, FormMessage } from '../form'

// api-extensions AC-78 and AC-97, written by the verifier. Every name here is
// Chromium's own (CDP Accessibility.getPartialAXTree through the getAXName
// browser command) — toHaveAccessibleName / ariaSnapshot are JavaScript
// accname and are deliberately not used. Skipped under jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function ax(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
}

const OPTIONS = [
  { value: 'tw', label: '台灣' },
  { value: 'jp', label: '日本' },
]

describe.skipIf(!realBrowser)('AC-97 getAXName measures Chromium', () => {
  it('AC-97: dialog labelled by a combobox gets the value "台灣" (not the JS accname "國家")', async () => {
    render(
      <>
        <label htmlFor="t">國家</label>
        <button
          id="t"
          role="combobox"
          aria-expanded="true"
          aria-controls="dlg"
          aria-labelledby="t v"
        >
          <span id="v">台灣</span>
        </button>
        <div role="dialog" id="dlg" aria-labelledby="t" />
      </>
    )
    const r = await ax('#dlg')
    expect(r).not.toBeNull()
    expect(r!.role).toBe('dialog')
    expect(r!.name).toBe('台灣')
    expect(typeof r!.description).toBe('string')
  })

  it('AC-97: role, name and description are returned; unknown selector -> null', async () => {
    render(
      <>
        <button id="b" aria-describedby="d">
          Save
        </button>
        <p id="d">Writes to disk</p>
      </>
    )
    expect(await ax('#b')).toEqual({ role: 'button', name: 'Save', description: 'Writes to disk' })
    expect(await ax('#nope')).toBeNull()
  })
})

type Branch = { name: string; ui: (p: Partial<ComboboxProps>) => ReactNode; popup: string }
const BRANCHES: Branch[] = [
  {
    name: 'aria-labelledby',
    ui: (p) => (
      <>
        <span id="lbl">國家</span>
        <Combobox options={OPTIONS} aria-labelledby="lbl" {...p} />
      </>
    ),
    popup: '國家',
  },
  {
    name: 'aria-label',
    ui: (p) => <Combobox options={OPTIONS} aria-label="國家" {...p} />,
    popup: '國家',
  },
  {
    name: '<label for> with an aria-hidden asterisk',
    ui: (p) => (
      <>
        <label htmlFor="country">
          國家 <span aria-hidden="true">*</span>
        </label>
        <Combobox options={OPTIONS} id="country" {...p} />
      </>
    ),
    popup: '國家',
  },
  { name: 'no label', ui: (p) => <Combobox options={OPTIONS} {...p} />, popup: 'Select...' },
]

describe.skipIf(!realBrowser)('AC-78 Combobox names in Chromium (CDP)', () => {
  it.each(BRANCHES.slice(0, 3))('AC-78: trigger via $name -> "國家 台灣"', async ({ ui }) => {
    render(ui({ value: 'tw' }))
    expect(await ax('button[role="combobox"]')).toMatchObject({
      role: 'combobox',
      name: '國家 台灣',
    })
  })

  it.each(BRANCHES)(
    'AC-78: popup via $name -> "$popup", never the value',
    async ({ ui, popup }) => {
      const user = userEvent.setup()
      render(ui({ value: 'tw' }))
      await user.click(screen.getByRole('combobox'))
      await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
      const r = await ax('[role="dialog"]')
      expect(r).not.toBeNull()
      expect(r!.name).toBe(popup)
      expect(r!.name).not.toBe('台灣')
      expect(r!.name).not.toContain('台灣')
    }
  )

  it('AC-78: popup in FormField is the field label', async () => {
    const user = userEvent.setup()
    render(
      <FormField label="國家" required errorMessage="必填">
        <FormControl>
          <Combobox options={OPTIONS} value="tw" />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const t = await ax('button[role="combobox"]')
    expect(t!.name).toBe('國家 台灣')
    expect(t!.description).toContain('必填')
    await user.click(screen.getByRole('combobox'))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    expect((await ax('[role="dialog"]'))!.name).toBe('國家')
  })

  it('AC-76 (Chromium half): search input is named by the search placeholder', async () => {
    const user = userEvent.setup()
    render(<Combobox options={OPTIONS} aria-label="國家" searchPlaceholder="找國家" />)
    await user.click(screen.getByRole('combobox'))
    await waitFor(() => expect(document.querySelector('[role="dialog"] input')).not.toBeNull())
    expect((await ax('[role="dialog"] input'))!.name).toBe('找國家')
  })

  // Review probe (no AC pins this): `id` for styling/tests with no <label>.
  it('review: id without any <label> — Chromium trigger name is non-empty', async () => {
    render(<Combobox options={OPTIONS} id="lonely" value="tw" />)
    const r = await ax('#lonely')
    // round-01 F1: Chromium reads the value twice ("台灣 台灣"); the baseline
    // was "台灣". Asserted in trigger-naming.acceptance.keyboard.test.tsx.
    expect(r!.name).not.toBe('')
  })
})
