// AC-46, fifth build path: @tailwindcss/postcss 4.3.x + Next's CSS minifier
// (cssnano-simple, colormin: false — the settings of Next's CssMinimizerPlugin),
// both taken from smoke/next/node_modules. Produces a copy of an existing Vite
// build whose stylesheet is replaced with the Next-path stylesheet.
//
//   node next-css.cjs <app dir> <vite out dir to copy> <dest out dir> [app.css]
const fs = require('node:fs')
const path = require('node:path')

const REPO = path.resolve(__dirname, '../../../..')
const NEXT_APP = path.join(REPO, 'smoke/next')
const nextDir = path.dirname(require.resolve('next/package.json', { paths: [NEXT_APP] }))
const postcss = require(require.resolve('postcss', { paths: [nextDir] }))
const tailwind = require(require.resolve('@tailwindcss/postcss', { paths: [NEXT_APP] }))
const cssnano = require(path.join(nextDir, 'dist/compiled/cssnano-simple'))
const twVersion = require(
  require.resolve('tailwindcss/package.json', { paths: [NEXT_APP] })
).version

const [app, srcOut, destOut, entry = 'app.css'] = process.argv.slice(2)
const harness = path.join(app, 'harness')
const from = path.join(harness, entry)

;(async () => {
  const tw = await postcss([tailwind({ base: harness })]).process(fs.readFileSync(from, 'utf8'), {
    from,
  })
  const min = await postcss([cssnano({ colormin: false }, postcss)]).process(tw.css, {
    from: undefined,
  })
  fs.rmSync(destOut, { recursive: true, force: true })
  fs.cpSync(srcOut, destOut, { recursive: true })
  const assets = path.join(destOut, 'assets')
  const css = fs.readdirSync(assets).filter((f) => f.endsWith('.css'))
  if (css.length !== 1) throw new Error(`expected one css asset, got ${css}`)
  fs.writeFileSync(path.join(assets, css[0]), min.css)
  console.log(
    JSON.stringify({
      tailwind: twVersion,
      next: require(path.join(nextDir, 'package.json')).version,
      bytes: min.css.length,
    })
  )
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
