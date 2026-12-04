import { describe, it, expect } from 'vitest'
import {
  componentSources,
  scanComponents,
  scanFocusSource,
  splitClass,
  type FocusFinding,
} from './__fixtures__/focus-source-scan'

// Source-level guard for focus indicators (interaction-signals Design I-3).
// The browser specs measure the components they render; this reads every
// component file, so a faint or shadow-drawn focus ring cannot come back in a
// component no spec happens to cover.
//
// It is a ratchet while the change is being built: PENDING lists the files
// that still carry the old pattern, by the slice that rewrites them. A file
// leaves the list in the commit that fixes it — the second test below fails
// if an entry is left behind — and the change is done when the list is empty.

/**
 * Places that remove the outline on purpose (Proposal, appendix C). The count
 * is per file and fixed: a tenth menu-style exception is a design decision,
 * not something to add here quietly.
 */
const NO_OUTLINE_BY_DESIGN: Record<string, { count: number; why: string }> = {
  'dropdown-menu/DropdownMenu.tsx': {
    count: 4,
    why: 'Item, CheckboxItem, RadioItem, SubTrigger — keyboard position is the bg-secondary highlight',
  },
  'combobox/Combobox.tsx': {
    count: 2,
    why: 'the option (highlight) and the search input inside the popup (caret)',
  },
  'command-palette/CommandPalette.tsx': {
    count: 2,
    why: 'the item (highlight) and the input (caret)',
  },
  'popover/Popover.tsx': {
    count: 1,
    why: 'the content container takes focus on open and draws no frame',
  },
}

/** Inner inputs whose indicator is drawn by the wrapper around them (appendix C). */
const OUTLINE_ON_WRAPPER: Record<string, { count: number; why: string }> = {
  'tag-input/TagInput.tsx': { count: 1, why: 'the text input inside the tag box' },
  'color-picker/ColorPicker.tsx': { count: 1, why: 'the hex field inside its bordered row' },
}

/** Files not yet moved to the outline recipe, by the Plan slice that owns them. */
const PENDING: Record<string, string[]> = {
  S1: [
    'button/Button.tsx',
    'card/Card.tsx',
    'checkbox/Checkbox.tsx',
    'checkbox/CheckboxCard.tsx',
    'color-picker/ColorPicker.tsx',
    'combobox/Combobox.tsx',
    'copy-button/CopyButton.tsx',
    'filter-bar/FilterBar.tsx',
    'input/Input.tsx',
    'number-input/NumberInput.tsx',
    'pin-input/PinInput.tsx',
    'radio/Radio.tsx',
    'search-input/SearchInput.tsx',
    'select/Select.tsx',
    'sheet-select/SheetSelect.tsx',
    'tag-input/TagInput.tsx',
    'textarea/Textarea.tsx',
    'toggle/Toggle.tsx',
  ],
  S2: [
    'alert/Alert.tsx',
    'calendar/Calendar.tsx',
    'data-table/DataTable.tsx',
    'date-picker/DatePicker.tsx',
    'date-picker/DateRangePicker.tsx',
    'drawer/Drawer.tsx',
    'file-upload/FileUpload.tsx',
    'modal/Modal.tsx',
    'motion/AnimatedDrawer.tsx',
    'motion/AnimatedModal.tsx',
    'page-header/PageHeader.tsx',
    'pagination/Pagination.tsx',
    'segmented-control/SegmentedControl.tsx',
    'tabs/Tabs.tsx',
    'tenant-switcher/TenantSwitcher.tsx',
    'tree/Tree.tsx',
  ],
  S4: ['admin-layout/AdminLayout.tsx', 'sidebar/Sidebar.tsx'],
}

const pendingFiles = new Set(Object.values(PENDING).flat())

const allowedOutlineRemovals = (file: string) =>
  (NO_OUTLINE_BY_DESIGN[file]?.count ?? 0) + (OUTLINE_ON_WRAPPER[file]?.count ?? 0)

const describeFinding = ({ file, line, rule, token }: FocusFinding) =>
  `${file}:${line} ${rule} ${token}`

/** What a file still has to answer for once its allowed outline removals are set aside. */
function violations(file: string, findings: FocusFinding[]): string[] {
  const removed = findings.filter((finding) => finding.rule === 'outline-removed')
  const rest = findings.filter((finding) => finding.rule !== 'outline-removed')
  const allowed = allowedOutlineRemovals(file)
  return [
    ...rest.map(describeFinding),
    ...(removed.length === allowed
      ? []
      : [
          `${file}: ${removed.length} outline removal(s), ${allowed} allowed — ` +
            removed.map(({ line, token }) => `${line} ${token}`).join(', '),
        ]),
  ]
}

describe('focus source scanner', () => {
  it('splits variants from the utility, brackets included', () => {
    expect(splitClass('ring-1')).toEqual({ variants: [], utility: 'ring-1' })
    expect(splitClass('hover:focus-visible:ring-ring/40')).toEqual({
      variants: ['hover', 'focus-visible'],
      utility: 'ring-ring/40',
    })
    expect(splitClass('has-[:focus-visible]:outline-2')).toEqual({
      variants: ['has-[:focus-visible]'],
      utility: 'outline-2',
    })
  })

  it('flags a ring color with opacity, under any variant', () => {
    const rules = (source: string) => scanFocusSource(source).map((finding) => finding.rule)
    expect(rules(`'ring-ring/40'`)).toEqual(['translucent-ring'])
    expect(rules(`'outline-ring/30'`)).toEqual(['translucent-ring'])
    expect(rules(`'focus-visible:outline-ring/50'`)).toEqual(['translucent-ring'])
    expect(rules(`'outline-ring ring-offset-background'`)).toEqual([])
  })

  it('flags a ring utility under each focus variant', () => {
    for (const variant of [
      'focus',
      'focus-visible',
      'focus-within',
      'peer-focus-visible',
      'has-[:focus-visible]',
    ]) {
      const source = `cn('border', '${variant}:ring-1 ${variant}:ring-destructive ${variant}:ring-offset-0')`
      expect(
        scanFocusSource(source).map((finding) => finding.rule),
        variant
      ).toEqual(['focus-shadow', 'focus-shadow', 'focus-shadow'])
    }
    // Not focus: a ring used as a selection or error mark is a different question.
    expect(scanFocusSource(`'ring-2 hover:ring-primary'`)).toEqual([])
  })

  it('flags a removed outline unless the same string draws a focus outline', () => {
    const rules = (source: string) => scanFocusSource(source).map((finding) => finding.rule)
    expect(rules(`'outline-none'`)).toEqual(['outline-removed'])
    expect(rules(`'focus:outline-none'`)).toEqual(['outline-removed'])
    expect(rules(`'focus-visible:outline-hidden'`)).toEqual(['outline-removed'])
    expect(rules(`'outline-none focus-visible:outline-2 focus-visible:outline-ring'`)).toEqual([])
    // A separate string is a separate element as far as this scan can tell.
    expect(rules(`cn('outline-none', 'focus-visible:outline-2')`)).toEqual(['outline-removed'])
  })

  it('reports the line a class is written on', () => {
    const [finding] = scanFocusSource(
      `const a = 1\nconst b = cn(\n  'px-2 ring-ring/40'\n)`,
      'x.tsx'
    )
    expect(finding).toEqual({
      rule: 'translucent-ring',
      file: 'x.tsx',
      line: 3,
      token: 'ring-ring/40',
    })
  })
})

describe('focus indicators in component source', () => {
  const sources = componentSources()
  const findings = scanComponents(sources)

  it('reads the component files, not stories or tests', () => {
    const files = sources.map((source) => source.file)
    expect(files).toContain('button/Button.tsx')
    expect(files.filter((file) => /\.(stories|test)\.tsx$/.test(file))).toEqual([])
    expect(files.length).toBeGreaterThanOrEqual(80)
  })

  it('files that are not pending have no faint, shadow-drawn or missing indicator', () => {
    const problems = sources
      .filter(({ file }) => !pendingFiles.has(file))
      .flatMap(({ file }) => violations(file, findings.get(file) ?? []))
    expect(problems).toEqual([])
  })

  it('every pending file still needs the work — remove it from PENDING once fixed', () => {
    const files = new Set(sources.map((source) => source.file))
    const stale = [...pendingFiles].filter(
      (file) => !files.has(file) || violations(file, findings.get(file) ?? []).length === 0
    )
    expect(stale).toEqual([])
  })

  it('the exception tables are exactly appendix C: 9 without an outline, 2 drawn by a wrapper', () => {
    const total = (table: Record<string, { count: number }>) =>
      Object.values(table).reduce((sum, { count }) => sum + count, 0)
    expect(total(NO_OUTLINE_BY_DESIGN)).toBe(9)
    expect(total(OUTLINE_ON_WRAPPER)).toBe(2)
    const files = new Set(sources.map((source) => source.file))
    expect(
      [...Object.keys(NO_OUTLINE_BY_DESIGN), ...Object.keys(OUTLINE_ON_WRAPPER)].filter(
        (file) => !files.has(file)
      )
    ).toEqual([])
  })
})
