// FIX-2 (round-01) reproduction: the "Foundation/Hover Signals" DefaultDark
// story renders in light colours in Storybook's default state.
//   pnpm build-storybook && node fix2-story.mjs <storybook-static dir>
// Prints, per story, the <html> class, the inline --primary on <html> and the
// story wrapper's computed background.
import path from 'node:path'
import { launch, serve } from './lib.mjs'

const sb = await serve(path.resolve(process.argv[2]))
const browser = await launch('chromium')
const page = await browser.newPage()
const look = () =>
  page.evaluate(() => ({
    htmlClass: document.documentElement.className,
    inlinePrimary: document.documentElement.style.getPropertyValue('--primary'),
    wrapperBg: getComputedStyle(document.querySelector('#storybook-root > div')).backgroundColor,
  }))
for (const [id, globals] of [['default-dark'], ['default-dark', 'mode:dark'], ['brand-dark']]) {
  await page.goto(
    `http://127.0.0.1:${sb.port}/iframe.html?id=foundation-hover-signals--${id}&viewMode=story${globals ? '&globals=' + globals : ''}`
  )
  await page.waitForSelector('#storybook-root *')
  await page.waitForTimeout(800)
  console.log(id, globals ?? '(default globals)', JSON.stringify(await look()))
}
await browser.close()
sb.server.close()
