// hover-signals round-05 verifier: adversarial <body> edges for rev 6 (AC-41,
// AC-17's iframe clause) in the throwaway consumer app (Tailwind-built CSS).
//   A  iframe: the parent's applyDarkTheme(T, iframeDoc.body) equals no call in
//      the iframe; applyDarkTheme(violet, iframeDoc #root) follows violet.
//   B  <body> replaced by a new <body> (children moved): the new one is <body>.
//   C  SSR-style inline tokens already on <body> before the call.
//   D  applyDarkTheme(T, body) then applyDarkTheme(violet, #root): #root follows
//      violet, the portal keeps the page.
//   E  record: what `text-primary` (the link variant) reads inside a subtree
//      theme — the implementer's claim that links follow the subtree theme.
// Each case runs on the default page and on the lightening dark page.
//   node r05-adv.mjs --work <dir> --engine chromium|webkit [--tag cand|mut]
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, PAGE_HELPERS, contrast, launch, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const work = path.resolve(opt('--work'))
const engine = opt('--engine', 'chromium')
const builds = JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8'))[
  opt('--tag', 'cand')
]
const { server, port } = await serve(builds['app-none'])
const url = `http://127.0.0.1:${port}/index.html?page=hover`

const PAGES = {
  'default page': { dark: false, setup: '' },
  'lightening dark page': { dark: true, setup: `A.applyDarkTheme(T('b-2563eb'));` },
}
const browser = await launch(engine)
const ctx = await browser.newContext({ viewport: { width: 900, height: 900 } })
const page = await ctx.newPage()
let bad = 0
const report = (name, ok, detail) => {
  if (!ok) bad++
  console.log(`${engine} | ${ok ? 'PASS' : 'FAIL'} | ${name} | ${detail}`)
}

async function load(frame) {
  for (let i = 0; i < 100 && !(await frame.evaluate(() => !!window.__ready)); i++)
    await new Promise((r) => setTimeout(r, 100))
  await frame.evaluate(PAGE_HELPERS)
}
async function fresh(p) {
  await page.goto(url, { waitUntil: 'commit' })
  await load(page)
  if (p.dark) await page.evaluate(() => document.documentElement.classList.add('dark'))
  await page.evaluate(() => window.acc.render({}))
  await run(p.setup)
}
async function run(setup) {
  await page.evaluate(
    ({ setup, nt }) => {
      const A = window.acc.ark
      const T = (n) =>
        n.startsWith('b-')
          ? A.createTheme({ name: 'b', primary: '#' + n.slice(2) })
          : A.themePresets[n]
      window.acc.addStyle(nt)
      return new Function('A', 'T', 'acc', setup)(A, T, window.acc)
    },
    { setup, nt: NO_TRANSITIONS }
  )
}
// rest fill, rest colour, real-pointer hover, hover colour, bg-primary-hover
async function measure(frame, m) {
  const sel = `[data-m="${m}"]`
  const rest = await frame.evaluate((s) => {
    const cs = getComputedStyle(document.querySelector(s))
    return [cs.backgroundColor, cs.color]
  }, sel)
  await frame.hover(sel)
  const hov = await frame.evaluate((s) => {
    const cs = getComputedStyle(document.querySelector(s))
    return [cs.backgroundColor, cs.color]
  }, sel)
  await page.mouse.move(890, 890)
  // the bg-primary-hover span next to the button: deep (in #root) or portal
  const span = m === 'btnPortal' ? 'portal' : 'deep'
  const deep = await frame.evaluate(
    (s) => getComputedStyle(document.querySelector(`[data-m="${s}"]`)).backgroundColor,
    span
  )
  const [h8, f8] = await frame.evaluate((cs) => cs.map((c) => window.__v.rgba(c)), hov)
  return { v: [...rest, ...hov, deep], cr: +contrast(f8, h8).toFixed(2) }
}
const same = (a, b) => JSON.stringify(a.v) === JSON.stringify(b.v)

for (const [pn, p] of Object.entries(PAGES)) {
  // A — iframe
  await fresh(p)
  await page.evaluate((u) => {
    const f = document.createElement('iframe')
    f.id = 'fr'
    f.style.cssText = 'width:800px;height:700px;position:absolute;left:0;top:0;z-index:9999'
    f.src = u
    document.body.appendChild(f)
  }, url)
  let fr = null
  for (let i = 0; i < 100 && !fr; i++) {
    fr = page.frames().find((f) => f !== page.mainFrame() && f.url().includes('page=hover'))
    if (!fr) await new Promise((r) => setTimeout(r, 100))
  }
  await load(fr)
  if (p.dark) await fr.evaluate(() => document.documentElement.classList.add('dark'))
  await fr.evaluate(() => window.acc.render({}))
  await fr.evaluate((nt) => window.acc.addStyle(nt), NO_TRANSITIONS)
  // the iframe's own page theme, applied with the iframe's own module
  if (p.dark)
    await fr.evaluate(() =>
      window.acc.ark.applyDarkTheme(window.acc.ark.createTheme({ name: 'b', primary: '#2563eb' }))
    )
  const fb = await measure(fr, 'btn')
  // the PARENT's module, the iframe's <body>
  await run(`A.applyDarkTheme(T('b-2563eb'), document.getElementById('fr').contentDocument.body)`)
  const fa = await measure(fr, 'btn')
  const fcol = await fr.evaluate(() =>
    Array.from(document.body.style).filter((k) => k.startsWith('--color-'))
  )
  report(
    `A ${pn}: parent applyDarkTheme(#2563eb, iframe <body>) = no call`,
    same(fa, fb) && fcol.length === 0,
    `before ${JSON.stringify(fb.v)} after ${JSON.stringify(fa.v)} fg/hover ${fa.cr} iframe body --color-* ${JSON.stringify(fcol)}`
  )
  await run(
    `A.applyDarkTheme(T('violet'), document.getElementById('fr').contentDocument.getElementById('root'))`
  )
  const fv = await measure(fr, 'btn')
  const wantV = await fr.evaluate(() => {
    const t = window.acc.ark.themePresets.violet.dark
    return window.__v.ref(
      `color-mix(in oklab, hsl(${t.primary}) 88%, black)`,
      document.querySelector('[data-m="btn"]').parentElement
    )
  })
  report(
    `A ${pn}: parent applyDarkTheme(violet, iframe #root) follows violet`,
    fv.v[2] === wantV && fv.cr >= 4.5,
    `hover ${fv.v[2]} want ${wantV} fg/hover ${fv.cr}`
  )

  // B — <body> replaced
  await fresh(p)
  const bb = await measure(page, 'btn')
  await run(`const nb = document.createElement('body')
    while (document.body.firstChild) nb.appendChild(document.body.firstChild)
    document.documentElement.replaceChild(nb, document.body)`)
  const bm = await measure(page, 'btn')
  await run(`A.applyDarkTheme(T('b-2563eb'), document.body)`)
  const ba = await measure(page, 'btn')
  report(
    `B ${pn}: replaced <body>, applyDarkTheme(#2563eb, new body) = no call`,
    same(bm, bb) && same(ba, bb),
    `before ${JSON.stringify(bb.v)} after ${JSON.stringify(ba.v)} fg/hover ${ba.cr}`
  )

  // C — SSR inline on <body>
  await fresh(p)
  await run(
    `document.body.setAttribute('style', '--primary: 0 80% 40%; --primary-foreground: 0 0% 100%; --primary-hover-mix: 0 0% 100%')`
  )
  const cb = await measure(page, 'btn')
  for (const [n, m] of [
    ['violet', 'dark'],
    ['b-2563eb', 'dark'],
    ['default', 'light'],
  ]) {
    await run(`A.${m === 'dark' ? 'applyDarkTheme' : 'applyTheme'}(T('${n}'), document.body)`)
    const ca = await measure(page, 'btn')
    report(
      `C ${pn}: SSR tokens on <body>, then ${n} ${m} on body = before`,
      same(ca, cb) && ca.cr >= 4.5,
      `after ${JSON.stringify(ca.v)} fg/hover ${ca.cr}`
    )
  }

  // D — body, then #root
  await fresh(p)
  const dp = await measure(page, 'btnPortal')
  await run(
    `A.applyDarkTheme(T('b-2563eb'), document.body); A.applyDarkTheme(T('violet'), document.getElementById('root'))`
  )
  const dr = await measure(page, 'btn')
  const dpa = await measure(page, 'btnPortal')
  const wantD = await page.evaluate(() => {
    const t = window.acc.ark.themePresets.violet.dark
    return window.__v.ref(
      `color-mix(in oklab, hsl(${t.primary}) 88%, black)`,
      document.querySelector('[data-m="btn"]').parentElement
    )
  })
  report(
    `D ${pn}: body then #root — #root follows violet dark, the portal keeps the page`,
    dr.v[2] === wantD && dr.cr >= 4.5 && same(dpa, dp),
    `btn hover ${dr.v[2]} want ${wantD} fg/hover ${dr.cr}; portal ${JSON.stringify(dpa.v)} page ${JSON.stringify(dp.v)}`
  )

  // E — record: what text-primary (link variant) reads inside a subtree theme
  await fresh(p)
  await run(`A.applyTheme(T('violet'), document.querySelector('.section'))`)
  const e = await page.evaluate(() => {
    const probe = (parent) => {
      const i = document.createElement('i')
      i.style.color = 'var(--color-primary)'
      parent.appendChild(i)
      const c = getComputedStyle(i).color
      i.remove()
      return c
    }
    return {
      inside: probe(document.querySelector('[data-m="deep"]').parentElement),
      outside: probe(document.querySelector('[data-m="portal"]').parentElement),
      violet: window.__v.ref(`hsl(${window.acc.ark.themePresets.violet.light.primary})`),
    }
  })
  console.log(
    `${engine} | RECORD | E ${pn}: text-primary inside applyTheme(violet, .section) ${e.inside} (violet ${e.violet}); outside ${e.outside}`
  )
}
await browser.close()
server.close()
process.exitCode = bad ? 1 : 0
