import { render, screen, waitFor, within } from '@testing-library/react'
import { useState, type ComponentType, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'
import { Drawer } from '../drawer/Drawer'
import { AnimatedModal } from '../motion/AnimatedModal'
import { AnimatedDrawer } from '../motion/AnimatedDrawer'
import { ConfirmDialog, DeleteConfirmDialog } from '../confirm-dialog/ConfirmDialog'
import { SheetSelect } from '../sheet-select/SheetSelect'
import { DataTable, type Column } from '../data-table/DataTable'
import { Sidebar, SidebarHeader, SidebarToggle } from '../sidebar/Sidebar'
import { AdminLayout } from '../admin-layout/AdminLayout'
import { CollapsibleSection } from '../collapsible-section/CollapsibleSection'
import { LocaleProvider, zhTW } from '../../locale'

// 0.26.0 final cross-change verification (verifier, not the author): the
// a11y-naming-click (change A) names and descriptions as Chromium computes
// them, read from its accessibility tree over CDP (getAXName). Change A's own
// acceptance used JavaScript accname only. The ACs cited are change A's
// (AC-01..AC-15, AC-24, AC-50..AC-55), plus change B's AC-43/AC-62 where B
// changed the same element. Skipped under jsdom (the unit project picks up
// *.keyboard.test.tsx too).

const realBrowser = !navigator.userAgent.includes('jsdom')

async function ax(target: string | Element) {
  const { commands } = await import('vitest/browser')
  if (typeof target === 'string') return commands.getAXName(target)
  const token = `ax-${Math.random().toString(36).slice(2)}`
  target.setAttribute('data-final-ax', token)
  try {
    return await commands.getAXName(`[data-final-ax="${token}"]`)
  } finally {
    target.removeAttribute('data-final-ax')
  }
}

type DialogLike = ComponentType<{
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  children?: ReactNode
  [key: string]: unknown
}>

const family = [
  ['Modal', Modal],
  ['Drawer', Drawer],
  ['AnimatedModal', AnimatedModal],
  ['AnimatedDrawer', AnimatedDrawer],
] as unknown as [string, DialogLike][]

const dialogEl = async () =>
  waitFor(() => {
    const all = document.querySelectorAll('[aria-modal="true"]')
    expect(all).toHaveLength(1)
    return all[0] as HTMLElement
  })

describe.skipIf(!realBrowser)('change A names in Chromium (CDP getAXName)', () => {
  for (const [label, Dialog] of family) {
    describe(label, () => {
      it(`AC-06..AC-09/AC-12: ${label} named by title, described by description`, async () => {
        render(
          <Dialog open onClose={() => {}} title="編輯門市" description="變更會立即生效">
            <input aria-label="name" />
          </Dialog>
        )
        expect(await ax(await dialogEl())).toEqual({
          role: 'dialog',
          name: '編輯門市',
          description: '變更會立即生效',
        })
      })

      it(`AC-06/AC-08: ${label} consumer aria-label overrides the title`, async () => {
        render(<Dialog open onClose={() => {}} title="標題" aria-label="設定" />)
        expect(await ax(await dialogEl())).toMatchObject({ role: 'dialog', name: '設定' })
      })

      it(`AC-07/AC-09: ${label} consumer aria-labelledby + aria-describedby merge with the description`, async () => {
        render(
          <>
            <span id="ext">外部標題</span>
            <span id="hint">提示</span>
            <Dialog
              open
              onClose={() => {}}
              title="標題"
              description="說明"
              aria-labelledby="ext"
              aria-describedby="hint"
            />
          </>
        )
        expect(await ax(await dialogEl())).toEqual({
          role: 'dialog',
          name: '外部標題',
          description: '提示 說明',
        })
      })

      it(`AC-10/AC-12: ${label} role=alertdialog and description-only dialog`, async () => {
        render(
          <Dialog
            open
            onClose={() => {}}
            role="alertdialog"
            aria-label="警示"
            description="只有說明"
            showCloseButton={false}
          />
        )
        expect(await ax(await dialogEl())).toEqual({
          role: 'alertdialog',
          name: '警示',
          description: '只有說明',
        })
      })
    })
  }

  it('AC-01/AC-02 + B AC-62: ConfirmDialog is an alertdialog named by its <h2> title, described', async () => {
    render(
      <ConfirmDialog
        open
        onClose={() => {}}
        onConfirm={() => {}}
        variant="destructive"
        title={
          <>
            刪除 <strong>A</strong>？
          </>
        }
        description="此動作無法復原"
      />
    )
    const d = await dialogEl()
    expect(await ax(d)).toEqual({
      role: 'alertdialog',
      name: '刪除 A？',
      description: '此動作無法復原',
    })
    const h = within(d).getByRole('heading')
    expect(h.tagName).toBe('H2')
    expect(await ax(h)).toMatchObject({ role: 'heading', name: '刪除 A？' })
  })

  it('AC-02: ConfirmDialog without description has no description in Chromium', async () => {
    render(<ConfirmDialog open onClose={() => {}} onConfirm={() => {}} title="確定？" />)
    expect(await ax(await dialogEl())).toEqual({
      role: 'alertdialog',
      name: '確定？',
      description: '',
    })
  })

  it('AC-03: DeleteConfirmDialog zh-TW preset name and description', async () => {
    render(
      <LocaleProvider locale={zhTW}>
        <DeleteConfirmDialog open onClose={() => {}} onConfirm={() => {}} itemName="此使用者" />
      </LocaleProvider>
    )
    expect(await ax(await dialogEl())).toEqual({
      role: 'alertdialog',
      name: zhTW.confirmDialog.deleteTitle('此使用者'),
      description: zhTW.confirmDialog.deleteDescription,
    })
  })

  describe('SheetSelect (AC-14, AC-15)', () => {
    const options = [
      { value: 'tp', label: '台北' },
      { value: 'tc', label: '台中' },
    ]
    async function openSheet() {
      const trigger = document.querySelector('button[aria-haspopup="listbox"]') as HTMLElement
      trigger.click()
      const d = await dialogEl()
      const lb = within(d).getByRole('listbox')
      return { d: (await ax(d))!, lb: (await ax(lb))! }
    }

    it('AC-14: title (ReactNode) names the sheet and the listbox', async () => {
      render(
        <SheetSelect
          options={options}
          value="tp"
          onChange={() => {}}
          title={
            <span>
              選擇 <b>城市</b>
            </span>
          }
        />
      )
      const { d, lb } = await openSheet()
      expect(d).toMatchObject({ role: 'dialog', name: '選擇 城市' })
      expect(lb).toMatchObject({ role: 'listbox', name: '選擇 城市' })
    })

    it('AC-15: trigger aria-labelledby is reused (not the trigger value)', async () => {
      render(
        <>
          <span id="city-lbl">城市</span>
          <SheetSelect
            options={options}
            value="tp"
            onChange={() => {}}
            aria-labelledby="city-lbl"
          />
        </>
      )
      const { d, lb } = await openSheet()
      expect(d).toMatchObject({ role: 'dialog', name: '城市' })
      expect(lb).toMatchObject({ role: 'listbox', name: '城市' })
    })

    it('AC-15: trigger aria-label is reused', async () => {
      render(<SheetSelect options={options} value="tp" onChange={() => {}} aria-label="城市" />)
      const { d, lb } = await openSheet()
      expect(d.name).toBe('城市')
      expect(lb.name).toBe('城市')
    })

    it('AC-15: placeholder, then (empty placeholder) the zh-TW locale placeholder', async () => {
      const { unmount } = render(
        <SheetSelect options={options} onChange={() => {}} placeholder="請選城市" />
      )
      let r = await openSheet()
      expect(r.d.name).toBe('請選城市')
      expect(r.lb.name).toBe('請選城市')
      unmount()
      render(
        <LocaleProvider locale={zhTW}>
          <SheetSelect options={options} onChange={() => {}} placeholder="" />
        </LocaleProvider>
      )
      r = await openSheet()
      expect(r.d.name).toBe(zhTW.sheetSelect.placeholder)
      expect(r.lb.name).toBe(zhTW.sheetSelect.placeholder)
      expect(r.d.name).not.toBe('')
    })
  })

  it('AC-24/AC-26: DataTable expand button name + expanded state in Chromium (zh-TW)', async () => {
    interface Row {
      id: string
    }
    const columns: Column<Row>[] = [{ key: 'n', header: 'N', cell: (r) => r.id }]
    render(
      <LocaleProvider locale={zhTW}>
        <DataTable
          columns={columns}
          data={[{ id: 'a' }]}
          getRowKey={(r) => r.id}
          renderExpandedRow={(r) => <span>詳細 {r.id}</span>}
          pagination={false}
        />
      </LocaleProvider>
    )
    const btn = screen.getByRole('button', { name: zhTW.dataTable.expandRow })
    expect(await ax(btn)).toMatchObject({ role: 'button', name: zhTW.dataTable.expandRow })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    btn.click()
    await waitFor(() => expect(btn).toHaveAttribute('aria-expanded', 'true'))
    expect(await ax(btn)).toMatchObject({ role: 'button', name: zhTW.dataTable.collapseRow })
    const controlled = document.getElementById(btn.getAttribute('aria-controls')!)
    expect(controlled?.tagName).toBe('TR')
    expect(controlled?.textContent).toContain('詳細 a')
  })

  it('AC-50/AC-51: SidebarToggle name and aria-controls target in Chromium', async () => {
    render(
      <Sidebar collapsible id="main-nav">
        <SidebarHeader>
          <SidebarToggle />
        </SidebarHeader>
      </Sidebar>
    )
    const toggle = screen.getByRole('button')
    expect(await ax(toggle)).toMatchObject({ role: 'button', name: 'Toggle sidebar' })
    expect(toggle).toHaveAttribute('aria-controls', 'main-nav')
    expect(await ax('#main-nav')).toMatchObject({ role: 'complementary' })
  })

  it('AC-52: AdminLayout collapsed brand button is named "Expand menu" (not the logo / shortName)', async () => {
    const { unmount } = render(
      <AdminLayout
        currentPath="/a"
        brand={{ name: 'Acme Admin', shortName: 'AC', collapsedLogo: <span>LOGO</span> }}
        navigation={[{ label: 'M', items: [{ path: '/a', label: 'A' }] }]}
        onNavigate={vi.fn()}
        hideToast
        defaultSidebarCollapsed
      >
        page
      </AdminLayout>
    )
    const expand = document.querySelector('button[aria-expanded="false"][aria-controls]')!
    expect(await ax(expand)).toMatchObject({ role: 'button', name: 'Expand menu' })
    unmount()
    render(
      <LocaleProvider locale={zhTW}>
        <AdminLayout
          currentPath="/a"
          brand={{ name: 'Acme Admin' }}
          navigation={[{ label: 'M', items: [{ path: '/a', label: 'A' }] }]}
          onNavigate={vi.fn()}
          hideToast
          defaultSidebarCollapsed
        >
          page
        </AdminLayout>
      </LocaleProvider>
    )
    const expandZh = document.querySelector('button[aria-expanded="false"][aria-controls]')!
    expect(await ax(expandZh)).toMatchObject({ role: 'button', name: '展開選單' })
  })

  it('AC-55 + B AC-43: CollapsibleSection button name is the title only; description via aria-describedby', async () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      return (
        <CollapsibleSection
          title="進階設定"
          description="通常不需要修改"
          open={open}
          onOpenChange={setOpen}
          headingLevel={3}
        >
          <p>內容</p>
        </CollapsibleSection>
      )
    }
    render(<Harness />)
    const btn = screen.getByRole('button')
    expect(await ax(btn)).toEqual({
      role: 'button',
      name: '進階設定',
      description: '通常不需要修改',
    })
    expect(await ax(screen.getByRole('heading', { level: 3 }))).toMatchObject({
      role: 'heading',
      name: '進階設定',
    })
  })
})
