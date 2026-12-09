import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Badge } from '../badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

// Chromium's name and description for a badged tab, read from the
// accessibility tree over CDP (getAXName, src/test-commands.ax.ts): the badge
// is the description, never part of the name — the name is also the panel's.
// Under jsdom (the `unit` project also picks up *.keyboard.test.tsx) there is
// no Chromium to ask.
const realBrowser = !navigator.userAgent.includes('jsdom')

async function getAXName(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
}

function renderBadged(trigger: React.ReactNode) {
  return render(
    <>
      <span id="hint">consumer</span>
      <Tabs defaultValue="conflicts">
        <TabsList>{trigger}</TabsList>
        <TabsContent value="conflicts" data-testid="panel">
          Panel
        </TabsContent>
      </Tabs>
    </>
  )
}

describe.skipIf(!realBrowser)('TabsTrigger badge in Chromium (CDP)', () => {
  it('count badge: name is the label, description the count; the panel is named by the label', async () => {
    renderBadged(
      <TabsTrigger value="conflicts" data-testid="tab" badge={<Badge variant="count">3</Badge>}>
        衝突
      </TabsTrigger>
    )

    expect(await getAXName('[data-testid="tab"]')).toEqual({
      role: 'tab',
      name: '衝突',
      description: '3',
    })
    expect(await getAXName('[data-testid="panel"]')).toMatchObject({
      role: 'tabpanel',
      name: '衝突',
    })
  })

  it('badgeLabel replaces a textless badge as the description', async () => {
    renderBadged(
      <TabsTrigger
        value="conflicts"
        data-testid="tab"
        badge={<span className="bg-primary size-2 rounded-full" />}
        badgeLabel="有新項目"
      >
        待審
      </TabsTrigger>
    )

    expect(await getAXName('[data-testid="tab"]')).toEqual({
      role: 'tab',
      name: '待審',
      description: '有新項目',
    })
  })

  it("the consumer's description comes first, the badge after", async () => {
    renderBadged(
      <TabsTrigger value="conflicts" data-testid="tab" aria-describedby="hint" badge="12">
        衝突
      </TabsTrigger>
    )

    expect(await getAXName('[data-testid="tab"]')).toEqual({
      role: 'tab',
      name: '衝突',
      description: 'consumer 12',
    })
  })
})
