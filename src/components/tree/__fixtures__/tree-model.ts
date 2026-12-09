import fc from 'fast-check'
import type { TreeNode } from '../Tree'

// Reference model of the 0.27 Tree's APG behavior (0.27-structure Design 3.2,
// 3.3), computed from the data alone — never from the DOM — so the specs can
// compare the rendered tree against it: the visible rows and their
// `aria-level`/`aria-setsize`/`aria-posinset` (I-4), the Tab stop (D13, I-3),
// where each key moves focus and whether it expands or collapses (I-5), and
// the check state shown on each item (I-6).

interface Shape {
  disabled: boolean
  children: Shape[]
}

const forest = (depth: number): fc.Arbitrary<Shape[]> =>
  fc.array(
    fc.record({
      disabled: fc.oneof(
        { weight: 4, arbitrary: fc.constant(false) },
        { weight: 1, arbitrary: fc.constant(true) }
      ),
      children:
        depth > 1
          ? fc.oneof(
              { weight: 3, arbitrary: fc.constant<Shape[]>([]) },
              { weight: 2, arbitrary: forest(depth - 1) }
            )
          : fc.constant<Shape[]>([]),
    }),
    { minLength: 1, maxLength: 5 }
  )

function toNodes(shapes: Shape[], prefix: string): TreeNode[] {
  return shapes.map((shape, index) => {
    const key = `${prefix}${index}`
    return {
      key,
      // The label is the key: unique text, so a row can be found by it.
      label: key,
      disabled: shape.disabled || undefined,
      children: shape.children.length ? toNodes(shape.children, `${key}.`) : undefined,
    }
  })
}

/** A tree 1 to 4 levels deep, 1 to 5 nodes per level, some nodes disabled. */
export const treeArb: fc.Arbitrary<TreeNode[]> = forest(4).map((shapes) => toNodes(shapes, 'n'))

export interface ModelRow {
  node: TreeNode
  /** 1 for a root. */
  level: number
  setsize: number
  posinset: number
  parent?: string
}

/** Every node in display order, with its parent, as if all were expanded. */
export function allRows(data: TreeNode[]): ModelRow[] {
  const rows: ModelRow[] = []
  const walk = (nodes: TreeNode[], level: number, parent?: string) =>
    nodes.forEach((node, index) => {
      rows.push({ node, level, setsize: nodes.length, posinset: index + 1, parent })
      if (node.children) walk(node.children, level + 1, node.key)
    })
  walk(data, 1)
  return rows
}

/** The visible rows in display order: every ancestor expanded. */
export function visibleRows(data: TreeNode[], expanded: ReadonlySet<string>): ModelRow[] {
  const rows: ModelRow[] = []
  const walk = (nodes: TreeNode[], level: number, parent?: string) =>
    nodes.forEach((node, index) => {
      rows.push({ node, level, setsize: nodes.length, posinset: index + 1, parent })
      if (node.children?.length && expanded.has(node.key)) walk(node.children, level + 1, node.key)
    })
  walk(data, 1)
  return rows
}

/** Keys of every node that has children. */
export function parentKeys(data: TreeNode[]): string[] {
  return allRows(data)
    .filter((row) => row.node.children?.length)
    .map((row) => row.node.key)
}

/**
 * D13: the last focused item if visible, else its nearest visible ancestor,
 * else the selected item if visible, else the first root.
 */
export function expectedStop(
  data: TreeNode[],
  expanded: ReadonlySet<string>,
  lastFocused: string | undefined,
  selected: string | undefined
): string | undefined {
  const visible = visibleRows(data, expanded)
  const isVisible = (key: string | undefined) => visible.some((row) => row.node.key === key)
  const parentOf = new Map(allRows(data).map((row) => [row.node.key, row.parent]))
  let key = lastFocused
  while (key !== undefined && !isVisible(key)) key = parentOf.get(key)
  if (key !== undefined) return key
  return isVisible(selected) ? selected : visible[0]?.node.key
}

export interface KeyOutcome {
  /** Where focus is after the key. */
  focus: string
  /** The key whose expansion is toggled, if any. */
  toggle?: string
  select?: boolean
  check?: boolean
}

/** Design 3.2's table: what `key` does on the visible item `current`. */
export function keyOutcome(
  rows: ModelRow[],
  current: string,
  key: string,
  expanded: ReadonlySet<string>,
  checkable: boolean
): KeyOutcome {
  const index = rows.findIndex((row) => row.node.key === current)
  const row = rows[index]
  const hasChildren = (row.node.children?.length ?? 0) > 0
  const isExpanded = hasChildren && expanded.has(current)
  const at = (i: number) => rows[i]?.node.key ?? current
  switch (key) {
    case 'ArrowDown':
      return { focus: at(index + 1) }
    case 'ArrowUp':
      return { focus: at(index - 1) }
    case 'Home':
      return { focus: rows[0].node.key }
    case 'End':
      return { focus: rows[rows.length - 1].node.key }
    case 'ArrowRight':
      if (!hasChildren) return { focus: current }
      return isExpanded ? { focus: at(index + 1) } : { focus: current, toggle: current }
    case 'ArrowLeft':
      if (isExpanded) return { focus: current, toggle: current }
      return { focus: row.parent ?? current }
    case 'Enter':
      return { focus: current, select: !row.node.disabled }
    case ' ':
      return row.node.disabled
        ? { focus: current }
        : checkable
          ? { focus: current, check: true }
          : { focus: current, select: true }
    default:
      return { focus: current }
  }
}

/** The `aria-checked` value a node should carry for a set of checked keys. */
export function expectedChecked(node: TreeNode, checked: ReadonlySet<string>): string {
  const descendants = allRows(node.children ?? []).map((row) => row.node.key)
  if (!descendants.length) return checked.has(node.key) ? 'true' : 'false'
  const count = descendants.filter((key) => checked.has(key)).length
  if (count === 0) return 'false'
  return count === descendants.length ? 'true' : 'mixed'
}
