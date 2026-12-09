import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Steps } from './Steps'
import { Timeline } from '../timeline'
import { CollapsibleSection } from '../collapsible-section'
import { LocaleProvider, zhTW } from '../../locale'

// api-extensions AC-26, AC-27, AC-29, AC-32 (Steps / Timeline) and AC-43
// (CollapsibleSection) in real Chromium, written by the verifier. Keys go
// through the browser's own key handling; names and descriptions come from
// Chromium's AX tree over CDP (getAXName), not JavaScript accname.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function ax(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
}
async function realKeys(keys: string) {
  const { userEvent: browserUser } = await import('vitest/browser')
  await browserUser.keyboard(keys)
}

describe.skipIf(!realBrowser)('Steps / Timeline in Chromium', () => {
  it('AC-26/AC-27: link name "價格 已完成", description "說明 提示"; button name with status', async () => {
    render(
      <LocaleProvider locale={zhTW}>
        <Steps
          steps={[
            { label: '價格', href: '#p', description: '定價', hint: '請確認幣別' },
            { label: '圖片', status: 'warning', onClick: () => {} },
            { label: '審核', status: 'destructive', onClick: () => {} },
            { label: '上架' },
          ]}
          currentStep={3}
        />
      </LocaleProvider>
    )
    expect(await ax('a[href="#p"]')).toEqual({
      role: 'link',
      name: '價格 已完成',
      description: '定價 請確認幣別',
    })
    const buttons = screen.getAllByRole('button')
    buttons[0].id = 'b0'
    buttons[1].id = 'b1'
    expect((await ax('#b0'))!.name).toBe('圖片 警告')
    expect((await ax('#b1'))!.name).toBe('審核 錯誤')
  })

  it('AC-26: a non-interactive complete step reads its status text in the list item', async () => {
    render(
      <Steps steps={[{ label: 'Basics' }, { label: 'Price' }]} currentStep={1} data-testid="s" />
    )
    const li = document.querySelector('[data-testid="s"] > li') as HTMLElement
    li.id = 'li0'
    const r = await ax('#li0')
    expect(r!.role).toBe('listitem')
    expect(screen.getByTestId('s').firstElementChild!.textContent).toContain('Completed')
    // the dot (number / check) is hidden from the tree
    expect(document.querySelector('[data-testid="s"] [aria-hidden="true"]')).not.toBeNull()
  })

  it('AC-29: Tab reaches the step button; real Enter and Space each call onClick once', async () => {
    const onClick = vi.fn()
    render(
      <>
        <button type="button">before</button>
        <Steps steps={[{ label: 'A', onClick }, { label: 'B' }]} currentStep={1} />
      </>
    )
    screen.getByText('before').focus()
    await realKeys('{Tab}')
    expect(screen.getByRole('button', { name: /^A/ })).toHaveFocus()
    await realKeys('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
    await realKeys(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('AC-28/AC-30: Tab order — only interactive steps are stops', async () => {
    const user = userEvent.setup()
    render(
      <Steps
        steps={[{ label: 'A', href: '#a' }, { label: 'B' }, { label: 'C', onClick: () => {} }]}
        currentStep={1}
      />
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('link'))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button'))
  })

  it('AC-32: Timeline link name is the title; description is date then description', async () => {
    render(
      <Timeline
        items={[{ date: '2026-12-02', title: 'Paid', description: 'NT$100', href: '#pay' }]}
      />
    )
    expect(await ax('a[href="#pay"]')).toEqual({
      role: 'link',
      name: 'Paid',
      description: '2026-12-02 NT$100',
    })
  })

  it('AC-32: Timeline button — real Enter triggers onClick once', async () => {
    const onClick = vi.fn()
    render(<Timeline items={[{ title: 'Shipped', onClick }]} />)
    screen.getByRole('button').focus()
    await realKeys('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe.skipIf(!realBrowser)('CollapsibleSection in Chromium (AC-42, AC-43)', () => {
  it('AC-43: name is the title only; description via aria-describedby (R12)', async () => {
    render(
      <CollapsibleSection title="進階設定" description="只有管理員能改" headingLevel={2}>
        x
      </CollapsibleSection>
    )
    const btn = screen.getByRole('button')
    btn.id = 'cs-btn'
    expect(await ax('#cs-btn')).toEqual({
      role: 'button',
      name: '進階設定',
      description: '只有管理員能改',
    })
    const h = document.querySelector('h2') as HTMLElement
    h.id = 'cs-h'
    expect(await ax('#cs-h')).toMatchObject({ role: 'heading', name: '進階設定' })
  })

  it('AC-40: keepMounted — collapsed content is skipped by real Tab, reachable when expanded', async () => {
    render(
      <>
        <CollapsibleSection title="Adv" keepMounted defaultOpen={false}>
          <input aria-label="inner" />
        </CollapsibleSection>
        <button type="button">after</button>
      </>
    )
    const toggle = screen.getByRole('button', { name: 'Adv' })
    toggle.focus()
    await realKeys('{Tab}')
    expect(screen.getByText('after')).toHaveFocus()
    toggle.focus()
    await realKeys('{Enter}')
    await realKeys('{Tab}')
    expect(document.activeElement).toBe(document.querySelector('input'))
  })
})
