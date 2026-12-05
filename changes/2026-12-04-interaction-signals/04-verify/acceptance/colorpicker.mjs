// AC-10 (ColorPicker) and the AC-04 swatch exception, candidate build.
//   node colorpicker.mjs --builds <work>/builds.json
import fs from 'node:fs'
import { PAGE_HELPERS, chromium, serve } from './lib.mjs'
const args = process.argv.slice(2)
const builds = JSON.parse(fs.readFileSync(args[args.indexOf('--builds') + 1], 'utf8'))
const near = (a, b) => [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= 1)
const browser = await (await chromium()).launch()
let fails = 0
const read = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll('[role="group"] button')].map((b) => {
      const cs = getComputedStyle(b)
      const A = window.__acc
      return {
        label: b.getAttribute('aria-label'),
        o: [cs.outlineStyle, cs.outlineWidth, cs.outlineOffset].join(' '),
        c: A.rgba(cs.outlineColor),
        primary: A.rgba(`hsl(${A.v('--primary', b)})`),
        ring: A.rgba(`hsl(${A.v('--ring', b)})`),
        fv: b.matches(':focus-visible'),
        shadow: cs.boxShadow,
      }
    })
  )
for (const theme of ['default', 'violet', 'neutral', 'ocean', 'forest']) {
  const { server, port } = await serve(
    builds.candidate[theme === 'violet' ? 'app-violet-none' : 'app-none']
  )
  for (const mode of ['light', 'dark']) {
    const p = await browser.newPage()
    await p.addInitScript(PAGE_HELPERS)
    await p.goto(`http://127.0.0.1:${port}/?page=color&theme=${theme}&mode=${mode}`)
    await p.addStyleTag({ content: '*{transition:none!important}' })
    await p.waitForSelector('[role="group"] button')
    let sw = await read(p)
    const sel = sw.filter((s) => s.o.startsWith('solid'))
    const ok1 = sel.length === 1 && sel[0].o === 'solid 2px 1px' && near(sel[0].c, sel[0].primary)
    // mouse click another swatch -> it becomes selected, primary frame, not focus-visible
    await p.click('[role="group"] button >> nth=0')
    sw = await read(p)
    const ok2 =
      sw[0].o === 'solid 2px 1px' &&
      near(sw[0].c, sw[0].primary) &&
      !sw[0].fv &&
      sw.filter((s) => s.o.startsWith('solid')).length === 1
    // keyboard focus a swatch -> focus frame (ring, outset 2)
    await p.keyboard.press('Tab')
    sw = await read(p)
    const f = sw.find((s) => s.fv)
    const ok3 = f && f.o === 'solid 2px 2px' && near(f.c, f.ring)
    const ok = ok1 && ok2 && ok3
    if (!ok) fails++
    console.log(
      theme,
      mode,
      ok ? 'PASS' : 'FAIL',
      JSON.stringify({ ok1, ok2, ok3, focused: f && f.o })
    )
    await p.close()
  }
  server.close()
}
await browser.close()
console.log(fails ? `FAIL ${fails}` : 'PASS')
