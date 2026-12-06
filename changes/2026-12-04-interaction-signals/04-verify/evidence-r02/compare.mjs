#!/usr/bin/env node
/**
 * AC-33 / AC-45 for changes/2026-12-04-interaction-signals.
 *
 * Main comparison: the soot baseline (origin/main) against the candidate, on
 * every static shot (no hover, no focus) of the five presets in light and
 * dark (AC-33). The brand theme is compared with the same rules and reported
 * separately. Elements are paired by document order. A shot whose element
 * count or tag sequence differs is reported as unpaired, not compared
 * loosely — with one exception: the `<span>` the candidate's NavbarLink wraps
 * around its content (revision 3, Q13) does not exist in the baseline. It is
 * recognised by its class (the group-focus-visible frame), taken out before
 * pairing, and counted as an unpaired element.
 *
 * Compared per element (19): color, background-color, four border colors,
 * four radii, box-shadow, outline-style, outline-width, outline-offset,
 * outline-color, text-decoration-line, font-weight, opacity, and a summary
 * of the ::before box (the current-location and selection bars are drawn
 * there). outline-color and outline-offset are only compared when either side
 * draws an outline (outline-style not `none`): the candidate's focus recipe
 * sets `outline-color` at rest to keep the frame from fading in, and an
 * outline that is not drawn has no visible color (03-build.md S1, decision 1).
 *
 * Allowed differences — Proposal AC-33 with the revision 2 / 3 additions. Each
 * rule names the candidate-side property that identifies the element:
 *   marker        ::before of an element carrying a current-location or
 *                 selection bar class (before:border-s-2 / before:border-b-2):
 *                 active Sidebar item, rail group, Navbar item, Tree row
 *   link          text-decoration-line of an element with the link recipe
 *                 (underline-offset-4): link buttons, the date pickers' Today
 *   copy-link     the four radii of a CopyButton link (data-ev="copy-link", AC-47)
 *   today         color, background, border colors, font-weight of the day
 *                 with aria-current="date" drawn with the today border
 *   active-frame  outline style / width / offset / color and box-shadow (the
 *                 old translucent ring) of an element with a bare `outline-2` class: the DateRangePicker field being
 *                 edited, its calendar trigger while open, the chosen
 *                 ColorPicker swatch
 * Anything else is "not allowed" and fails the verdict.
 *
 * Control (AC-45): the same pairing on the focus and hover shots must find
 * differences; zero means the comparator sees nothing and the verdict is
 * void. Each focus shot is also listed with its own count.
 *
 * For information: 0.23.1 against the candidate, difference counts only.
 *
 * Usage:  node compare.mjs      writes computed-style-diff.md
 * Exit:   0 pass; 1 fail; 2 missing input
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'

import * as prettier from 'prettier'

const HERE = path.dirname(fileURLToPath(import.meta.url))

// Same order as PROPS in capture.mjs, then the ::before summary.
const PROPS = [
  'color',
  'background-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
  'box-shadow',
  'outline-style',
  'outline-width',
  'outline-offset',
  'outline-color',
  'text-decoration-line',
  'font-weight',
  'opacity',
  '::before',
]
const P = Object.fromEntries(PROPS.map((p, i) => [p, i]))
const PRESETS = ['default', 'violet', 'neutral', 'ocean', 'forest']
const RADII = PROPS.filter((p) => p.endsWith('-radius'))
const OUTLINE = ['outline-style', 'outline-width', 'outline-offset', 'outline-color']
const TODAY = [
  'color',
  'background-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'font-weight',
]

function load(name) {
  const file = path.join(HERE, 'computed', `${name}.json.gz`)
  if (!fs.existsSync(file)) {
    console.error(`✗ ${file} not found — run capture.mjs first`)
    process.exit(2)
  }
  return JSON.parse(gunzipSync(fs.readFileSync(file)).toString('utf8'))
}

const tokens = (el) => el.cls.split(/\s+/).filter(Boolean)
const isInsertedSpan = (el) =>
  el.tag === 'span' && tokens(el).includes('group-focus-visible/focus:outline-2')

function allowedBy(el, prop) {
  const t = tokens(el)
  if (prop === '::before' && t.some((c) => c === 'before:border-s-2' || c === 'before:border-b-2'))
    return 'marker'
  if (prop === 'text-decoration-line' && t.includes('underline-offset-4')) return 'link'
  if (RADII.includes(prop) && el.ev === 'copy-link') return 'copy-link'
  if (TODAY.includes(prop) && el.cur === 'date' && t.includes('border-primary')) return 'today'
  // The frame replaced a translucent box-shadow ring on the same elements.
  if ((OUTLINE.includes(prop) || prop === 'box-shadow') && t.includes('outline-2'))
    return 'active-frame'
  return null
}

const describe = (el) =>
  `<${el.tag}${el.ev ? ` data-ev="${el.ev}"` : ''}${el.cur ? ` aria-current="${el.cur}"` : ''}${
    el.text ? ` “${el.text}”` : ''
  }> .${tokens(el).slice(0, 5).join('.') || '(no class)'}`

/** Compare one shot. Returns { unpaired } or { elements, inserted, diffs }. */
function compareShot(left, right, { dropInserted }) {
  const inserted = dropInserted ? right.filter(isInsertedSpan).length : 0
  const r = dropInserted ? right.filter((el) => !isInsertedSpan(el)) : right
  if (left.length !== r.length || left.some((el, i) => el.tag !== r[i].tag)) {
    return { unpaired: `${left.length} vs ${r.length} elements, or tags differ`, inserted }
  }
  const diffs = []
  left.forEach((a, i) => {
    const b = r[i]
    const drawn = a.s[P['outline-style']] !== 'none' || b.s[P['outline-style']] !== 'none'
    PROPS.forEach((prop, p) => {
      if (a.s[p] === b.s[p]) return
      if ((prop === 'outline-color' || prop === 'outline-offset') && !drawn) return
      diffs.push({
        prop,
        left: a.s[p],
        right: b.s[p],
        element: describe(b),
        rule: allowedBy(b, prop),
      })
    })
  })
  return { elements: left.length, inserted, diffs }
}

function compareAll(a, b, filter) {
  const out = []
  for (const key of Object.keys(a)) {
    const [theme, mode, id] = key.split('/')
    const shot = a[key]
    if (!filter({ theme, mode, id, shot })) continue
    if (!b[key]) {
      out.push({ key, unpaired: 'missing on the right-hand side' })
      continue
    }
    out.push({
      key,
      kind: shot.kind,
      ...compareShot(shot.elements, b[key].elements, { dropInserted: true }),
    })
  }
  return out
}

const soot = load('soot')
const cand = load('candidate')
const v0231 = fs.existsSync(path.join(HERE, 'computed', 'v0231.json.gz')) ? load('v0231') : null
const meta = fs.existsSync(path.join(HERE, 'computed', 'meta.json.gz')) ? load('meta') : null

const main = compareAll(
  soot,
  cand,
  ({ theme, shot }) => shot.kind === 'static' && PRESETS.includes(theme)
)
const brand = compareAll(
  soot,
  cand,
  ({ theme, shot }) => shot.kind === 'static' && theme === 'brand'
)
const control = compareAll(soot, cand, ({ shot }) => shot.kind !== 'static')
const info = v0231 ? compareAll(v0231, cand, () => true) : []

const flat = (shots) => shots.flatMap((s) => (s.diffs ?? []).map((d) => ({ ...d, shot: s.key })))
const mainDiffs = flat(main)
const allowed = mainDiffs.filter((d) => d.rule)
const unexpected = mainDiffs.filter((d) => !d.rule)
const unpaired = main.filter((s) => s.unpaired)
const brandUnexpected = flat(brand).filter((d) => !d.rule)
const insertedTotal = main.reduce((n, s) => n + (s.inserted ?? 0), 0)
const elements = main.reduce((n, s) => n + (s.elements ?? 0), 0)
const controlDiffs = flat(control).length
const focusShots = control.filter((s) => s.kind === 'focus')
const focusWithoutDiff = focusShots.filter((s) => !s.unpaired && s.diffs.length === 0)
const controlOk = controlDiffs > 0
const pass = unpaired.length === 0 && unexpected.length === 0 && controlOk

const byRule = Object.entries(
  allowed.reduce((acc, d) => ((acc[d.rule] = (acc[d.rule] ?? 0) + 1), acc), {})
)

// Self-checks recorded by capture.mjs in the candidate.
const outline = meta?.checks.outline ?? []
const outlineDrawn = outline.filter((c) => !c.none)
const outlineEdgesOk = outlineDrawn.filter((c) => Object.values(c.edges).every((e) => e.ok))
const outlineBad = outlineDrawn.filter((c) => !Object.values(c.edges).every((e) => e.ok))
const bars = meta?.checks.bars ?? []
const barsBad = bars.filter((b) => !b.ok)

// AC-07: the focused element's outline in forced-colors mode.
const forced = (rec) =>
  Object.entries(rec)
    .filter(([, shot]) => shot.forced)
    .map(([key, shot]) => {
      const el = shot.elements.find((e) => e.focused)
      return { key, style: el?.s[P['outline-style']], width: el?.s[P['outline-width']] }
    })
const forcedCand = forced(cand)
const forcedSoot = forced(soot)
const forcedOk =
  forcedCand.length > 0 && forcedCand.every((f) => f.style === 'solid' && parseFloat(f.width) >= 2)

const code = (v) => `\`${String(v).replace(/\|/g, '\\|') || '(empty)'}\``
const lines = [
  '# Computed-style comparison: soot baseline vs candidate (interaction signals)',
  '',
  'Generated by `compare.mjs` from the records `capture.mjs` wrote. Do not edit by hand.',
  '',
  `**Verdict (AC-33): ${pass ? 'PASS' : 'FAIL'}**`,
  '',
  '| | |',
  '| --- | --- |',
  ...(meta
    ? [
        `| Captured | ${meta.capturedAt} |`,
        `| Chromium | ${meta.chromium} |`,
        ...Object.entries(meta.packages).map(
          ([name, b]) =>
            `| Package \`${name}\` | ${b.package}, ${b.origin}${b.commit ? `, commit \`${b.commit}\`` : ''} |`
        ),
      ]
    : []),
  `| Static shots compared (five presets × light/dark) | ${main.length - unpaired.length} of ${main.length} |`,
  `| Elements compared | ${elements} |`,
  `| Properties per element | ${PROPS.length} (${PROPS.join(', ')}) |`,
  `| Allowed differences | ${allowed.length} (${byRule.map(([r, n]) => `${r} ${n}`).join(', ') || 'none'}) |`,
  `| Differences not allowed | ${unexpected.length} |`,
  `| Shots that could not be paired | ${unpaired.length} |`,
  `| Elements only in the candidate (NavbarLink span, not paired) | ${insertedTotal} |`,
  `| Brand theme (\`createTheme('#2563eb')\`), same rules | ${flat(brand).length} differences, ${brandUnexpected.length} not allowed |`,
  `| Control (AC-45): focus and hover shots, soot vs candidate | ${controlDiffs} differences (${controlOk ? 'the comparator sees the change' : 'NONE — the comparator is not working'}); focus shots without any difference: ${focusWithoutDiff.length} of ${focusShots.length} |`,
  ...(v0231
    ? [
        `| For information: 0.23.1 vs candidate, all shots | ${flat(info).length} differences; ${info.filter((s) => s.unpaired).length} of ${info.length} shots unpaired |`,
      ]
    : []),
  `| Candidate self-check: outline drawn on all four edges (AC-03) | ${outlineEdgesOk.length} of ${outlineDrawn.length} focus shots; ${outline.length - outlineDrawn.length} shots with no library outline (browser default) |`,
  `| forced-colors (AC-07): focused element's outline, candidate | ${forcedCand.map((f) => `${f.key} ${f.style} ${f.width}`).join('; ')} (${forcedOk ? 'all solid, ≥ 2px' : 'NOT all solid ≥ 2px'}) |`,
  `| forced-colors, soot baseline for comparison | ${forcedSoot.map((f) => `${f.key} ${f.style} ${f.width}`).join('; ')} |`,
  `| State shots that could not be produced (recorded, not captured) | ${(meta?.unavailable ?? []).length}${(meta?.unavailable ?? []).length ? ` — see the list below` : ''} |`,
  `| Candidate self-check: bar pixels in the bar color | ${bars.length - barsBad.length} of ${bars.length} |`,
  '',
  '## Per static shot (five presets)',
  '',
  '| Shot | Elements | Allowed | Not allowed | Unpaired elements |',
  '| --- | --- | --- | --- | --- |',
  ...main.map((s) =>
    s.unpaired
      ? `| ${s.key} | — | — | unpaired: ${s.unpaired} | ${s.inserted ?? 0} |`
      : `| ${s.key} | ${s.elements} | ${s.diffs.filter((d) => d.rule).length} | ${s.diffs.filter((d) => !d.rule).length} | ${s.inserted} |`
  ),
  '',
  '## Differences not allowed',
  '',
  unexpected.length ? '| Shot | Property | Element | Soot | Candidate |' : '_None._',
  ...(unexpected.length ? ['| --- | --- | --- | --- | --- |'] : []),
  ...unexpected.map(
    (d) => `| ${d.shot} | ${d.prop} | ${code(d.element)} | ${code(d.left)} | ${code(d.right)} |`
  ),
  '',
  '## Allowed differences (first 40 per rule)',
  '',
  ...byRule.flatMap(([rule]) => [
    `### ${rule}`,
    '',
    '| Shot | Property | Element | Soot | Candidate |',
    '| --- | --- | --- | --- | --- |',
    ...allowed
      .filter((d) => d.rule === rule)
      .slice(0, 40)
      .map(
        (d) => `| ${d.shot} | ${d.prop} | ${code(d.element)} | ${code(d.left)} | ${code(d.right)} |`
      ),
    '',
  ]),
  '## Control: focus shots',
  '',
  '| Shot | Differences |',
  '| --- | --- |',
  ...focusShots.map(
    (s) => `| ${s.key} | ${s.unpaired ? `unpaired: ${s.unpaired}` : s.diffs.length} |`
  ),
  '',
  '## State shots that could not be produced',
  '',
  (meta?.unavailable ?? []).length ? '| Package/theme/mode/shot | Reason |' : '_None._',
  ...((meta?.unavailable ?? []).length ? ['| --- | --- |'] : []),
  ...(meta?.unavailable ?? []).map((u) => `| ${u.key} | ${code(u.reason)} |`),
  '',
  '## Candidate self-checks that failed',
  '',
  outlineBad.length || barsBad.length ? '| Check | Shot | Detail |' : '_None._',
  ...(outlineBad.length || barsBad.length ? ['| --- | --- | --- |'] : []),
  ...outlineBad.map(
    (c) =>
      `| outline edges | ${c.key} | want ${c.want}; ${Object.entries(c.edges)
        .map(([e, v]) => `${e} ${v.got}${v.ok ? '' : ' ✗'}`)
        .join(', ')} |`
  ),
  ...barsBad.map(
    (b) => `| bar | ${b.key} | “${b.label}” ${b.side}: want ${b.want}, got ${b.got} |`
  ),
  '',
]

const report = path.join(HERE, 'computed-style-diff.md')
const options = await prettier.resolveConfig(report)
fs.writeFileSync(report, await prettier.format(lines.join('\n'), { ...options, filepath: report }))
console.log(
  `${pass ? 'PASS' : 'FAIL'} — ${elements} elements in ${main.length} static shots; ` +
    `${allowed.length} allowed, ${unexpected.length} not allowed, ${unpaired.length} unpaired; ` +
    `control ${controlDiffs}; outline edges ${outlineEdgesOk.length}/${outlineDrawn.length}; ` +
    `bars ${bars.length - barsBad.length}/${bars.length}`
)
process.exit(pass ? 0 : 1)
