// contrast-focus round-01 independent verifier — AC-04 Tab walk (and the
// recordings AC-30 / AC-35 / AC-37 compare against the base build).
//
// A page renders every Appendix A component plus the interaction-signals
// Appendix B components; Tab walks it end to end, then each popup is opened and
// walked on its own (Radix menus and popovers trap or close on Tab, so they
// cannot all be open while the page is walked). At every stop the focused
// element and its indicator are read in the ten preset themes.
//
// Run twice: on the candidate (VITE_R01_TAG=cand) and with the base product
// files of 2a75735 checked out (VITE_R01_TAG=base); r01-compare.test.ts
// compares the two recordings. Assertions about the candidate only run when
// the tag is `cand`.
import { cleanup, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import type { ReactElement } from 'react'
import { Button } from '../components/button'
import { CopyButton } from '../components/copy-button/CopyButton'
import { Card } from '../components/card/Card'
import { Input } from '../components/input/Input'
import { Textarea } from '../components/textarea/Textarea'
import { Select } from '../components/select/Select'
import { NumberInput } from '../components/number-input/NumberInput'
import { SearchInput } from '../components/search-input/SearchInput'
import { PinInput } from '../components/pin-input/PinInput'
import { Combobox } from '../components/combobox/Combobox'
import { TagInput } from '../components/tag-input/TagInput'
import { ColorPicker } from '../components/color-picker/ColorPicker'
import { Checkbox, CheckboxCard } from '../components/checkbox'
import { Radio } from '../components/radio/Radio'
import { Switch } from '../components/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/tabs/Tabs'
import { SegmentedControl } from '../components/segmented-control/SegmentedControl'
import { Sidebar, SidebarContent, SidebarItem, SidebarToggle } from '../components/sidebar/Sidebar'
import { PageHeader } from '../components/page-header/PageHeader'
import { Alert } from '../components/alert/Alert'
import { Pagination } from '../components/pagination/Pagination'
import { Navbar, NavbarContent, NavbarItem, NavbarLink } from '../components/navbar/Navbar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu/DropdownMenu'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../components/command-palette/CommandPalette'
import { Popover, PopoverContent, PopoverTrigger } from '../components/popover/Popover'
import { PRESET_CASES, resetTheme, setTheme } from '../theme/__fixtures__/theme-matrix'
import { resolveColor } from '../theme/__fixtures__/browser-color'
import { CATALOG } from './r01-catalog'
import { IS_WEBKIT, outline, park, pressTab, surfaceAt, type Outline } from './r01-lib'

const TAG = (import.meta.env.VITE_R01_TAG as string | undefined) ?? 'cand'
const ENGINE = IS_WEBKIT ? 'webkit' : 'chromium'
const noop = () => {}
const NO_MOTION = '*,*::before,*::after{transition:none!important;animation:none!important}'

let style: HTMLStyleElement
beforeAll(async () => {
  await page.viewport(1200, 700)
  style = document.createElement('style')
  style.textContent = NO_MOTION
  document.head.appendChild(style)
})
afterAll(() => style.remove())
afterEach(async () => {
  cleanup()
  resetTheme()
  await park()
})

interface Stop {
  seg: string
  i: number
  key: string
  active: Outline
  visible: boolean
  indicatorKey: string | null
  themes: Record<
    string,
    { activeStyle: string; ind: Outline | null; surface: [number, number, number] | null }
  >
}

const record: { tag: string; engine: string; stops: Stop[]; extra: Record<string, unknown> } = {
  tag: TAG,
  engine: ENGINE,
  stops: [],
  extra: {},
}

function keyOf(el: Element | null): string {
  if (!el) return 'null'
  const sec = el.closest('[data-sec]')?.getAttribute('data-sec') ?? '-'
  const role = el.getAttribute('role') ?? ''
  const label = (
    el.getAttribute('aria-label') ??
    el.getAttribute('placeholder') ??
    el.textContent ??
    ''
  )
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 24)
  return `${sec}|${el.tagName.toLowerCase()}${role ? `[${role}]` : ''}|${label}`
}

/** Painted area larger than the 1×1 `sr-only` clip. */
function visible(el: Element): boolean {
  const r = el.getBoundingClientRect()
  return (
    r.width > 2 &&
    r.height > 2 &&
    getComputedStyle(el).clipPath !== 'inset(50%)' &&
    !/rect\(0px/.test(getComputedStyle(el).clip)
  )
}

/** The element drawing the focus indicator for `active`. */
function indicatorOf(active: Element): Element | null {
  const framed = (el: Element | null | undefined) => {
    if (!el) return false
    const o = outline(el)
    return o.style !== 'none' && o.width > 0 && visible(el)
  }
  if (framed(active)) return active
  const candidates: Element[] = []
  if (active.nextElementSibling) candidates.push(active.nextElementSibling)
  for (let p = active.parentElement, n = 0; p && n < 4; p = p.parentElement, n++) candidates.push(p)
  candidates.push(...Array.from(active.querySelectorAll('*')).slice(0, 30))
  return candidates.find(framed) ?? null
}

async function readStop(seg: string, i: number, active: Element) {
  const ind = indicatorOf(active)
  const stop: Stop = {
    seg,
    i,
    key: keyOf(active),
    active: outline(active),
    visible: visible(active),
    indicatorKey: ind ? (ind === active ? 'self' : keyOf(ind)) : null,
    themes: {},
  }
  for (const themed of PRESET_CASES) {
    setTheme(themed)
    const indNow = indicatorOf(active)
    stop.themes[themed.id] = {
      activeStyle: getComputedStyle(active).outlineStyle,
      ind: indNow ? outline(indNow) : null,
      surface: indNow ? surfaceAt(indNow, { behind: true }) : null,
    }
  }
  resetTheme()
  record.stops.push(stop)
}

async function walk(
  seg: string,
  { limit = 400, within }: { limit?: number; within?: () => Element | null } = {}
) {
  const seen = new Set<Element>()
  let first: Element | null = null
  for (let i = 0; i < limit; i++) {
    await pressTab()
    const active = document.activeElement
    if (!active || active === document.body) continue
    if (within) {
      const box = within()
      if (!box || !box.contains(active)) break
    }
    if (active === first) break
    first ??= active
    if (seen.has(active)) continue
    seen.add(active)
    await readStop(seg, record.stops.filter((s) => s.seg === seg).length, active)
  }
}

const Sec = ({ id, children }: { id: string; children: ReactElement | ReactElement[] }) => (
  <section data-sec={id} style={{ padding: 16, background: 'hsl(var(--background))' }}>
    {children}
  </section>
)

function AppendixB() {
  return (
    <>
      <Sec id="buttons">
        <Button>Default</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Linkish</Button>
        <CopyButton value="x" aria-label="copy" />
        <Card interactive onClick={noop}>
          card
        </Card>
      </Sec>
      <Sec id="fields">
        <Input aria-label="input" />
        <Textarea aria-label="textarea" />
        <Select aria-label="select" options={[{ value: 'a', label: 'A' }]} />
        <NumberInput aria-label="number" />
        <SearchInput aria-label="search" defaultValue="q" />
        <PinInput length={2} />
        <Combobox options={[{ value: 'a', label: 'A' }]} placeholder="combo" />
        <TagInput value={['one']} onChange={noop} />
        <ColorPicker value="#ff0000" onChange={noop} />
      </Sec>
      <Sec id="choices">
        <Checkbox label="check" />
        <Radio name="r" label="radio" />
        <CheckboxCard label="card check" />
        <Switch label="switch" />
        <SegmentedControl
          defaultValue="a"
          options={[
            { value: 'a', label: 'Day' },
            { value: 'b', label: 'Week' },
          ]}
        />
      </Sec>
      <Sec id="nav">
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Tab A</TabsTrigger>
            <TabsTrigger value="b">Tab B</TabsTrigger>
          </TabsList>
          <TabsContent value="a">panel</TabsContent>
        </Tabs>
        <div style={{ height: 160, display: 'flex' }}>
          <Sidebar>
            <SidebarContent>
              <SidebarItem active>Home</SidebarItem>
              <SidebarItem>Other</SidebarItem>
            </SidebarContent>
            <SidebarToggle />
          </Sidebar>
        </div>
        <PageHeader title="Title" onBack={noop} />
        <Alert title="Note" dismissible onClose={noop} />
        <Pagination
          currentPage={2}
          totalPages={5}
          onPageChange={noop}
          pageSize={10}
          onPageSizeChange={noop}
        />
        <Navbar>
          <NavbarContent>
            <NavbarItem active>
              <NavbarLink href="#n">Navlink</NavbarLink>
            </NavbarItem>
          </NavbarContent>
        </Navbar>
      </Sec>
    </>
  )
}

/** Appendix A components, popups closed (one scene per file, deduplicated). */
function AppendixA() {
  const seen = new Set<string>()
  const scenes = CATALOG.filter((r) => !r.open && !r.popup && r.n !== 47).filter((r) => {
    const k = r.scene.toString()
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
  return (
    <>
      {scenes.map((r) => (
        <Sec key={r.n} id={`A${r.n}`}>
          {r.scene(r.surfaces[0])}
        </Sec>
      ))}
    </>
  )
}

describe(`AC-04 Tab walk (${TAG}, ${ENGINE})`, () => {
  it('page: every Appendix A component and the Appendix B components', async () => {
    render(
      <div>
        <AppendixB />
        <AppendixA />
      </div>
    )
    await park()
    await walk('page', { limit: 400 })
    expect(record.stops.filter((s) => s.seg === 'page').length).toBeGreaterThan(60)
  }, 600_000)

  // Popups walked on their own, each opened with the pointer first.
  const POPUPS = CATALOG.filter((r) => r.open || r.popup)
  const seenPopup = new Set<string>()
  for (const r of POPUPS) {
    const key = `${r.file}:${(r.open ?? r.scene).toString()}`
    if (seenPopup.has(key)) continue
    seenPopup.add(key)
    it(`popup: row ${r.n} ${r.file} ${r.what}`, async () => {
      render(<div data-sec={`P${r.n}`}>{r.scene(r.surfaces[0])}</div>)
      if (r.open) await r.open()
      await park()
      await walk(`popup-${r.n}`, { limit: 40 })
    })
  }

  it('popup: DropdownMenu (keyboard open, arrow keys) and the menu content', async () => {
    render(
      <div data-sec="menu">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Actions</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem destructive>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    )
    const trigger = screen.getByRole('button', { name: 'Actions' })
    while (document.activeElement !== trigger) await pressTab()
    await readStop('menu', 0, trigger)
    await userEvent.keyboard('{Enter}')
    await readStop('menu', 1, document.activeElement!)
    await userEvent.keyboard('{ArrowDown}')
    await readStop('menu', 2, document.activeElement!)
    await userEvent.keyboard('{Escape}')
    // implementer's risk: pointer-opened menu focuses the content container
    await userEvent.click(trigger)
    await park()
    const content = document.querySelector('[role="menu"]')!
    record.extra.menuContentAfterPointerOpen = {
      focused: document.activeElement === content,
      focusVisible: content.matches(':focus-visible'),
      outline: outline(content),
    }
    await userEvent.keyboard('{Escape}')
  })

  it('popup: Combobox and CommandPalette inputs (AC-21 exceptions)', async () => {
    render(
      <div data-sec="cmd">
        <Combobox options={[{ value: 'a', label: 'Apple' }]} placeholder="combo2" />
        <Command>
          <CommandInput placeholder="Search" />
          <CommandList>
            <CommandGroup heading="Go">
              <CommandItem>Dashboard</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
        <Popover>
          <PopoverTrigger>Pop</PopoverTrigger>
          <PopoverContent>Body</PopoverContent>
        </Popover>
      </div>
    )
    const combo = screen.getAllByRole('combobox').find((c) => c.tagName === 'BUTTON')!
    while (document.activeElement !== combo) await pressTab()
    await userEvent.keyboard('{Enter}')
    await readStop('cmd', 0, document.activeElement!)
    await userEvent.keyboard('{Escape}')
    const search = screen.getByPlaceholderText('Search')
    while (document.activeElement !== search) await pressTab()
    await readStop('cmd', 1, search)
    const pop = screen.getByRole('button', { name: 'Pop' })
    while (document.activeElement !== pop) await pressTab()
    await userEvent.keyboard('{Enter}')
    await readStop('cmd', 2, document.activeElement!)
  })

  it('records AC-30 primary button and AC-37 item hover fills (ten themes)', async () => {
    render(
      <div data-sec="hover" style={{ padding: 16 }}>
        <Button>Primary</Button>
      </div>
    )
    const btn = screen.getByRole('button', { name: 'Primary' })
    const out: Record<string, unknown> = {}
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      const rest = { bg: getComputedStyle(btn).backgroundColor, color: getComputedStyle(btn).color }
      await userEvent.hover(btn)
      const hover = {
        bg: getComputedStyle(btn).backgroundColor,
        color: getComputedStyle(btn).color,
      }
      await park()
      out[themed.id] = { rest, hover }
    }
    record.extra.primaryButton = out
    cleanup()
    resetTheme()

    // AC-37: pointer on a DropdownMenu item, Combobox option, CommandPalette item
    render(
      <div data-sec="items">
        <DropdownMenu>
          <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>One</DropdownMenuItem>
            <DropdownMenuItem destructive>Two</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    )
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    const fills: Record<string, unknown> = {}
    for (const name of ['One', 'Two']) {
      const item = screen.getByRole('menuitem', { name })
      await userEvent.hover(item)
      for (const themed of PRESET_CASES) {
        setTheme(themed)
        fills[`menu ${name} ${themed.id}`] = getComputedStyle(item).backgroundColor
      }
      resetTheme()
    }
    await userEvent.keyboard('{Escape}')
    cleanup()
    render(
      <Combobox
        options={[
          { value: 'a', label: 'Apple' },
          { value: 'b', label: 'Banana' },
        ]}
        placeholder="c"
      />
    )
    await userEvent.click(screen.getByRole('combobox'))
    const opt = screen.getByRole('option', { name: /banana/i })
    await userEvent.hover(opt)
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      fills[`combobox Banana ${themed.id}`] = getComputedStyle(opt).backgroundColor
    }
    resetTheme()
    cleanup()
    render(
      <Command>
        <CommandInput placeholder="S" />
        <CommandList>
          <CommandGroup heading="Go">
            <CommandItem>Dash</CommandItem>
            <CommandItem>Sett</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    )
    const it2 = screen.getByText('Sett').closest('[cmdk-item]')!
    await userEvent.hover(it2)
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      fills[`command Sett ${themed.id}`] = getComputedStyle(it2).backgroundColor
    }
    record.extra.itemHoverFills = fills
  })

  it('writes the recording', async () => {
    await commands.writeFile(
      `changes/2026-12-07-contrast-focus/04-verify/acceptance/results/walk-${TAG}-${ENGINE}.json`,
      JSON.stringify(record, null, 1)
    )
  })

  it.runIf(TAG !== 'base')(
    'AC-04: no stop shows the browser default outline; every stop has a library frame (exceptions: AC-21)',
    () => {
      const EXCEPT = (s: Stop) =>
        (s.seg === 'cmd' && (s.i === 0 || s.i === 1 || s.i === 2)) ||
        /\|input\[combobox\]\|/.test(s.key) || // Combobox search input inside its popup
        // Out of this change by gate-A decisions Q4/Q5 (Proposal "不在本表"): the
        // FileUpload drop zone and hidden input, the ImageUpload hidden input —
        // assigned to 2026-12-07-a11y-semantics (#19), not on this branch.
        /^A(28|29|30|31|32|33)\|(input\|Upload (file|image)|div\[button\]\|Upload files)/.test(
          s.key
        )
      const problems: string[] = []
      for (const s of record.stops) {
        for (const [theme, t] of Object.entries(s.themes)) {
          if (t.activeStyle === 'auto' && s.visible && !EXCEPT(s))
            problems.push(`${s.seg} ${s.key} ${theme}: browser default outline`)
          if (EXCEPT(s)) continue
          const ind = t.ind
          if (!ind || ind.style !== 'solid' || ind.width < 2 || ind.alpha !== 1)
            problems.push(`${s.seg} ${s.key} ${theme}: no library frame (${JSON.stringify(ind)})`)
        }
      }
      // de-duplicate per element
      const uniq = [
        ...new Set(
          problems.map((p) =>
            p.replace(/ (default|violet|neutral|ocean|forest) (light|dark):/, ':')
          )
        ),
      ]
      expect(uniq).toEqual([])
    }
  )
})

void resolveColor
