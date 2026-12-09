import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Badge } from '../badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

// 0.27-structure S3 — independent acceptance tests in Chromium
// (pipeline-verifier, round 01): the name and description Chromium computes
// for a tab with a badge, over CDP (getAXName). Skipped in jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')
const ax = async (selector: string) => (await import('vitest/browser')).commands.getAXName(selector)

afterEach(() => cleanup())

describe.skipIf(!realBrowser)('TabsTrigger badge — Chromium name and description', () => {
  it('AC-50: count Badge → name "衝突", description "3"; the tabpanel is named "衝突"', async () => {
    render(
      <Tabs value="c" onChange={() => {}}>
        <TabsList>
          <TabsTrigger value="c" data-t="c" badge={<Badge variant="count">3</Badge>}>
            衝突
          </TabsTrigger>
        </TabsList>
        <TabsContent value="c" data-t="panel">
          body
        </TabsContent>
      </Tabs>
    )
    expect(await ax('[data-t="c"]')).toEqual({ role: 'tab', name: '衝突', description: '3' })
    expect(await ax('[data-t="panel"]')).toMatchObject({ role: 'tabpanel', name: '衝突' })
  })

  it('AC-50: with an icon, the name is still only the label text', async () => {
    render(
      <Tabs value="c" onChange={() => {}}>
        <TabsList>
          <TabsTrigger value="c" data-t="c" icon={<svg aria-hidden="true" />} badge="283">
            盤點任務
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    expect(await ax('[data-t="c"]')).toEqual({ role: 'tab', name: '盤點任務', description: '283' })
  })

  it('AC-51: textless dot + badgeLabel → description "有新項目", name unchanged', async () => {
    render(
      <Tabs value="c" onChange={() => {}}>
        <TabsList>
          <TabsTrigger
            value="c"
            data-t="c"
            badge={<span className="inline-block h-2 w-2 rounded-full bg-red-500" />}
            badgeLabel="有新項目"
          >
            衝突
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    expect(await ax('[data-t="c"]')).toEqual({ role: 'tab', name: '衝突', description: '有新項目' })
  })

  it('AC-51: badgeLabel replaces a badge that has text, too', async () => {
    render(
      <Tabs value="c" onChange={() => {}}>
        <TabsList>
          <TabsTrigger value="c" data-t="c" badge="3" badgeLabel="3 個衝突">
            衝突
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    expect(await ax('[data-t="c"]')).toEqual({ role: 'tab', name: '衝突', description: '3 個衝突' })
  })

  it('AC-52: consumer description first, then the badge', async () => {
    render(
      <>
        <p id="hint">Needs review</p>
        <Tabs value="c" onChange={() => {}}>
          <TabsList>
            <TabsTrigger value="c" data-t="c" aria-describedby="hint" badge="3">
              衝突
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </>
    )
    expect(await ax('[data-t="c"]')).toEqual({
      role: 'tab',
      name: '衝突',
      description: 'Needs review 3',
    })
  })

  it('AC-53: badge={0} → description "0"; badge={false} → no description', async () => {
    render(
      <Tabs value="c" onChange={() => {}}>
        <TabsList>
          <TabsTrigger value="c" data-t="zero" badge={0}>
            Zero
          </TabsTrigger>
          <TabsTrigger value="d" data-t="none" badge={false} badgeLabel="ignored">
            None
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    expect(await ax('[data-t="zero"]')).toEqual({ role: 'tab', name: 'Zero', description: '0' })
    expect(await ax('[data-t="none"]')).toEqual({ role: 'tab', name: 'None', description: '' })
  })

  it('AC-54: two Tabs with the same value — each tab is described by its own badge', async () => {
    render(
      <>
        <Tabs value="c" onChange={() => {}}>
          <TabsList>
            <TabsTrigger value="c" data-t="one" badge="1">
              One
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs value="c" onChange={() => {}}>
          <TabsList>
            <TabsTrigger value="c" data-t="two" badge="2">
              Two
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </>
    )
    expect(await ax('[data-t="one"]')).toEqual({ role: 'tab', name: 'One', description: '1' })
    expect(await ax('[data-t="two"]')).toEqual({ role: 'tab', name: 'Two', description: '2' })
  })
})
