import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, it, expect } from 'vitest'
import { Breadcrumb } from '../components/breadcrumb/Breadcrumb'
import { Calendar } from '../components/calendar/Calendar'
import { CollapsibleSection } from '../components/collapsible-section/CollapsibleSection'
import { DataTable } from '../components/data-table/DataTable'
import { ImageUpload } from '../components/file-upload/ImageUpload'
import { Toast } from '../components/toast/Toast'
import { TenantSwitcher } from '../components/tenant-switcher/TenantSwitcher'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu/DropdownMenu'
import { Combobox } from '../components/combobox/Combobox'
import { Command, CommandItem, CommandList } from '../components/command-palette/CommandPalette'
import { userEvent } from 'vitest/browser'
import { Button } from '../components/button'
import { Input } from '../components/input/Input'
import { Checkbox } from '../components/checkbox/Checkbox'
import { Toggle } from '../components/toggle/Toggle'
import { resolveColor } from './__fixtures__/browser-color'
import { setTheme } from './__fixtures__/theme-matrix'
import { themePresets } from './presets'
import { themeToCSS } from './apply-theme'
import { themeFileToCSS } from './theme-file'
import { channelDistance, tokenColor } from './__fixtures__/browser-color'
import { clickAndPark, parkPointer, readOutline, tabTo } from './__fixtures__/interaction'
import { PRESET_CASES, SurfaceBlock, resetTheme } from './__fixtures__/theme-matrix'

// Implementer regression checks for contrast-focus (#15): a sample of the
// elements that used to keep the browser's default outline now draw the
// library frame, in the geometry the change assigns them. The full catalog,
// every theme and the contrast matrix are the acceptance suite's job.

const DEFAULT_LIGHT = PRESET_CASES.find((themed) => themed.id === 'default light')!.tokens
const RING = tokenColor(DEFAULT_LIGHT.ring)
const noop = () => {}
// 1×1 white PNG: the scrim must be what makes the white frame visible.
const WHITE_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII='

afterEach(async () => {
  cleanup()
  resetTheme()
  await parkPointer()
})

async function expectFrame(target: Element, offset: number, color = RING) {
  await tabTo(target)
  const outline = readOutline(target)
  expect(outline).toMatchObject({ style: 'solid', width: 2, offset, alpha: 1 })
  expect(channelDistance(outline.color, color)).toBeLessThanOrEqual(1)
}

describe('library frame on elements once left on the browser outline', () => {
  it('outset: a Breadcrumb link and the Calendar month buttons', async () => {
    render(
      <SurfaceBlock surface="background">
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Here' }]} />
        <Calendar value={new Date(2026, 0, 15)} onChange={noop} />
      </SurfaceBlock>
    )
    await expectFrame(screen.getByRole('link', { name: /home/i }), 2)
    await expectFrame(screen.getAllByRole('button')[0], 2)
  })

  it('inset: CollapsibleSection header and a clickable DataTable row', async () => {
    render(
      <SurfaceBlock surface="background">
        <CollapsibleSection title="Details">Body</CollapsibleSection>
        <DataTable
          data={[{ id: 1, name: 'Alpha' }]}
          columns={[{ key: 'name', header: 'Name' }]}
          getRowKey={(row) => row.id}
          onRowClick={noop}
        />
      </SurfaceBlock>
    )
    await expectFrame(screen.getByRole('button', { name: /details/i }), -2)
    await expectFrame(screen.getByText('Alpha').closest('tr')!, -2)
  })

  it('inset: TenantSwitcher option', async () => {
    render(
      <SurfaceBlock surface="background">
        <TenantSwitcher
          tenants={[
            { id: 'a', name: 'Acme' },
            { id: 'b', name: 'Globex' },
          ]}
          value={null}
          onChange={noop}
          showAllOption
        />
      </SurfaceBlock>
    )
    const trigger = screen.getAllByRole('button')[0]
    await expectFrame(trigger, 2)
    await clickAndPark(trigger)
    const option = await screen.findByRole('button', { name: /globex/i })
    await expectFrame(option, -2)
  })

  it('a pointer click on a converted button shows no frame', async () => {
    render(
      <SurfaceBlock surface="background">
        <Calendar value={new Date(2026, 0, 15)} onChange={noop} />
      </SurfaceBlock>
    )
    const previous = screen.getAllByRole('button')[0]
    await clickAndPark(previous)
    expect(readOutline(previous).style).toBe('none')
  })
})

describe('focus made visible where it was hidden', () => {
  it('Toast close turns opaque on keyboard focus', async () => {
    render(
      <SurfaceBlock surface="card">
        <Toast id="t" title="Saved" duration={0} onClose={noop} />
      </SurfaceBlock>
    )
    const close = screen.getByRole('button', { name: /close/i })
    expect(getComputedStyle(close).opacity).toBe('0.7')
    await expectFrame(close, 2)
    expect(getComputedStyle(close).opacity).toBe('1')
  })

  it('ImageUpload: the scrim shows and the frame is white while a button inside has keyboard focus', async () => {
    render(
      <SurfaceBlock surface="background">
        <ImageUpload value={[WHITE_PIXEL]} max={1} onRemove={noop} />
      </SurfaceBlock>
    )
    const replace = screen.getByRole('button', { name: /replace|更換/i })
    const scrim = replace.parentElement!
    expect(getComputedStyle(scrim).opacity).toBe('0')
    await expectFrame(replace, 0, [255, 255, 255])
    expect(getComputedStyle(scrim).opacity).toBe('1')
  })

  it('ImageUpload grid: the remove button shows with a white frame on keyboard focus', async () => {
    render(
      <SurfaceBlock surface="background">
        <ImageUpload value={[WHITE_PIXEL, WHITE_PIXEL + '#2']} max={4} onRemove={noop} />
      </SurfaceBlock>
    )
    const [remove] = screen.getAllByRole('button', { name: /remove|移除/i })
    expect(getComputedStyle(remove).opacity).toBe('0')
    await expectFrame(remove, 0, [255, 255, 255])
    expect(getComputedStyle(remove).opacity).toBe('1')
  })
})

describe('the highlighted menu item draws the tight frame (contrast-focus #10)', () => {
  function frameOf(item: Element) {
    const outline = readOutline(item)
    expect(outline).toMatchObject({ style: 'solid', width: 2, offset: 0, alpha: 1 })
    expect(channelDistance(outline.color, RING)).toBeLessThanOrEqual(1)
  }

  it('DropdownMenu: arrow keys and pointer both frame the highlighted item, and only it', async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
          <DropdownMenuItem>Two</DropdownMenuItem>
          <DropdownMenuItem destructive>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    await tabTo(screen.getByText('Open'))
    await userEvent.keyboard('{Enter}')
    const one = await screen.findByRole('menuitem', { name: 'One' })
    await userEvent.keyboard('{ArrowDown}')
    const two = screen.getByRole('menuitem', { name: 'Two' })
    expect(two).toHaveAttribute('data-highlighted')
    frameOf(two)
    expect(readOutline(one).style).toBe('none')
    const destructive = screen.getByRole('menuitem', { name: 'Delete' })
    await userEvent.hover(destructive)
    frameOf(destructive)
    expect(readOutline(two).style).toBe('none')
  })

  it('Combobox: the active option is framed', async () => {
    render(
      <Combobox
        options={[
          { value: 'a', label: 'Apple' },
          { value: 'b', label: 'Banana' },
        ]}
      />
    )
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const input = await screen.findByPlaceholderText('Search...')
    await userEvent.keyboard('{ArrowDown}')
    const active = document.getElementById(input.getAttribute('aria-activedescendant') ?? '')!
    expect(active).not.toBeNull()
    frameOf(active)
    for (const option of screen.getAllByRole('option')) {
      if (option !== active) expect(readOutline(option).style).toBe('none')
    }
  })

  it('CommandPalette: the selected item is framed', async () => {
    render(
      <Command>
        <CommandList>
          <CommandItem>First</CommandItem>
          <CommandItem>Second</CommandItem>
        </CommandList>
      </Command>
    )
    const [first, second] = screen.getAllByRole('option')
    expect(first).toHaveAttribute('data-selected', 'true')
    frameOf(first)
    expect(readOutline(second).style).toBe('none')
  })
})

describe('primary as text paints the link color (contrast-focus #16)', () => {
  const textColor = () => resolveColor(getComputedStyle(screen.getByRole('button')).color).rgb

  it('violet dark: a link button takes --link', () => {
    setTheme({ theme: themePresets.violet, mode: 'dark' })
    render(<Button variant="link">Details</Button>)
    expect(channelDistance(textColor(), tokenColor('250 100% 76%'))).toBeLessThanOrEqual(1)
  })

  it('ocean dark (link is the primary): a link button takes the primary', () => {
    setTheme({ theme: themePresets.ocean, mode: 'dark' })
    render(<Button variant="link">Details</Button>)
    expect(
      channelDistance(textColor(), tokenColor(themePresets.ocean.dark.primary))
    ).toBeLessThanOrEqual(1)
  })

  it('a 0.24 brand stylesheet that only overrides --primary keeps its primary as the link color', () => {
    document.documentElement.style.setProperty('--primary', '160 84% 39%')
    render(<Button variant="link">Details</Button>)
    expect(channelDistance(textColor(), tokenColor('160 84% 39%'))).toBeLessThanOrEqual(1)
  })

  // verify round-01 FIX-1 (AC-45): delivered as a `:root {…} .dark {…}`
  // stylesheet, the light block's --link must not stay in effect under
  // <html class="dark">. The full matrix is link-css-delivery.test.ts.
  describe('a theme delivered as CSS, in dark mode', () => {
    let sheet: HTMLStyleElement | undefined
    afterEach(() => {
      sheet?.remove()
      sheet = undefined
    })
    function useStylesheet(css: string) {
      sheet = document.createElement('style')
      sheet.textContent = css
      document.head.appendChild(sheet)
      document.documentElement.classList.add('dark')
    }

    it('themeFileToCSS({ primary: "#10b981" }) (`theme apply`): the dark primary, not the light link', () => {
      useStylesheet(themeFileToCSS({ primary: '#10b981' }))
      render(<Button variant="link">Details</Button>)
      expect(channelDistance(textColor(), tokenColor('160 84% 47%'))).toBeLessThanOrEqual(1)
    })

    it.each(['ocean', 'forest'] as const)('themeToCSS(%s): the dark primary', (name) => {
      useStylesheet(themeToCSS(themePresets[name]))
      render(<Button variant="link">Details</Button>)
      expect(
        channelDistance(textColor(), tokenColor(themePresets[name].dark.primary))
      ).toBeLessThanOrEqual(1)
    })
  })
})

describe('control borders paint the input token (contrast-focus #11)', () => {
  it.each(['light', 'dark'] as const)(
    'default %s: Input border, Checkbox box, Switch track',
    (mode) => {
      setTheme({ theme: themePresets.default, mode })
      const { container } = render(
        <SurfaceBlock surface="background">
          <Input aria-label="Name" />
          <Checkbox label="Agree" />
          <Toggle aria-label="On" />
        </SurfaceBlock>
      )
      const input = tokenColor(themePresets.default[mode].input)
      const painted = (color: string) => resolveColor(color).rgb
      const textbox = screen.getByRole('textbox')
      expect(
        channelDistance(painted(getComputedStyle(textbox).borderTopColor), input)
      ).toBeLessThanOrEqual(1)
      const box = container.querySelector('.border-input:not(input)')!
      expect(
        channelDistance(painted(getComputedStyle(box).borderTopColor), input)
      ).toBeLessThanOrEqual(1)
      const track = container.querySelector('.bg-input')!
      expect(
        channelDistance(painted(getComputedStyle(track).backgroundColor), input)
      ).toBeLessThanOrEqual(1)
    }
  )
})
