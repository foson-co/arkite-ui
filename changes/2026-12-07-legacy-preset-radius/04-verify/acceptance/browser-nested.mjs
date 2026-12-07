// AC-02 [property] and the behaviour AC-05(a)(b)(c) / AC-06 describe, measured
// in real Chromium on CSS compiled by Tailwind from HEAD:
//   C = styles.css only, B = styles.css + @config preset, A = preset alone.
// fast-check draws r (:root --radius, 0–32px) and n (nested --radius, 0–48px).
//   node browser-nested.mjs <repo>
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { REPO, build, check, done } from './lib.mjs'

const require = createRequire(join(REPO, 'package.json'))
const fcm = await import(pathToFileURL(require.resolve('fast-check')).href)
const fc = fcm.default ?? fcm
const pw = await import(pathToFileURL(require.resolve('playwright')).href)
const chromium = pw.chromium ?? pw.default.chromium

const STEPS = ['rounded-lg', 'rounded-md', 'rounded-sm', 'dark']
const entry = join(REPO, 'src/styles/index.css')
const preset = join(REPO, 'src/tailwind-preset.ts')
const violet = readFileSync(join(REPO, 'src/styles/themes/violet.css'), 'utf8')
const CSS = {
  C: await build(`@import '${entry}';`, REPO, STEPS),
  B: await build(`@import '${entry}';\n@config '${preset}';`, REPO, STEPS),
  A: await build(`@import 'tailwindcss';\n@config '${preset}';`, REPO, STEPS),
}

const expected = (r) => ({
  lg: r,
  md: Math.max(r - 2, Math.min(r, 2)),
  sm: Math.max(r - 4, Math.min(r, 2)),
})
const HTML = `<!doctype html><html><head><style id="s"></style></head><body>
<div id="out"><div class="rounded-lg"></div><div class="rounded-md"></div><div class="rounded-sm"></div></div>
<div id="nest"><div class="rounded-lg"></div><div class="rounded-md"></div><div class="rounded-sm"></div></div>
</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent(HTML)

async function load(css) {
  await page.evaluate((c) => {
    document.getElementById('s').textContent = c
    document.documentElement.removeAttribute('style')
    document.getElementById('nest').removeAttribute('style')
    document.getElementById('nest').className = ''
  }, css)
}
async function measure(r, n) {
  return page.evaluate(
    ([r, n]) => {
      if (r !== null) document.documentElement.style.setProperty('--radius', `${r}px`)
      if (n !== null) document.getElementById('nest').style.setProperty('--radius', `${n}px`)
      const read = (id) => {
        const [lg, md, sm] = [...document.getElementById(id).children].map((el) => {
          const s = getComputedStyle(el)
          const c = [
            s.borderTopLeftRadius,
            s.borderTopRightRadius,
            s.borderBottomRightRadius,
            s.borderBottomLeftRadius,
          ]
          if (new Set(c).size !== 1) return NaN
          return parseFloat(c[0])
        })
        return { lg, md, sm }
      }
      return { out: read('out'), nest: read('nest') }
    },
    [r, n]
  )
}
const same = (a, b) => ['lg', 'md', 'sm'].every((k) => Math.abs(a[k] - b[k]) < 0.01)

const R = fc.integer({ min: 0, max: 32 })
const N = fc.integer({ min: 0, max: 48 })

// AC-02 / AC-05(a): styles.css (C) and styles.css+@config (B) — nested override changes nothing.
for (const k of ['C', 'B']) {
  await load(CSS[k])
  let bad = null
  try {
    await fc.assert(
      fc.asyncProperty(R, N, async (r, n) => {
        const m = await measure(r, n)
        const ok = same(m.out, expected(r)) && same(m.nest, expected(r))
        if (!ok) bad = { r, n, m }
        return ok
      }),
      { numRuns: 200, seed: 20261207 }
    )
  } catch (e) {
    bad ??= String(e)
  }
  check(
    `AC-02/AC-05(a) [${k}] nested --radius never moves rounded-lg/md/sm; formula holds (200 runs)`,
    !bad,
    JSON.stringify(bad)
  )
}

// AC-05(b): preset alone — nested override DOES change them (to the nested value's formula).
await load(CSS.A)
{
  let bad = null,
    differ = 0
  try {
    await fc.assert(
      fc.asyncProperty(R, N, async (r, n) => {
        const m = await measure(r, n)
        const ok = same(m.out, expected(r)) && same(m.nest, expected(n))
        if (!same(m.out, m.nest)) differ++
        if (!ok) bad = { r, n, m }
        return ok
      }),
      { numRuns: 200, seed: 20261207 }
    )
  } catch (e) {
    bad ??= String(e)
  }
  check(
    'AC-05(b) [A] nested --radius n gives nested rounded-* = formula(n), outside = formula(r) (200 runs)',
    !bad,
    JSON.stringify(bad)
  )
  check(
    'AC-05(b) [A] the difference is observable (some runs differ inside vs outside)',
    differ > 0,
    `${differ} runs differ`
  )
}

// AC-05(c): :root only — A, B and C give the same corners for every r.
{
  let bad = null
  for (let r = 0; r <= 32; r++) {
    const got = {}
    for (const k of ['A', 'B', 'C']) {
      await load(CSS[k])
      got[k] = (await measure(r, null)).out
    }
    if (!(same(got.A, got.C) && same(got.B, got.C) && same(got.C, expected(r)))) {
      bad = { r, got }
      break
    }
  }
  check(
    'AC-05(c) :root --radius r (0..32px) gives identical corners in A, B, C',
    !bad,
    JSON.stringify(bad)
  )
}

// AC-06 ThemeSystem `.dark` item: violet.css + nested `.dark` with :root override 12px.
{
  const res = {}
  for (const k of ['C', 'A']) {
    await load(CSS[k] + '\n' + violet + '\n:root{--radius:12px}')
    res[k] = await page.evaluate(() => {
      document.getElementById('nest').className = 'dark'
      const px = (id) =>
        parseFloat(getComputedStyle(document.getElementById(id).children[0]).borderTopLeftRadius)
      return { out: px('out'), nest: px('nest') }
    })
  }
  check(
    'AC-06 ThemeSystem: with styles.css, nested .dark (violet 0.5rem) leaves rounded-lg at the :root override',
    res.C.out === 12 && res.C.nest === 12,
    JSON.stringify(res.C)
  )
  check(
    'AC-06 ThemeSystem: on preset alone, nested .dark moves rounded-lg to 8px',
    res.A.out === 12 && res.A.nest === 8,
    JSON.stringify(res.A)
  )
}

await browser.close()
done()
