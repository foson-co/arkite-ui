import { act, render, screen, waitFor, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataTable, type Column } from './data-table/DataTable'
import { ConfirmDialog } from './confirm-dialog/ConfirmDialog'
import { CollapsibleSection } from './collapsible-section/CollapsibleSection'
import { AdminLayout } from './admin-layout/AdminLayout'
import { TenantSwitcher, type TenantItem } from './tenant-switcher/TenantSwitcher'
import { DateRangePicker } from './date-picker/DateRangePicker'
import { toast } from './toast'
import { useToastStore } from './toast/toast-store'
import { LocaleProvider, zhTW } from '../locale'

// 0.26.0 final cross-change verification (verifier, not an author of any of
// the four changes). Each change was verified on its own branch; these specs
// combine features from several changes on the integrated tip, with real
// input (Playwright mouse / keyboard) and Chromium's own accessible names
// (getAXName over CDP). Change IDs: A = a11y-naming-click, B = api-extensions,
// C = layout-sticky-sidebar, D = a11y-remaining. Skipped under jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function browser() {
  return import('vitest/browser')
}
async function ax(target: string | Element) {
  const { commands } = await browser()
  if (typeof target === 'string') return commands.getAXName(target)
  const token = `ax-${Math.random().toString(36).slice(2)}`
  target.setAttribute('data-final-ax', token)
  try {
    return await commands.getAXName(`[data-final-ax="${token}"]`)
  } finally {
    target.removeAttribute('data-final-ax')
  }
}

afterEach(() => {
  act(() => useToastStore.getState().clearToasts())
  vi.restoreAllMocks()
})

interface Row {
  id: string
  name: string
}
const rows: Row[] = [
  { id: 'a', name: '台積電' },
  { id: 'b', name: '鴻海' },
]

const nav = [{ label: 'M', items: [{ path: '/a', label: '報表' }] }]

describe.skipIf(!realBrowser)('cross-change integration on the 0.26.0 tip', () => {
  it('DataTable: A click filtering + B expandOnRowClick/controlled expansion/wrapperProps + C stickyHeader="page" + A ConfirmDialog portal, real mouse and keys', async () => {
    const { userEvent } = await browser()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onRowClick = vi.fn()
    const onExpandChange = vi.fn()
    const onConfirm = vi.fn()

    function Page() {
      const [expanded, setExpanded] = useState<Set<string | number>>(new Set())
      const [confirmFor, setConfirmFor] = useState<Row | null>(null)
      const columns: Column<Row>[] = [
        { key: 'name', header: '名稱', cell: (r) => <span>{r.name}</span> },
        {
          key: 'act',
          header: '動作',
          cell: (r) => (
            <button type="button" onClick={() => setConfirmFor(r)}>
              刪除 {r.name}
            </button>
          ),
        },
      ]
      return (
        <AdminLayout
          currentPath="/a"
          brand={{ name: 'Acme' }}
          navigation={nav}
          onNavigate={vi.fn()}
          hideToast
        >
          <DataTable
            columns={columns}
            data={rows}
            getRowKey={(r) => r.id}
            renderExpandedRow={(r) => <span data-testid={`exp-${r.id}`}>詳細 {r.name}</span>}
            expandOnRowClick
            onRowClick={onRowClick}
            expandedRows={expanded}
            onExpandChange={(next) => {
              onExpandChange(next)
              setExpanded(next)
            }}
            stickyHeader="page"
            wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': '法人榜', 'data-x': '1' }}
            pagination={false}
          />
          <ConfirmDialog
            open={confirmFor !== null}
            onClose={() => setConfirmFor(null)}
            onConfirm={() => {
              onConfirm()
              setConfirmFor(null)
            }}
            variant="destructive"
            title={`刪除 ${confirmFor?.name ?? ''}？`}
            description="此動作無法復原"
          />
        </AdminLayout>
      )
    }
    render(<Page />)
    const shown = () =>
      [...document.querySelectorAll('[data-testid^="exp-"]')]
        .filter((e) => !e.closest('[hidden]'))
        .map((e) => e.getAttribute('data-testid'))

    // B AC-96: page mode drops the focusable-region keys and warns once
    const wrapper = document.querySelector('[data-testid="sticky-scroll-container"]')!
    expect(wrapper).toHaveAttribute('data-x', '1')
    expect(wrapper).not.toHaveAttribute('tabindex')
    expect(wrapper).not.toHaveAttribute('role')
    expect(wrapper).not.toHaveAttribute('aria-label')
    expect(
      warn.mock.calls.filter((c) => String(c[0]).includes('stickyHeader="page"'))
    ).toHaveLength(1)

    // a qualifying row click: B AC-10 = onRowClick once AND one expansion toggle
    await userEvent.click(screen.getByText('台積電'))
    expect(onRowClick).toHaveBeenCalledTimes(1)
    expect(onRowClick).toHaveBeenLastCalledWith(rows[0], 0)
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(shown()).toEqual(['exp-a']))

    // A AC-20 + B AC-08: inner button -> neither row click nor expansion
    await userEvent.click(screen.getByRole('button', { name: '刪除 鴻海' }))
    expect(onRowClick).toHaveBeenCalledTimes(1)
    expect(onExpandChange).toHaveBeenCalledTimes(1)

    // A AC-01 + B AC-62 in Chromium: the portal confirm dialog
    const dialog = await waitFor(() => document.querySelector('[aria-modal="true"]') as HTMLElement)
    expect(await ax(dialog)).toEqual({
      role: 'alertdialog',
      name: '刪除 鴻海？',
      description: '此動作無法復原',
    })
    expect(within(dialog).getByRole('heading').tagName).toBe('H2')
    // A AC-22 + B AC-08: clicks inside the portal do not reach the row
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onRowClick).toHaveBeenCalledTimes(1)
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(document.querySelector('[aria-modal="true"]')).toBeNull())

    // B AC-08: the chevron toggles exactly once and does not call onRowClick
    const rowB = screen.getByText('鴻海').closest('tr')!
    await userEvent.click(within(rowB).getByRole('button', { name: 'Expand row' }))
    expect(onExpandChange).toHaveBeenCalledTimes(2)
    expect(onRowClick).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(shown()).toEqual(['exp-a', 'exp-b']))
    const chevronB = within(rowB).getByRole('button', { name: 'Collapse row' })
    expect(await ax(chevronB)).toMatchObject({ role: 'button', name: 'Collapse row' })
    expect(document.getElementById(chevronB.getAttribute('aria-controls')!)).toContainElement(
      screen.getByTestId('exp-b')
    )

    // B AC-10 with real keys on the focused row: both once
    const rowA = screen.getByText('台積電').closest('tr')!
    rowA.focus()
    await userEvent.keyboard('{Enter}')
    expect(onRowClick).toHaveBeenCalledTimes(2)
    expect(onExpandChange).toHaveBeenCalledTimes(3)
    await waitFor(() => expect(shown()).toEqual(['exp-b']))
    // A AC-23: keys on the inner button do not reach the row
    within(rowA).getByRole('button', { name: '刪除 台積電' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(onRowClick).toHaveBeenCalledTimes(2)
    expect(onExpandChange).toHaveBeenCalledTimes(3)
    await userEvent.keyboard('{Escape}')
  })

  it('CollapsibleSection: A aria-controls + B keepMounted/headingLevel/description, real click on the description and real Tab', async () => {
    const { userEvent } = await browser()
    render(
      <>
        <CollapsibleSection
          title="進階設定"
          description="通常不需要修改"
          keepMounted
          defaultOpen={false}
          headingLevel={2}
          rightSlot={<span>右側</span>}
        >
          <input aria-label="內部欄位" />
        </CollapsibleSection>
        <button type="button">之後</button>
      </>
    )
    const btn = within(screen.getByRole('heading', { level: 2 })).getByRole('button')
    const contentId = btn.getAttribute('aria-controls')!
    const content = document.getElementById(contentId)!
    // collapsed + keepMounted: aria-controls still points at the (hidden) content
    expect(content).toHaveAttribute('hidden')
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    expect(await ax(btn)).toEqual({
      role: 'button',
      name: '進階設定',
      description: '通常不需要修改',
    })
    // Tab skips the hidden input
    btn.focus()
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '之後' }))
    // the description stays inside the clickable area (B D16)
    await userEvent.click(screen.getByText('通常不需要修改'))
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    expect(content).not.toHaveAttribute('hidden')
    expect(document.getElementById(btn.getAttribute('aria-controls')!)).toBe(content)
    await userEvent.type(screen.getByRole('textbox', { name: '內部欄位' }), 'abc')
    btn.focus()
    await userEvent.keyboard('{Enter}')
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    await userEvent.keyboard(' ')
    expect((screen.getByRole('textbox', { name: '內部欄位' }) as HTMLInputElement).value).toBe(
      'abc'
    )
    // the heading names only the title
    expect(await ax(screen.getByRole('heading', { level: 2 }))).toMatchObject({ name: '進階設定' })
  })

  it('AdminLayout: A focus handoff + C controlled collapse + sidebarHeader(TenantSwitcher, B naming, D disclosure) + D toast live region, real keys', async () => {
    const { userEvent } = await browser()
    const tenants: TenantItem[] = [
      { id: 'a', name: 'Acme' },
      { id: 'b', name: 'Beta' },
    ]
    const onChange = vi.fn()
    function Page() {
      const [collapsed, setCollapsed] = useState(false)
      const [tenant, setTenant] = useState<TenantItem | null>(tenants[0])
      return (
        <LocaleProvider locale={zhTW}>
          <AdminLayout
            currentPath="/a"
            brand={{ name: 'Acme Admin' }}
            navigation={nav}
            onNavigate={vi.fn()}
            sidebarCollapsed={collapsed}
            onSidebarCollapsedChange={(c) => {
              onChange(c)
              setCollapsed(c)
            }}
            sidebarHeader={({ collapsed: c }) =>
              c ? null : (
                <TenantSwitcher
                  tenants={tenants}
                  value={tenant}
                  onChange={setTenant}
                  aria-label="切換租戶"
                />
              )
            }
          >
            <button type="button" onClick={() => toast.success('已儲存')}>
              儲存
            </button>
            <button type="button" onClick={() => toast.error('失敗')}>
              失敗
            </button>
          </AdminLayout>
        </LocaleProvider>
      )
    }
    render(<Page />)

    // B AC-92 + D (disclosure, no aria-haspopup) in Chromium
    const trigger = document.querySelector('button[aria-label="切換租戶"]') as HTMLElement
    expect(trigger).not.toHaveAttribute('aria-haspopup')
    expect(await ax(trigger)).toMatchObject({ role: 'button', name: '切換租戶 Acme' })

    // D: live region exists before any toast, no role
    const live = document.querySelector('[aria-live="polite"]') as HTMLElement
    expect(live).toBeTruthy()
    expect(live).not.toHaveAttribute('role')

    // A AC-54 + C controlled: real Enter on the toggle collapses and hands focus over
    const toggle = screen.getByRole('button', { name: zhTW.sidebar.toggle })
    toggle.focus()
    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(true)
    const expand = await waitFor(() => screen.getByRole('button', { name: '展開選單' }))
    expect(document.activeElement).toBe(expand)
    // sidebarHeader function swapped its content by state
    expect(document.querySelector('aside button[aria-expanded="false"][aria-haspopup]')).toBeNull()
    expect(screen.queryByRole('button', { name: /切換租戶/ })).toBeNull()

    // D: toasts announced in the same live region; focus is not stolen
    act(() => {
      toast.success('已儲存')
      toast.error('失敗')
    })
    await waitFor(() => expect(within(live).getByRole('status')).toHaveTextContent('已儲存'))
    expect(within(live).getByRole('alert')).toHaveTextContent('失敗')
    expect(document.activeElement).toBe(expand)
    expect(document.querySelector('[aria-live="polite"]')).toBe(live)
    // D AC-08: close button localized
    expect(within(live).getAllByRole('button', { name: '關閉' }).length).toBeGreaterThan(0)

    // back: Enter on the expand button -> expanded, focus on the toggle
    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(false)
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole('button', { name: zhTW.sidebar.toggle }))
    )
    expect(screen.getByRole('button', { name: '切換租戶 Acme' })).toBeTruthy()
  })

  it('DateRangePicker calendar (B trigger naming + D popup naming) inside a labelled field, Chromium names', async () => {
    const { userEvent } = await browser()
    render(
      <>
        <label htmlFor="period">統計期間</label>
        <DateRangePicker
          id="period"
          variant="calendar"
          value={{ start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }}
          onChange={() => {}}
        />
      </>
    )
    const trigger = document.getElementById('period')!
    expect(await ax(trigger)).toMatchObject({ name: '統計期間 2026-12-01 ~ 2026-12-09' })
    await userEvent.click(trigger)
    const pop = await waitFor(() => {
      const d = document.querySelector('[role="dialog"]')
      expect(d).toBeTruthy()
      return d as HTMLElement
    })
    const popName = await ax(pop)
    expect(popName!.role).toBe('dialog')
    expect(popName!.name).toBe('統計期間 Select date range')
    // the Chromium trap B's spike hit: a popup must not be named by the value
    expect(popName!.name).not.toContain('2026-12-01')
  })
})
