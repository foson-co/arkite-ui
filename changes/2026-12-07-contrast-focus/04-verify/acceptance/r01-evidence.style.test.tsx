// contrast-focus round-01 verifier — AC-43 gate-B screenshots.
// Run on the candidate (VITE_R01_TAG=cand) and with the 2a75735 product files
// checked out (VITE_R01_TAG=base), Chromium, through vitest.r01.config.ts with
// R01_ENGINES=chromium (its browser context is 1600×1000 so a 1440×900 frame is
// captured unscaled). Images land in 04-verify/evidence/; index.html there
// pairs them.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Button } from '../components/button'
import { Input } from '../components/input/Input'
import { Checkbox } from '../components/checkbox/Checkbox'
import { Radio } from '../components/radio/Radio'
import { Switch } from '../components/switch'
import { SegmentedControl } from '../components/segmented-control/SegmentedControl'
import { Sidebar, SidebarContent, SidebarItem } from '../components/sidebar/Sidebar'
import { Calendar } from '../components/calendar/Calendar'
import { Steps } from '../components/steps/Steps'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu/DropdownMenu'
import { Combobox } from '../components/combobox/Combobox'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../components/command-palette/CommandPalette'
import { ImageUpload } from '../components/file-upload/ImageUpload'
import { Tree } from '../components/tree/Tree'
import {
  PRESET_CASES,
  SurfaceBlock,
  brandCases,
  resetTheme,
  setTheme,
  type ThemeCase,
} from '../theme/__fixtures__/theme-matrix'
import { CATALOG, WHITE_PIXEL } from './r01-catalog'
import { useToastStore } from '../components/toast/toast-store'
import { themeFileToCSS } from '../theme/theme-file'
import { park, pressTab, tabUntil } from './r01-lib'

const TAG = (import.meta.env.VITE_R01_TAG as string | undefined) ?? 'cand'
const OUT = '../../changes/2026-12-07-contrast-focus/04-verify/evidence'
const noop = () => {}
const NO_MOTION = '*,*::before,*::after{transition:none!important;animation:none!important}'

const THEMES: ThemeCase[] = [...PRESET_CASES, ...brandCases('#2563eb'), ...brandCases('#10b981')]
const slug = (id: string) => id.replace('#', '').replace(/\s+/g, '-')

afterEach(async () => {
  cleanup()
  useToastStore.getState().clearToasts()
  resetTheme()
  await park()
})

function Overview() {
  const form = (
    <div style={{ display: 'grid', gap: 10, width: 320 }}>
      <Input aria-label="Empty input" placeholder="Empty Input" />
      <Checkbox label="Checkbox (unchecked)" />
      <Radio name="ov" label="Radio (unselected)" />
      <Switch label="Switch (off)" />
      <div>
        <Button variant="outline">Outline button</Button>
      </div>
      <SegmentedControl
        defaultValue="a"
        options={[
          { value: 'a', label: 'Day' },
          { value: 'b', label: 'Week' },
          { value: 'c', label: 'Month' },
        ]}
      />
    </div>
  )
  return (
    <div
      style={{
        width: 1440,
        height: 900,
        display: 'flex',
        gap: 24,
        padding: 24,
        boxSizing: 'border-box',
        background: 'hsl(var(--background))',
        color: 'hsl(var(--foreground))',
        fontFamily: 'system-ui',
      }}
    >
      <div style={{ height: 852, display: 'flex' }}>
        <Sidebar>
          <SidebarContent>
            <SidebarItem active>Active item (link)</SidebarItem>
            <SidebarItem>Other item</SidebarItem>
          </SidebarContent>
        </Sidebar>
      </div>
      <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
        <div style={{ fontSize: 12 }}>
          {TAG === 'base'
            ? 'BASE 2a75735 (0.24.x + hover-signals)'
            : 'CANDIDATE b97d3b4 (contrast-focus)'}
        </div>
        <SurfaceBlock surface="background">{form}</SurfaceBlock>
        <SurfaceBlock surface="card">{form}</SurfaceBlock>
      </div>
      <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
        <SurfaceBlock surface="card">
          <Button variant="link">Link-variant button</Button>
          <Steps
            steps={[{ label: 'Done' }, { label: 'Current' }, { label: 'Next' }]}
            currentStep={1}
          />
        </SurfaceBlock>
        <SurfaceBlock surface="card">
          <Calendar />
        </SurfaceBlock>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Actions</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem destructive>Delete (destructive)</DropdownMenuItem>
            <DropdownMenuItem>Archive</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

function withNoMotion() {
  const s = document.createElement('style')
  s.textContent = NO_MOTION
  document.head.appendChild(s)
  return () => s.remove()
}

describe(`AC-43 evidence (${TAG})`, () => {
  it.each(THEMES)(
    'overview $id: form, link, Sidebar, DropdownMenu with the 2nd item keyboard-active',
    async (themed) => {
      await page.viewport(1440, 900)
      const restore = withNoMotion()
      setTheme(themed)
      render(<Overview />)
      const trigger = screen.getByRole('button', { name: 'Actions' })
      trigger.focus()
      await userEvent.keyboard('{Enter}')
      await userEvent.keyboard('{ArrowDown}')
      await page.screenshot({ path: `${OUT}/overview-${TAG}-${slug(themed.id)}.png` })
      await userEvent.keyboard('{Escape}')
      restore()
    }
  )

  const GALLERY_THEMES = THEMES.filter((t) =>
    ['default light', 'default dark', '#10b981 light', 'violet dark'].includes(t.id)
  )
  // one keyboard-focused element per Appendix A file
  const perFile = new Map<string, (typeof CATALOG)[number]>()
  for (const r of CATALOG) if (!perFile.has(r.file) && !r.exception) perFile.set(r.file, r)
  const picks = [...perFile.values()]

  for (const themed of GALLERY_THEMES)
    it.each(picks)(`focus ${themed.id}: row $n $file`, async (row) => {
      await page.viewport(1000, 700)
      const restore = withNoMotion()
      setTheme(themed)
      const { container } = render(
        <div
          data-shot
          style={{ display: 'inline-block', padding: 8, background: 'hsl(var(--background))' }}
        >
          {row.scene(row.surfaces[0])}
        </div>
      )
      if (row.open) await row.open()
      await park()
      const target = row.target()
      try {
        await tabUntil(target)
      } catch {
        // base: some of these were not reachable the same way; screenshot anyway
      }
      const shotEl =
        row.open || row.popup || row.n === 34 || row.n === 35
          ? document.body
          : (container.querySelector('[data-shot]') as HTMLElement)
      await page.screenshot({
        element: shotEl,
        path: `${OUT}/focus-${TAG}-${slug(themed.id)}-row${row.n}.png`,
      })
      restore()
    })

  it.each(['#10b981', '#f59e0b'])(
    'fix1 %s: themeFileToCSS() CSS (what `theme apply` writes), html.dark — link text',
    async (hex) => {
      await page.viewport(1000, 700)
      const restore = withNoMotion()
      const css = document.createElement('style')
      css.textContent = themeFileToCSS({ primary: hex })
      document.head.appendChild(css)
      document.documentElement.classList.add('dark')
      render(
        <div
          data-shot
          style={{
            display: 'flex',
            gap: 24,
            padding: 24,
            width: 640,
            background: 'hsl(var(--background))',
            color: 'hsl(var(--foreground))',
            fontFamily: 'system-ui',
          }}
        >
          <div style={{ height: 120, display: 'flex' }}>
            <Sidebar>
              <SidebarContent>
                <SidebarItem active>Active item</SidebarItem>
              </SidebarContent>
            </Sidebar>
          </div>
          <div>
            <div style={{ fontSize: 12, marginBottom: 8 }}>
              {TAG} · themeFileToCSS({hex}) · dark
            </div>
            <Button variant="link">Link-variant button</Button>
          </div>
        </div>
      )
      await park()
      await page.screenshot({
        element: document.querySelector('[data-shot]') as HTMLElement,
        path: `${OUT}/fix1-${TAG}-${hex.slice(1)}-dark.png`,
      })
      css.remove()
      restore()
    }
  )

  for (const themed of GALLERY_THEMES) {
    it(`menus ${themed.id}: Combobox active option, CommandPalette selected item`, async () => {
      await page.viewport(1000, 700)
      const restore = withNoMotion()
      setTheme(themed)
      render(
        <div
          style={{
            display: 'flex',
            gap: 24,
            padding: 16,
            background: 'hsl(var(--background))',
            width: 900,
            height: 320,
          }}
          data-shot
        >
          <Combobox
            options={[
              { value: 'a', label: 'Apple' },
              { value: 'b', label: 'Banana' },
              { value: 'c', label: 'Cherry' },
            ]}
            placeholder="Fruit"
          />
          <div style={{ width: 320, border: '1px solid hsl(var(--border))' }}>
            <Command>
              <CommandInput placeholder="Search" />
              <CommandList>
                <CommandGroup heading="Go">
                  <CommandItem>Dashboard</CommandItem>
                  <CommandItem>Settings</CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </div>
        </div>
      )
      await userEvent.click(screen.getByPlaceholderText('Search'))
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.click(screen.getAllByRole('combobox').find((c) => c.tagName === 'BUTTON')!)
      await userEvent.keyboard('{ArrowDown}')
      await park()
      await page.screenshot({ path: `${OUT}/menus-${TAG}-${slug(themed.id)}.png` })
      restore()
    })

    it(`image + tree ${themed.id}: ImageUpload scrim button focused; Tree selected-row expand button focused`, async () => {
      await page.viewport(1000, 700)
      const restore = withNoMotion()
      setTheme(themed)
      render(
        <div
          data-shot
          style={{
            display: 'flex',
            gap: 24,
            padding: 16,
            background: 'hsl(var(--background))',
            width: 700,
          }}
        >
          <ImageUpload value={[WHITE_PIXEL]} max={1} onRemove={noop} />
          <ImageUpload value={[WHITE_PIXEL, WHITE_PIXEL]} max={4} onRemove={noop} />
          <div style={{ width: 240 }}>
            <Tree
              data={[
                { key: 'a', label: 'Selected row', children: [{ key: 'a1', label: 'Child' }] },
                { key: 'b', label: 'Other' },
              ]}
              defaultSelectedKey="a"
            />
          </div>
        </div>
      )
      await park()
      await tabUntil(screen.getByRole('button', { name: /replace/i }))
      await page.screenshot({ path: `${OUT}/image-${TAG}-${slug(themed.id)}-replace.png` })
      await tabUntil(screen.getAllByRole('button', { name: /remove image/i })[0])
      await page.screenshot({ path: `${OUT}/image-${TAG}-${slug(themed.id)}-multi-remove.png` })
      // Tree expand button is tabIndex -1 (rev 3): keyboard modality, then focus()
      await pressTab()
      screen.getAllByRole('button', { name: /expand|collapse/i })[0].focus()
      await page.screenshot({ path: `${OUT}/tree-${TAG}-${slug(themed.id)}-expand.png` })
      restore()
    })
  }
})
