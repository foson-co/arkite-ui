// usage: node chromium-ax.mjs <repo-with-node_modules> <ssr.json> <out.json>
// Loads each SSR case into real Chromium; records the browser accessibility tree name /
// description of each checkbox/radio/switch and the axe-core violations (rule ids).
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
const [repo, ssrPath, outPath] = process.argv.slice(2)
const require = createRequire(repo + '/package.json')
const { chromium } = require('playwright')
const axeSrc = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const ssr = JSON.parse(readFileSync(ssrPath, 'utf8'))
const browser = await chromium.launch()
const page = await browser.newPage()
const cdp = await page.context().newCDPSession(page)
const out = {}
for (const [k, html] of Object.entries(ssr)) {
  await page.setContent(
    `<!doctype html><html lang="en"><head><title>t</title></head><body><main>${html}</main></body></html>`
  )
  await page.addScriptTag({ content: axeSrc })
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  const ctrls = nodes
    .filter((n) => ['checkbox', 'radio', 'switch'].includes(n.role?.value))
    .map(
      (n) =>
        `${n.role.value}: name=${JSON.stringify(n.name?.value ?? '')} desc=${JSON.stringify(n.description?.value ?? '')}`
    )
  const axe = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ['violations'] })
    return r.violations.map((v) => v.id).sort()
  })
  out[k] = { ctrls, axe }
}
await browser.close()
writeFileSync(outPath, JSON.stringify(out, null, 2))
