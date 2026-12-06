// AC-13 (browser): primary-foreground on the primary hover and
// destructive-foreground on the destructive hover, five presets x light/dark,
// real pointer hover on the candidate build.
//   node ac13.mjs --builds <work>/builds.json
import fs from 'node:fs'
import { PAGE_HELPERS, chromium, contrast, serve } from './lib.mjs'
const args = process.argv.slice(2)
const builds = JSON.parse(fs.readFileSync(args[args.indexOf('--builds') + 1], 'utf8'))
const browser = await (await chromium()).launch()
let fails = 0
for (const theme of ['default', 'violet', 'neutral', 'ocean', 'forest']) {
  const { server, port } = await serve(
    builds.candidate[theme === 'violet' ? 'app-violet-none' : 'app-none']
  )
  for (const mode of ['light', 'dark']) {
    const page = await browser.newPage()
    await page.addInitScript(PAGE_HELPERS)
    await page.goto(`http://127.0.0.1:${port}/?page=hover&theme=${theme}&mode=${mode}`)
    await page.addStyleTag({ content: '*{transition:none!important}' })
    const out = []
    for (const acc of ['hv-primary', 'hv-destructive']) {
      await page.hover(`[data-acc="${acc}"]`)
      const [bg, fg] = await page.evaluate((acc) => {
        const cs = getComputedStyle(document.querySelector(`[data-acc="${acc}"]`))
        return [window.__acc.rgba(cs.backgroundColor), window.__acc.rgba(cs.color)]
      }, acc)
      const c = contrast(fg, bg)
      if (c < 4.5) fails++
      out.push(`${acc} ${c.toFixed(2)}`)
    }
    console.log(theme, mode, out.join('  '))
    await page.close()
  }
  server.close()
}
await browser.close()
console.log(fails ? `FAIL ${fails}` : 'PASS')
