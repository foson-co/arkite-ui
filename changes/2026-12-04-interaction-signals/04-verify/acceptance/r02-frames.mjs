// Round-02 — post-process a focus.mjs --out file: per Tab stop, how many
// elements draw a focus frame, and what the O-2 composites look like.
//
//   node r02-frames.mjs <focus-full.json> [--out summary.json]
//
// "Frame" = any element whose computed outline is not none, except the
// state frames focus.mjs tags as `active-frame` (unprefixed outline-2:
// DateRangePicker active field, selected swatch — AC-10, not focus).
import fs from 'node:fs'

const args = process.argv.slice(2)
const file = args[0]
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : null
const { results } = JSON.parse(fs.readFileSync(file, 'utf8'))

const sum = {
  stops: results.length,
  framesPerStop: {},
  multi: [],
  none: [],
  notSolid2: [],
  tagRemove: { stops: 0, ok: 0, bad: [] },
  tagInput: { stops: 0, ok: 0, bad: [] },
  hex: { stops: 0, ok: 0, bad: [] },
}
const id = (r) =>
  `${r.theme}/${r.mode}/${r.surface} #${r.i} ${r.focused.tag} "${r.focused.aria ?? r.focused.text}"`
for (const r of results) {
  const frames = r.outlined.filter((o) => o.rel !== 'active-frame')
  const n = frames.length
  sum.framesPerStop[n] = (sum.framesPerStop[n] ?? 0) + 1
  if (n > 1)
    sum.multi.push(`${id(r)} -> ${frames.map((o) => `${o.rel}:${o.el.tag}:${o.style}`).join(', ')}`)
  if (n === 0) sum.none.push(id(r))
  for (const o of frames)
    if (o.style === 'solid' && (o.width !== 2 || o.color[3] !== 1))
      sum.notSolid2.push(`${id(r)} -> ${o.rel} ${o.el.tag} ${o.width}px alpha ${o.color[3]}`)

  const f = r.focused
  // TagInput remove button: aria-label "Remove <tag>" (locale), class has focus tight ring
  if (f.tag === 'button' && /hover:bg-secondary-foreground\/20 rounded-full/.test(f.cls)) {
    sum.tagRemove.stops++
    const ok =
      n === 1 &&
      frames[0].rel === 'self' &&
      frames[0].style === 'solid' &&
      frames[0].width === 2 &&
      frames[0].color[3] === 1 &&
      frames[0].colorIsRing &&
      frames[0].edgesOk !== false
    if (ok) sum.tagRemove.ok++
    else
      sum.tagRemove.bad.push(
        `${id(r)} -> ${JSON.stringify(frames.map((o) => [o.rel, o.el.tag, o.style, o.width, o.offset, o.color, o.edgesOk]))}`
      )
  }
  // TagInput text input / ColorPicker hex input: framed by the parent box
  if (f.tag === 'input' && f.type === 'text') {
    const anc = frames.find((o) => o.rel === 'ancestor')
    const box = anc?.el.cls ?? ''
    const kind = /flex-wrap/.test(box)
      ? 'tagInput'
      : /inline-flex items-center rounded-md border/.test(box)
        ? 'hex'
        : null
    if (kind) {
      sum[kind].stops++
      const ok =
        n === 1 &&
        anc.style === 'solid' &&
        anc.width === 2 &&
        anc.offset === 0 &&
        anc.color[3] === 1 &&
        anc.colorIsRing &&
        anc.edgesOk !== false
      if (ok) sum[kind].ok++
      else
        sum[kind].bad.push(
          `${id(r)} -> ${JSON.stringify(frames.map((o) => [o.rel, o.el.tag, o.style, o.width, o.offset]))}`
        )
    }
  }
}
console.log(JSON.stringify(sum, null, 2))
if (out) fs.writeFileSync(out, JSON.stringify(sum, null, 1))
