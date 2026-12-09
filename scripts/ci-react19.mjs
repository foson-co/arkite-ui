#!/usr/bin/env node
// ci-react19.mjs — run CI's React 19 matrix locally, the way CI runs it.
//
// Usage:
//   pnpm ci:react19                      # all three jobs, on HEAD
//   pnpm ci:react19 -- --jobs test       # only some: typecheck,test,keyboard
//   pnpm ci:react19 -- --ref feat/x      # another commit or branch
//   pnpm ci:react19 -- --keep            # keep the scratch worktree for debugging
//
// Why: the React 19 jobs rewrite package.json (pnpm overrides) and install
// with --no-frozen-lockfile, so they cannot run in your working tree. In
// 0.26.0 the local "CI-form" runs skipped them for exactly that reason and
// `test:react19` failed only on GitLab (React 19.2 renders useId as `_r_5_`).
//
// What it does: reads the `.react19-setup` before_script and the `script:`
// of `typecheck:react19`, `test:react19` and `keyboard:browser:react19`
// straight from .gitlab-ci.yml (no second copy to drift), checks out the
// commit into a scratch git worktree, runs them there, and removes it.
// Committed state only: uncommitted edits are not in the worktree.

import { execSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const JOBS = {
  typecheck: 'typecheck:react19',
  test: 'test:react19',
  keyboard: 'keyboard:browser:react19',
}

const args = process.argv.slice(2).filter((a) => a !== '--')
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? undefined : args[i + 1]
}
const keep = args.includes('--keep')
const ref = flag('--ref') ?? 'HEAD'
const wanted = (flag('--jobs') ?? Object.keys(JOBS).join(',')).split(',').map((s) => s.trim())
for (const j of wanted) {
  if (!JOBS[j]) fail(`unknown job "${j}" — use ${Object.keys(JOBS).join(', ')}`)
}

function fail(message) {
  console.error(`\n✗ ci:react19: ${message}`)
  process.exit(1)
}

const repo = execSync('git rev-parse --show-toplevel', { encoding: 'utf8' }).trim()
const ci = readFileSync(join(repo, '.gitlab-ci.yml'), 'utf8').split('\n')

/** Lines of the top-level YAML block that starts with `header`. */
function block(header) {
  const start = ci.findIndex((l) => l === header || l.startsWith(`${header} `))
  if (start === -1) fail(`.gitlab-ci.yml has no top-level "${header}" — update this script`)
  const end = ci.findIndex((l, i) => i > start && /^\S/.test(l) && !l.startsWith('#'))
  return ci.slice(start + 1, end === -1 ? undefined : end)
}

/** The `- …` items of `key:` inside a block; folded `>` items are joined like YAML does. */
function list(lines, key, where) {
  const at = lines.findIndex((l) => l.trim() === `${key}:`)
  if (at === -1) fail(`${where} has no "${key}:" — update this script`)
  const indent = lines[at].search(/\S/)
  const items = []
  for (let i = at + 1; i < lines.length; i++) {
    const line = lines[i]
    if (line.trim() === '' || line.trim().startsWith('#')) continue
    if (line.search(/\S/) <= indent) break
    const item = line.trim()
    if (!item.startsWith('- ')) {
      if (!items.length) fail(`${where} "${key}:" is not a list`)
      items[items.length - 1] += ` ${item}` // continuation of a folded scalar
      continue
    }
    items.push(item.slice(2) === '>' ? '' : item.slice(2))
  }
  if (!items.length) fail(`${where} "${key}:" is empty`)
  return items.map((s) => s.trim())
}

const setup = list(block('.react19-setup:'), 'before_script', '.react19-setup')
if (!setup.some((c) => c.includes("react:'19.x'"))) {
  fail('.react19-setup no longer sets the React 19 override — update this script')
}
const plan = wanted.map((j) => {
  const lines = block(`${JOBS[j]}:`)
  if (!lines.some((l) => l.includes('*react19-setup'))) {
    fail(`${JOBS[j]} no longer uses *react19-setup — update this script`)
  }
  return { job: JOBS[j], script: list(lines, 'script', JOBS[j]) }
})

if (execSync('git status --porcelain', { encoding: 'utf8' }).trim() && ref === 'HEAD') {
  console.warn('⚠ Uncommitted changes are NOT included: the worktree checks out HEAD.')
}
const sha = execSync(`git rev-parse --short ${ref}`, { encoding: 'utf8' }).trim()
const dir = mkdtempSync(join(tmpdir(), 'arkite-ci-react19-'))
const run = (cmd, cwd) => spawnSync(cmd, { cwd, shell: true, stdio: 'inherit' }).status === 0

console.log(`\n── ci:react19 on ${sha} in ${dir}`)
const results = []
try {
  if (!run(`git worktree add --detach "${dir}" ${sha}`, repo)) fail('git worktree add failed')
  for (const cmd of setup) {
    console.log(`\n$ ${cmd}`)
    // corepack is how CI gets pnpm; locally pnpm is usually already there and
    // `corepack enable` may need permissions it does not have.
    if (!run(cmd, dir) && !cmd.startsWith('corepack ')) fail(`setup step failed: ${cmd}`)
  }
  for (const { job, script } of plan) {
    console.log(`\n── ${job}`)
    const ok = script.every((cmd) => (console.log(`$ ${cmd}`), run(cmd, dir)))
    results.push({ job, ok })
  }
} finally {
  if (keep) console.log(`\nKept: ${dir}  (remove with: git worktree remove --force "${dir}")`)
  else {
    spawnSync(`git worktree remove --force "${dir}"`, { cwd: repo, shell: true })
    rmSync(resolve(dir), { recursive: true, force: true })
  }
}

console.log('\n── ci:react19 summary')
for (const { job, ok } of results) console.log(`${ok ? '✓' : '✗'} ${job}`)
process.exit(results.every((r) => r.ok) ? 0 : 1)
