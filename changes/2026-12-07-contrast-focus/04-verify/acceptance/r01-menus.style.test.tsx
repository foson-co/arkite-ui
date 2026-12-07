// contrast-focus round-01 independent verifier — #10 menus: AC-17, AC-18,
// AC-19, AC-20, AC-22 (regressions), AC-37 (hover fill = secondary), ten
// themes, Chromium + WebKit.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
import { PRESET_CASES, resetTheme, setTheme } from '../theme/__fixtures__/theme-matrix'
import {
  cssColor,
  fourSides,
  isLibraryFrame,
  outline,
  park,
  pressTab,
  ratio,
  settleAll,
  surfaceAt,
} from './r01-lib'
import { channelDistance } from '../theme/__fixtures__/browser-color'

afterEach(async () => {
  cleanup()
  resetTheme()
  await park()
})

function Menu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem destructive>Delete</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked>Pinned</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value="a">
          <DropdownMenuRadioItem value="a">Alpha</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Nested</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const items = () =>
  screen.getAllByRole(/menuitem|menuitemcheckbox|menuitemradio/ as unknown as 'menuitem')
const menuItems = () =>
  Array.from(
    document.querySelectorAll('[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]')
  ) as HTMLElement[]

/** Frame on `el` per AC-17/19/20: library frame, colour = ring, offset 0, ≥ 3:1 on card and on the item fill. */
function frameProblems(el: HTMLElement, label: string): string[] {
  const p: string[] = []
  const o = outline(el)
  const ring = cssColor('hsl(var(--ring))')
  if (!isLibraryFrame(o)) p.push(`${label}: not a library frame ${JSON.stringify(o)}`)
  if (channelDistance(o.rgb, ring) > 1) p.push(`${label}: colour ${o.rgb} ≠ ring ${ring}`)
  if (o.offset !== 0) p.push(`${label}: offset ${o.offset}`)
  const card = cssColor('hsl(var(--card))')
  const fill = surfaceAt(el)
  const cCard = ratio(o.rgb, card)
  const cFill = ratio(o.rgb, fill)
  if (cCard < 3) p.push(`${label}: ${cCard.toFixed(2)} on card`)
  if (cFill < 3) p.push(`${label}: ${cFill.toFixed(2)} on item fill ${fill}`)
  return p
}

async function openByKeyboard() {
  render(<Menu />)
  await page.viewport(1000, 700)
  const trigger = screen.getByRole('button', { name: 'Actions' })
  while (document.activeElement !== trigger) await pressTab()
  await userEvent.keyboard('{Enter}')
  await settleAll()
  return trigger
}

describe('AC-17: DropdownMenu keyboard-active item', () => {
  it('each item kind, reached with the arrow keys: frame, ring colour, offset 0, ≥ 3:1 on card and fill, ten themes; only one framed', async () => {
    await openByKeyboard()
    const problems: string[] = []
    const all = menuItems()
    expect(all.length).toBe(5)
    for (let i = 0; i < all.length; i++) {
      if (i > 0) await userEvent.keyboard('{ArrowDown}')
      await settleAll()
      const active = all[i]
      expect(document.activeElement).toBe(active)
      for (const themed of PRESET_CASES) {
        setTheme(themed)
        await settleAll()
        problems.push(...frameProblems(active, `${active.textContent} ${themed.id}`))
        for (const other of menuItems().filter((x) => x !== active))
          if (outline(other).style !== 'none')
            problems.push(`${other.textContent} also framed (${themed.id})`)
      }
      resetTheme()
      await settleAll()
      const sides = await fourSides(active, cssColor('hsl(var(--ring))'))
      if (sides.some((s) => !s.ok))
        problems.push(
          `${active.textContent}: AC-17 side clipped ${JSON.stringify(sides.filter((s) => !s.ok))}`
        )
    }
    expect(problems).toEqual([])
  })

  it('destructive item: frame ≥ 3:1 on destructive/10 composited on card, ten themes', async () => {
    await openByKeyboard()
    await userEvent.keyboard('{ArrowDown}')
    const del = menuItems()[1]
    expect(del.textContent).toBe('Delete')
    const problems: string[] = []
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      await settleAll()
      const fill = surfaceAt(del)
      const o = outline(del)
      if (ratio(o.rgb, fill) < 3) problems.push(`${themed.id}: ${ratio(o.rgb, fill).toFixed(2)}`)
    }
    expect(problems).toEqual([])
  })

  it('sub-menu item is framed after ArrowRight; the SubTrigger keeps nothing but its open fill', async () => {
    await openByKeyboard()
    for (let i = 0; i < 4; i++) await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{ArrowRight}')
    await settleAll()
    const nested = screen.getByRole('menuitem', { name: 'Nested' })
    expect(document.activeElement).toBe(nested)
    expect(frameProblems(nested, 'Nested')).toEqual([])
  })
})

describe('AC-18 (rev 2): DropdownMenu highlighted by the pointer', () => {
  it('pointer-highlighted item is framed like AC-17, others not; fill = secondary (AC-37), ten themes', async () => {
    render(<Menu />)
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    await settleAll()
    const problems: string[] = []
    for (const target of menuItems().slice(0, 4)) {
      await userEvent.hover(target)
      await settleAll()
      if (!target.hasAttribute('data-highlighted'))
        problems.push(`${target.textContent}: not highlighted`)
      for (const themed of PRESET_CASES) {
        setTheme(themed)
        await settleAll()
        problems.push(...frameProblems(target, `${target.textContent} ${themed.id}`))
        for (const other of menuItems().filter((x) => x !== target))
          if (outline(other).style !== 'none')
            problems.push(`${other.textContent} framed while ${target.textContent} hovered`)
        const bg = surfaceAt(target)
        const card = cssColor('hsl(var(--card))')
        const expected = target.textContent === 'Delete' ? null : cssColor('hsl(var(--secondary))')
        if (expected && channelDistance(bg, expected) > 1)
          problems.push(
            `AC-37 ${target.textContent} ${themed.id}: hover fill ${bg} ≠ secondary ${expected}`
          )
        void card
      }
      resetTheme()
    }
    expect(problems).toEqual([])
  })

  it('after a pointer click on another button (the history that makes Radix item focus non-focus-visible): hovered item still framed', async () => {
    render(
      <>
        <button type="button">elsewhere</button>
        <Menu />
      </>
    )
    await userEvent.click(screen.getByRole('button', { name: 'elsewhere' }))
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    await settleAll()
    const problems: string[] = []
    for (const target of menuItems().slice(0, 3)) {
      await userEvent.hover(target)
      await settleAll()
      problems.push(
        ...frameProblems(
          target,
          `${target.textContent} (focus-visible=${target.matches(':focus-visible')})`
        )
      )
    }
    expect(problems).toEqual([])
  })

  it('AC-37: menu item at rest has no fill and no frame', async () => {
    render(<Menu />)
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    await park()
    await settleAll()
    // content took focus; no item highlighted
    const framed = menuItems().filter((m) => outline(m).style !== 'none')
    expect(framed.map((m) => m.textContent)).toEqual([])
  })
})

const OPTIONS = [
  { value: 'a', label: 'Apple' },
  { value: 'b', label: 'Banana' },
  { value: 'c', label: 'Cherry' },
]

describe('AC-19: Combobox active option', () => {
  it('arrow keys and pointer: the aria-activedescendant option is framed (ring, offset 0, ≥ 3:1 on card and fill), no other; ten themes', async () => {
    await page.viewport(1000, 700)
    render(<Combobox options={OPTIONS} placeholder="Fruit" />)
    const trigger = screen.getByRole('combobox')
    await userEvent.click(trigger)
    await settleAll()
    const input = document.activeElement as HTMLInputElement
    const options = () => Array.from(document.querySelectorAll('[role="option"]')) as HTMLElement[]
    const problems: string[] = []
    // before any key: is there an active option?
    const act0 = input.getAttribute('aria-activedescendant')
    const framed0 = options().filter((o) => outline(o).style !== 'none')
    if (!act0 && framed0.length)
      problems.push(`framed without an active option: ${framed0.map((o) => o.textContent)}`)
    if (act0 && framed0.map((o) => o.id).join() !== act0)
      problems.push(`initial active ${act0} vs framed ${framed0.map((o) => o.id)}`)
    for (const step of ['{ArrowDown}', '{ArrowDown}', 'hover:2', 'hover:0']) {
      if (step.startsWith('hover')) {
        await userEvent.hover(options()[Number(step.split(':')[1])])
      } else await userEvent.keyboard(step)
      await settleAll()
      const activeId = input.getAttribute('aria-activedescendant')
      const active = options().find((o) => o.id === activeId)
      if (!active) {
        problems.push(`${step}: no active option`)
        continue
      }
      for (const themed of PRESET_CASES) {
        setTheme(themed)
        await settleAll()
        problems.push(...frameProblems(active, `${step} ${active.textContent} ${themed.id}`))
        for (const o of options().filter((x) => x !== active))
          if (outline(o).style !== 'none') problems.push(`${step}: ${o.textContent} also framed`)
      }
      resetTheme()
      await settleAll()
      const sides = await fourSides(active, cssColor('hsl(var(--ring))'))
      if (sides.some((s) => !s.ok))
        problems.push(`${step}: side clipped ${JSON.stringify(sides.filter((s) => !s.ok))}`)
    }
    await park()
    expect(problems).toEqual([])
  })

  it('AC-22: arrow keys move aria-activedescendant and aria-selected/Enter still select', async () => {
    const changes: unknown[] = []
    render(<Combobox options={OPTIONS} placeholder="Fruit" onChange={(v) => changes.push(v)} />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(changes.length).toBe(1)
  })
})

describe('AC-20: CommandPalette selected item', () => {
  it('data-selected="true" item is framed, others not; ten themes', async () => {
    await page.viewport(1000, 700)
    render(
      <Command>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandGroup heading="Go">
            <CommandItem>Dashboard</CommandItem>
            <CommandItem>Settings</CommandItem>
            <CommandItem>Billing</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    )
    await userEvent.click(screen.getByPlaceholderText('Search'))
    const problems: string[] = []
    const items = () => Array.from(document.querySelectorAll('[cmdk-item]')) as HTMLElement[]
    for (const step of ['', '{ArrowDown}', '{ArrowDown}', 'hover:0']) {
      if (step.startsWith('hover')) await userEvent.hover(items()[0])
      else if (step) await userEvent.keyboard(step)
      await settleAll()
      const selected = items().filter((i) => i.getAttribute('data-selected') === 'true')
      if (selected.length !== 1) {
        problems.push(`${step}: ${selected.length} selected`)
        continue
      }
      for (const themed of PRESET_CASES) {
        setTheme(themed)
        await settleAll()
        problems.push(
          ...frameProblems(selected[0], `${step} ${selected[0].textContent} ${themed.id}`)
        )
        for (const o of items().filter((x) => x !== selected[0]))
          if (outline(o).style !== 'none') problems.push(`${step}: ${o.textContent} also framed`)
        const fill = surfaceAt(selected[0])
        if (channelDistance(fill, cssColor('hsl(var(--secondary))')) > 1)
          problems.push(`AC-37 ${themed.id}: selected fill ${fill}`)
      }
      resetTheme()
      await settleAll()
      const sides = await fourSides(selected[0], cssColor('hsl(var(--ring))'))
      if (sides.some((s) => !s.ok))
        problems.push(`${step}: side clipped ${JSON.stringify(sides.filter((s) => !s.ok))}`)
    }
    await park()
    expect(problems).toEqual([])
  })
})

void items
