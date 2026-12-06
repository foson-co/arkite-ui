// AC-11 adversarial cases not covered by hover.mjs: Shadow DOM and iframe.
// Shadow DOM: the app's own stylesheet adopted into a shadow root under
// `body > div`; inside, a `bg-primary-hover` box, with and without a brand
// --primary on :host. iframe: the hover page with a brand theme inside an
// iframe of a default-light page. Candidate vs soot, verbatim.
//   node shadow-iframe.mjs --builds <work>/builds.json
import fs from 'node:fs'
import { chromium, serve } from './lib.mjs'

const args = process.argv.slice(2)
const builds = JSON.parse(fs.readFileSync(args[args.indexOf('--builds') + 1], 'utf8'))
const browser = await (await chromium()).launch()
const res = {}
for (const pkg of ['candidate', 'soot']) {
  const { server, port } = await serve(builds[pkg]['app-none'])
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${port}/?page=hover&theme=default&mode=light`)
  await page.waitForSelector('[data-acc="hv-deep"]')
  res[pkg] = await page.evaluate(async () => {
    const css = [...document.styleSheets]
      .map((s) => [...s.cssRules].map((r) => r.cssText).join('\n'))
      .join('\n')
    const out = {}
    for (const [name, hostCss] of [
      ['shadow-default', ''],
      ['shadow-brand', ':host{--primary: 221 83% 53%}'],
      ['shadow-soot-on-host', ':host{--primary: 24 10% 13%}'],
    ]) {
      const host = document.createElement('div')
      document.querySelector('#root').appendChild(host)
      const root = host.attachShadow({ mode: 'open' })
      const style = document.createElement('style')
      style.textContent = `${css}\n${hostCss}`
      const target = document.createElement('div')
      target.className = 'bg-primary-hover h-4 w-4'
      target.id = 't'
      root.append(style, target)
      out[name] = getComputedStyle(root.getElementById('t')).backgroundColor
    }
    // iframe with a brand theme, inside the default light page
    const ifr = document.createElement('iframe')
    ifr.src = location.pathname + '?page=hover&theme=brand-2563eb&mode=light'
    document.body.appendChild(ifr)
    await new Promise((r) => (ifr.onload = r))
    await new Promise((r) => setTimeout(r, 300))
    const d = ifr.contentDocument
    out['iframe-brand'] = getComputedStyle(d.querySelector('[data-acc="hv-deep"]')).backgroundColor
    const ifr2 = document.createElement('iframe')
    ifr2.src = location.pathname + '?page=hover&theme=default&mode=light'
    document.body.appendChild(ifr2)
    await new Promise((r) => (ifr2.onload = r))
    await new Promise((r) => setTimeout(r, 300))
    out['iframe-default'] = getComputedStyle(
      ifr2.contentDocument.querySelector('[data-acc="hv-deep"]')
    ).backgroundColor
    return out
  })
  await page.close()
  server.close()
}
await browser.close()
const rows = Object.keys(res.candidate).map((k) => ({
  case: k,
  candidate: res.candidate[k],
  soot: res.soot[k],
  same: res.candidate[k] === res.soot[k],
}))
console.log(JSON.stringify(rows, null, 1))
