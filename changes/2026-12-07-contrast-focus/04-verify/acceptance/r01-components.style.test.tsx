// contrast-focus round-01 independent verifier — rendered checks other than
// Appendix A's frame matrix: AC-07 (white frame on the image scrim; Tree
// expand button prepared), AC-08 (scrim on keyboard focus), AC-09 (Toast
// close opaque), AC-14 (createTheme brand themes painted ≥ 3:1, applyTheme
// and themeFileToCSS paths), AC-25 (control borders), AC-28 (link colour),
// AC-31 (icons stay primary), AC-34 (0.24-style brand CSS → link = primary),
// and FIX-1 in a real cascade.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Button } from '../components/button'
import { CopyButton } from '../components/copy-button/CopyButton'
import { Input } from '../components/input/Input'
import { Textarea } from '../components/textarea/Textarea'
import { Select } from '../components/select/Select'
import { Combobox } from '../components/combobox/Combobox'
import { DatePicker } from '../components/date-picker/DatePicker'
import { DateRangePicker } from '../components/date-picker/DateRangePicker'
import { Calendar } from '../components/calendar/Calendar'
import { Checkbox } from '../components/checkbox/Checkbox'
import { Radio } from '../components/radio/Radio'
import { Switch } from '../components/switch'
import { Sidebar, SidebarContent, SidebarItem } from '../components/sidebar/Sidebar'
import { NavbarItem } from '../components/navbar/Navbar'
import { Steps } from '../components/steps/Steps'
import { Breadcrumb } from '../components/breadcrumb/Breadcrumb'
import { Toast } from '../components/toast/Toast'
import { AnimatedToastContainer } from '../components/motion/AnimatedToast'
import { useToastStore } from '../components/toast/toast-store'
import { ImageUpload } from '../components/file-upload/ImageUpload'
import { Tree } from '../components/tree/Tree'
import { DataTable } from '../components/data-table/DataTable'
import { SheetSelect } from '../components/sheet-select/SheetSelect'
import { createTheme } from '../theme/create-theme'
import { themeFileToCSS } from '../theme/theme-file'
import {
  PRESET_CASES,
  SurfaceBlock,
  brandCases,
  resetTheme,
  setTheme,
  type Surface,
} from '../theme/__fixtures__/theme-matrix'
import { resolveColor, channelDistance, type Rgb } from '../theme/__fixtures__/browser-color'
import { showAnimatedToast, WHITE_PIXEL } from './r01-catalog'
import {
  cssColor,
  fourSides,
  isLibraryFrame,
  outline,
  over,
  park,
  pixel,
  pressTab,
  ratio,
  screenshot,
  settleAll,
  surfaceAt,
  tabUntil,
} from './r01-lib'

const noop = () => {}
let injected: HTMLStyleElement | null = null

afterEach(async () => {
  cleanup()
  useToastStore.getState().clearToasts()
  resetTheme()
  injected?.remove()
  injected = null
  await park()
})

function injectCss(css: string) {
  injected = document.createElement('style')
  injected.textContent = css
  document.head.appendChild(injected)
}

// ------------------------------------------------------------------- AC-07
describe('AC-07: ImageUpload buttons on the scrim; Tree expand button (prepared, rev 3)', () => {
  it('single image Replace / Remove: white library frame; scrim ≥ 0.5 black, opaque; white on (scrim over white) ≥ 3:1', async () => {
    await page.viewport(1000, 700)
    render(
      <SurfaceBlock surface="background">
        <ImageUpload value={[WHITE_PIXEL]} max={1} onRemove={noop} />
      </SurfaceBlock>
    )
    const problems: string[] = []
    for (const name of [/replace/i, /^remove$/i]) {
      const b = screen.getByRole('button', { name })
      await tabUntil(b)
      const o = outline(b)
      if (!isLibraryFrame(o) || channelDistance(o.rgb, [255, 255, 255]) > 0)
        problems.push(`${name}: ${JSON.stringify(o)}`)
      const scrim = b.parentElement!
      const bg = resolveColor(getComputedStyle(scrim).backgroundColor)
      if (bg.alpha < 0.5 || channelDistance(bg.rgb, [0, 0, 0]) > 0)
        problems.push(`${name}: scrim ${JSON.stringify(bg)}`)
      if (getComputedStyle(scrim).opacity !== '1')
        problems.push(`${name}: scrim opacity ${getComputedStyle(scrim).opacity}`)
      const behind = over(bg, [255, 255, 255])
      if (ratio([255, 255, 255], behind) < 3)
        problems.push(`${name}: ${ratio([255, 255, 255], behind)}`)
      // painted: the frame pixel is white and the pixel just outside it is the scrim colour
      const sides = await fourSides(b, [255, 255, 255], 2)
      if (sides.some((s) => !s.ok))
        problems.push(`${name}: sides ${JSON.stringify(sides.filter((s) => !s.ok))}`)
      const shot = await screenshot()
      const r = b.getBoundingClientRect()
      const outside = pixel(shot, (r.left + r.right) / 2, r.top - 3.5)
      if (ratio([255, 255, 255], outside) < 3)
        problems.push(
          `${name}: pixel outside the frame ${outside} → ${ratio([255, 255, 255], outside).toFixed(2)}`
        )
    }
    expect(problems).toEqual([])
  })

  it('multi-image remove (no scrim): white frame with ≥ 50% black right outside it, as painted', async () => {
    await page.viewport(1000, 700)
    render(
      <SurfaceBlock surface="background">
        <ImageUpload value={[WHITE_PIXEL, WHITE_PIXEL]} max={4} onRemove={noop} />
      </SurfaceBlock>
    )
    const b = screen.getAllByRole('button', { name: /remove image/i })[0]
    await tabUntil(b)
    const o = outline(b)
    expect(isLibraryFrame(o)).toBe(true)
    expect(o.rgb).toEqual([255, 255, 255])
    expect(getComputedStyle(b).opacity).toBe('1')
    const sides = await fourSides(b, [255, 255, 255], 2)
    expect(sides.filter((s) => !s.ok)).toEqual([])
    const shot = await screenshot()
    const r = b.getBoundingClientRect()
    const problems: string[] = []
    // just outside the 2px frame (offset 0): 2..4px from the border box
    for (const [x, y, side] of [
      [(r.left + r.right) / 2, r.top - 3, 'top'],
      [r.right + 3, (r.top + r.bottom) / 2, 'right'],
      [(r.left + r.right) / 2, r.bottom + 3, 'bottom'],
      [r.left - 3, (r.top + r.bottom) / 2, 'left'],
    ] as const) {
      const px = pixel(shot, x, y)
      const c = ratio([255, 255, 255], px)
      if (c < 3) problems.push(`${side}: ${px} → ${c.toFixed(2)}`)
    }
    expect(problems).toEqual([])
  })

  it('Tree expand button: tabIndex -1 (not in Tab order); selected row → accent-foreground frame ≥ 3:1 on accent, unselected → ring; ten themes', async () => {
    render(
      <SurfaceBlock surface="card">
        <Tree
          data={[
            { key: 'a', label: 'Alpha', children: [{ key: 'a1', label: 'A1' }] },
            { key: 'b', label: 'Beta', children: [{ key: 'b1', label: 'B1' }] },
          ]}
          defaultSelectedKey="a"
        />
      </SurfaceBlock>
    )
    const [selBtn, otherBtn] = screen.getAllByRole('button', { name: /expand/i })
    expect(selBtn.tabIndex).toBe(-1)
    expect(otherBtn.tabIndex).toBe(-1)
    // class level (rev 3): the prepared recipes
    expect(selBtn.className).toMatch(/focus-visible:outline-accent-foreground/)
    expect(otherBtn.className).toMatch(/focus-visible:outline-ring/)
    // computed: give it keyboard-modality focus without changing Tab order
    const problems: string[] = []
    for (const [btn, kind] of [
      [selBtn, 'selected'],
      [otherBtn, 'unselected'],
    ] as const) {
      await pressTab()
      btn.focus()
      if (!btn.matches(':focus-visible')) {
        problems.push(`${kind}: could not get :focus-visible (informational)`)
        continue
      }
      for (const themed of PRESET_CASES) {
        setTheme(themed)
        await settleAll()
        const o = outline(btn)
        const want = cssColor(
          kind === 'selected' ? 'hsl(var(--accent-foreground))' : 'hsl(var(--ring))'
        )
        if (!isLibraryFrame(o) || channelDistance(o.rgb, want) > 1)
          problems.push(`${kind} ${themed.id}: ${o.rgb} ≠ ${want}`)
        if (kind === 'selected') {
          const c = ratio(o.rgb, cssColor('hsl(var(--accent))'))
          if (c < 3) problems.push(`${kind} ${themed.id}: ${c.toFixed(2)} on accent`)
        }
      }
      resetTheme()
    }
    expect(problems).toEqual([])
  })
})

// ------------------------------------------------------------------- AC-08
describe('AC-08: ImageUpload scrim follows keyboard focus', () => {
  it('opacity 1 while a button inside has keyboard focus (pointer away), back to 0 when focus leaves', async () => {
    render(
      <SurfaceBlock surface="background">
        <ImageUpload value={[WHITE_PIXEL]} max={1} onRemove={noop} />
        <button type="button">after</button>
      </SurfaceBlock>
    )
    await park()
    const replace = screen.getByRole('button', { name: /replace/i })
    const scrim = replace.parentElement!
    expect(getComputedStyle(scrim).opacity).toBe('0')
    await tabUntil(replace)
    expect(getComputedStyle(scrim).opacity).toBe('1')
    await tabUntil(screen.getByRole('button', { name: /^remove$/i }))
    expect(getComputedStyle(scrim).opacity).toBe('1')
    await tabUntil(screen.getByRole('button', { name: 'after' }))
    await settleAll()
    expect(getComputedStyle(scrim).opacity).toBe('0')
  })
})

// ------------------------------------------------------------------- AC-09
describe('AC-09: Toast / AnimatedToast close opaque on keyboard focus', () => {
  it('Toast', async () => {
    render(<Toast id="t" title="Saved" duration={0} onClose={noop} />)
    const close = screen.getByRole('button', { name: /close/i })
    await tabUntil(close)
    expect(getComputedStyle(close).opacity).toBe('1')
  })
  it('AnimatedToast', async () => {
    render(<AnimatedToastContainer />)
    showAnimatedToast()
    await new Promise((r) => setTimeout(r, 500))
    const close = screen.getByRole('button', { name: /close/i })
    await tabUntil(close)
    expect(getComputedStyle(close).opacity).toBe('1')
  })
})

// ------------------------------------------------------------------- AC-14
const AC14_BRANDS = ['#10b981', '#f59e0b', '#06b6d4']

function Ac14Scene({ surface }: { surface: Surface }) {
  return (
    <SurfaceBlock surface={surface} style={{ width: 720 }}>
      <Button>Save</Button>
      <Input aria-label="Name" />
      <Breadcrumb items={[{ label: 'Home', href: '#h' }, { label: 'Here' }]} />
      <Toast id="t" title="Saved" duration={0} onClose={noop} />
      <Tree data={[{ key: 'a', label: 'Alpha' }]} />
      <DataTable
        data={[{ id: 1, name: 'A' }]}
        columns={[{ key: 'name', header: 'Name', sortable: true }]}
        getRowKey={(r) => r.id}
      />
    </SurfaceBlock>
  )
}
const ac14Targets = () => [
  screen.getByRole('button', { name: 'Save' }),
  screen.getByRole('textbox', { name: 'Name' }),
  screen.getByRole('link', { name: /home/i }),
  screen.getByRole('button', { name: /close/i }),
  screen.getByRole('treeitem'),
  screen.getByRole('button', { name: /sort by name/i }),
]

describe('AC-14: createTheme() brand themes — painted frame ≥ 3:1 on background and card', () => {
  for (const hex of AC14_BRANDS)
    for (const path of ['applyTheme', 'themeFileToCSS'] as const)
      for (const mode of ['light', 'dark'] as const)
        it.each(['background', 'card'] as const)(
          `${hex} ${path} ${mode} on %s`,
          async (surface) => {
            if (path === 'applyTheme') {
              setTheme(brandCases(hex).find((c) => c.mode === mode)!)
            } else {
              injectCss(themeFileToCSS({ primary: hex }))
              if (mode === 'dark') document.documentElement.classList.add('dark')
            }
            render(<Ac14Scene surface={surface} />)
            // let a frame pass (WebKit returned the pre-theme surface on the very
            // first read after mount in round-01; see the round file)
            await park()
            const problems: string[] = []
            for (const t of ac14Targets()) {
              await tabUntil(t)
              const o = outline(t)
              const s = surfaceAt(t, { behind: true })
              const c = ratio(over({ rgb: o.rgb, alpha: o.alpha }, s), s)
              if (!isLibraryFrame(o) || c < 3)
                problems.push(
                  `${t.tagName} ${t.textContent?.slice(0, 10)}: ${c.toFixed(2)} ${JSON.stringify(o)} on ${s} hover=${t.matches(':hover')} parentBg=${getComputedStyle(t.parentElement!).backgroundColor}`
                )
              // the frame colour is the theme's ring as delivered
              const ring = cssColor('hsl(var(--ring))')
              if (channelDistance(o.rgb, ring) > 1) problems.push(`colour ${o.rgb} ≠ ring ${ring}`)
            }
            expect(problems).toEqual([])
          }
        )
})

// ------------------------------------------------------------------- AC-25
function ControlsScene({ surface }: { surface: Surface }) {
  return (
    <SurfaceBlock surface={surface} style={{ width: 720, display: 'grid', gap: 12 }}>
      <Input aria-label="input" />
      <Textarea aria-label="textarea" />
      <Select aria-label="select" options={[{ value: 'a', label: 'A' }]} />
      <Combobox options={[{ value: 'a', label: 'A' }]} placeholder="combo" />
      <DatePicker aria-label="date" />
      <Checkbox label="check" />
      <Radio name="r" label="radio" />
      <Switch label="switch" />
    </SurfaceBlock>
  )
}

describe('AC-25: control borders paint --input and reach 3:1 on background and card (ten themes)', () => {
  it.each(['background', 'card'] as const)('on %s', async (surface) => {
    render(<ControlsScene surface={surface} />)
    await park()
    const problems: string[] = []
    const bordered = () =>
      [
        ['Input', screen.getByRole('textbox', { name: 'input' })],
        ['Textarea', screen.getByRole('textbox', { name: 'textarea' })],
        ['Select', screen.getByRole('combobox', { name: 'select' })],
        ['Combobox', screen.getAllByRole('combobox').find((c) => c.tagName === 'BUTTON')!],
        [
          'DatePicker',
          screen.getByRole('textbox', { name: 'date' }) ?? screen.getAllByRole('textbox')[2],
        ],
        [
          'Checkbox',
          screen.getByRole('checkbox', { name: 'check' }).nextElementSibling as HTMLElement,
        ],
        ['Radio', screen.getByRole('radio', { name: 'radio' }).nextElementSibling as HTMLElement],
      ] as Array<[string, HTMLElement]>
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      await settleAll()
      const input = cssColor('hsl(var(--input))')
      const s = cssColor(`hsl(var(--${surface}))`)
      for (const [name, el] of bordered()) {
        const cs = getComputedStyle(el)
        const b = resolveColor(cs.borderTopColor)
        if (parseFloat(cs.borderTopWidth) < 1) problems.push(`${name} ${themed.id}: no border`)
        if (channelDistance(b.rgb, input) > 1 || b.alpha !== 1)
          problems.push(`${name} ${themed.id}: border ${b.rgb}/${b.alpha} ≠ input ${input}`)
        if (ratio(b.rgb, s) < 3)
          problems.push(`${name} ${themed.id}: ${ratio(b.rgb, s).toFixed(2)} on ${surface}`)
      }
      const sw = screen.getByRole('switch', { name: 'switch' })
      const track = sw.parentElement!
      const thumb = sw.nextElementSibling as HTMLElement
      const trackBg = resolveColor(getComputedStyle(track).backgroundColor).rgb
      const thumbBg = resolveColor(getComputedStyle(thumb).backgroundColor).rgb
      if (channelDistance(trackBg, input) > 1)
        problems.push(`Switch ${themed.id}: track ${trackBg} ≠ input`)
      if (ratio(trackBg, s) < 3)
        problems.push(`Switch ${themed.id}: track ${ratio(trackBg, s).toFixed(2)} on ${surface}`)
      if (ratio(thumbBg, trackBg) < 3)
        problems.push(`Switch ${themed.id}: thumb ${ratio(thumbBg, trackBg).toFixed(2)} on track`)
    }
    expect(problems).toEqual([])
  })
})

// ------------------------------------------------------------------- AC-28
describe('AC-28: primary-as-text paints --color-link, ≥ 4.5:1 where it sits (ten themes)', () => {
  it.each(['background', 'card'] as const)('on %s', async (surface) => {
    render(
      <SurfaceBlock surface={surface} style={{ width: 900 }}>
        <Button variant="link">Link button</Button>
        <CopyButton value="x" variant="link" aria-label="copy-link" />
        <Calendar />
        <Sidebar>
          <SidebarContent>
            <SidebarItem active>Active item</SidebarItem>
          </SidebarContent>
        </Sidebar>
        <NavbarItem active>Nav active</NavbarItem>
        <Steps steps={[{ label: 'One' }, { label: 'Two' }, { label: 'Three' }]} currentStep={1} />
      </SurfaceBlock>
    )
    await park()
    const problems: string[] = []
    const targets = (): Array<[string, HTMLElement]> => [
      ['Button link', screen.getByRole('button', { name: 'Link button' })],
      ['CopyButton link', screen.getByRole('button', { name: 'copy-link' })],
      ['Calendar today', document.querySelector('[aria-current="date"]') as HTMLElement],
      ['SidebarItem active', screen.getByText('Active item').closest('a,button') as HTMLElement],
      ['NavbarItem active', screen.getByText('Nav active') as HTMLElement],
      [
        'Steps current',
        screen
          .getAllByText('2')
          .find((e) => parseFloat(getComputedStyle(e).borderTopWidth) > 0) as HTMLElement,
      ],
    ]
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      await settleAll()
      const link = cssColor('var(--color-link)')
      for (const [name, el] of targets()) {
        if (!el) {
          problems.push(`${name}: not found`)
          continue
        }
        const color = resolveColor(getComputedStyle(el).color).rgb
        if (channelDistance(color, link) > 1)
          problems.push(`${name} ${themed.id}: color ${color} ≠ link ${link}`)
        const bg = surfaceAt(el)
        const c = ratio(color, bg)
        if (c < 4.5) problems.push(`${name} ${themed.id}: ${c.toFixed(2)} on ${bg}`)
      }
    }
    expect(problems).toEqual([])
  })

  it("DatePicker and DateRangePicker: Today buttons and today's date number paint --color-link ≥ 4.5:1 on card (ten themes)", async () => {
    render(
      <div>
        <DatePicker defaultOpen />
      </div>
    )
    await settleAll()
    const problems: string[] = []
    const check = async (label: string) => {
      const todayBtn = screen.getAllByRole('button', { name: /^today$/i })
      const todayDate = Array.from(
        document.querySelectorAll('[aria-current="date"]')
      ) as HTMLElement[]
      if (!todayBtn.length || !todayDate.length)
        problems.push(`${label}: not found ${todayBtn.length}/${todayDate.length}`)
      for (const themed of PRESET_CASES) {
        setTheme(themed)
        await settleAll()
        const link = cssColor('var(--color-link)')
        for (const el of [...todayBtn, ...todayDate]) {
          const color = resolveColor(getComputedStyle(el).color).rgb
          const bg = surfaceAt(el)
          if (channelDistance(color, link) > 1)
            problems.push(`${label} ${themed.id}: ${color} ≠ ${link}`)
          if (ratio(color, bg) < 4.5)
            problems.push(`${label} ${themed.id}: ${ratio(color, bg).toFixed(2)}`)
        }
      }
      resetTheme()
    }
    await check('DatePicker')
    cleanup()
    render(<DateRangePicker defaultOpen />)
    await settleAll()
    await check('DateRangePicker input')
    cleanup()
    render(<DateRangePicker variant="calendar" defaultOpen />)
    await settleAll()
    await check('DateRangePicker calendar')
    expect(problems).toEqual([])
  })
})

// ------------------------------------------------------------------- AC-31
describe('AC-31: icons, marks and borders drawn in primary stay --color-primary', () => {
  it('SheetSelect check, DataTable active filter icon, Steps current border (ten themes)', async () => {
    render(
      <SurfaceBlock surface="card" style={{ width: 720 }}>
        <Steps steps={[{ label: 'One' }, { label: 'Two' }]} currentStep={1} />
        <DataTable
          data={[{ id: 1, s: 'open' }]}
          columns={[{ key: 's', header: 'Status', filterable: true, filterOptions: ['open'] }]}
          getRowKey={(r) => r.id}
          filters={{ s: ['open'] }}
          onFilterChange={noop}
        />
        <SheetSelect
          options={[{ value: 'a', label: 'Apple' }]}
          value="a"
          defaultOpen
          title="Fruit"
        />
      </SurfaceBlock>
    )
    await settleAll()
    const problems: string[] = []
    for (const themed of PRESET_CASES) {
      setTheme(themed)
      await settleAll()
      const primary = cssColor('hsl(var(--primary))')
      const stepDot = screen
        .getAllByText('2')
        .find((e) => parseFloat(getComputedStyle(e).borderTopWidth) > 0)!
      const border = resolveColor(getComputedStyle(stepDot).borderTopColor).rgb
      if (channelDistance(border, primary) > 1)
        problems.push(`Steps border ${themed.id}: ${border}`)
      const filterBtn = screen.getByRole('button', { name: /filter status/i })
      const fc = resolveColor(getComputedStyle(filterBtn).color).rgb
      if (channelDistance(fc, primary) > 1) problems.push(`filter icon ${themed.id}: ${fc}`)
      const option = screen.getByRole('option', { name: /apple/i })
      const check = option.querySelector('svg')
      if (check) {
        const cc = resolveColor(getComputedStyle(check).color).rgb
        if (channelDistance(cc, primary) > 1) problems.push(`SheetSelect check ${themed.id}: ${cc}`)
      } else problems.push('SheetSelect check not found')
    }
    expect(problems).toEqual([])
  })
})

// ------------------------------------------------------------------- AC-34
describe('AC-34: a 0.24-style brand stylesheet overriding only --primary', () => {
  it.each(['light', 'dark'] as const)('%s: --color-link = --color-primary', async (mode) => {
    injectCss(':root{--primary: 160 84% 39%}.dark{--primary: 160 84% 47%}')
    if (mode === 'dark') document.documentElement.classList.add('dark')
    render(<Button variant="link">L</Button>)
    const el = screen.getByRole('button')
    const color = resolveColor(getComputedStyle(el).color).rgb
    expect(color).toEqual(cssColor('hsl(var(--primary))'))
    expect(cssColor('var(--color-link)')).toEqual(cssColor('var(--color-primary)'))
  })
})

// ------------------------------------------------------------------- FIX-1
describe('FIX-1 (real cascade): themeFileToCSS() CSS in dark mode', () => {
  it.each(['#10b981', '#f59e0b', '#06b6d4'])(
    '%s: link text in .dark is ≥ 4.5:1 on background (expected to fail on b97d3b4)',
    async (hex) => {
      injectCss(themeFileToCSS({ primary: hex }))
      document.documentElement.classList.add('dark')
      render(
        <SurfaceBlock surface="background">
          <Button variant="link">Docs</Button>
        </SurfaceBlock>
      )
      const el = screen.getByRole('button')
      const color = resolveColor(getComputedStyle(el).color).rgb
      const bg = surfaceAt(el)
      const t = createTheme({ primary: hex })
      const expectDark = cssColor(`hsl(${(t.dark.link ?? t.dark.primary).split(' ').join(' ')})`)
      expect({
        color,
        contrast: +ratio(color, bg).toFixed(2),
        expectedDarkLinkOrPrimary: expectDark,
      }).toEqual({
        color: expectDark,
        contrast: expect.toSatisfy((c: number) => c >= 4.5),
        expectedDarkLinkOrPrimary: expectDark,
      })
    }
  )
})

void pressTab
void ({} as Rgb)
