import {
  forwardRef,
  useCallback,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { Check, ChevronRight, Minus } from 'lucide-react'
import { cn } from '../../utils/cn'
import { selectedMarkerStart } from '../../utils/current-marker'
import { focusRingTight } from '../../utils/focus'
import { warnDeprecated } from '../../utils/deprecate'
import { isInteractiveTarget } from '../../utils/interactive-target'

/* ─── Types ─── */

export interface TreeNode {
  /** Unique key */
  key: string
  /** Display label */
  label: ReactNode
  /** Child nodes */
  children?: TreeNode[]
  /** Disable this node */
  disabled?: boolean
  /** Custom icon */
  icon?: ReactNode
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Tree data */
  data: TreeNode[]
  /** Default expanded keys (uncontrolled) */
  defaultExpandedKeys?: string[]
  /** Expanded keys (controlled) */
  expandedKeys?: string[]
  /** On expand change */
  onExpandChange?: (keys: string[]) => void
  /** Enable checkboxes */
  checkable?: boolean
  /** Default checked keys (uncontrolled) */
  defaultCheckedKeys?: string[]
  /** Checked keys (controlled) */
  checkedKeys?: string[]
  /** On checked keys change */
  onSelectionChange?: (keys: string[]) => void
  /** @deprecated use `onSelectionChange` instead — removed in v1.0 */
  onCheckChange?: (keys: string[]) => void
  /** On node click */
  onSelect?: (key: string, node: TreeNode) => void
  /** Selected key (controlled) */
  selectedKey?: string
  /** Default selected key (uncontrolled) */
  defaultSelectedKey?: string
  /** Show connecting lines */
  showLines?: boolean
  /** Additional class name */
  className?: string
}

/* ─── Helpers ─── */

/** Collect all descendant keys of a node */
function getDescendantKeys(node: TreeNode): string[] {
  const keys: string[] = []
  const stack = [...(node.children ?? [])]
  while (stack.length) {
    const n = stack.pop()!
    keys.push(n.key)
    if (n.children) stack.push(...n.children)
  }
  return keys
}

/** Build a map from child key → parent key */
function buildParentMap(nodes: TreeNode[]): Map<string, string> {
  const map = new Map<string, string>()
  const stack: Array<{ node: TreeNode; parentKey: string | null }> = nodes.map((n) => ({
    node: n,
    parentKey: null,
  }))
  while (stack.length) {
    const { node, parentKey } = stack.pop()!
    if (parentKey !== null) map.set(node.key, parentKey)
    if (node.children) {
      for (const child of node.children) {
        stack.push({ node: child, parentKey: node.key })
      }
    }
  }
  return map
}

/** Build a lookup map for key → TreeNode */
function buildNodeMap(nodes: TreeNode[]): Map<string, TreeNode> {
  const map = new Map<string, TreeNode>()
  const stack = [...nodes]
  while (stack.length) {
    const n = stack.pop()!
    map.set(n.key, n)
    if (n.children) stack.push(...n.children)
  }
  return map
}

/* ─── Checkbox ─── */

type CheckState = 'checked' | 'indeterminate' | 'unchecked'

/**
 * The check box drawn in a row. Visual only: the state is the tree item's
 * `aria-checked`, and the keyboard toggles it with Space on the item
 * (0.27-structure D9, D10). A pointer click on it still toggles the check.
 */
function TreeCheckbox({ state, onChange }: { state: CheckState; onChange: () => void }) {
  return (
    // Pointer only (aria-hidden): the keyboard path is Space on the tree item.
    <span
      aria-hidden="true"
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
      className={cn(
        'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors',
        state !== 'unchecked'
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-input bg-background'
      )}
    >
      {state === 'checked' && <Check className="h-3 w-3" />}
      {state === 'indeterminate' && <Minus className="h-3 w-3" />}
    </span>
  )
}

/* ─── Tree Node Renderer ─── */

/** A visible node, in display order (0.27-structure Design 3.2). */
interface TreeRow {
  node: TreeNode
  /** 0 for a root node. */
  level: number
  setsize: number
  posinset: number
}

interface TreeNodeRowProps {
  row: TreeRow
  expanded: boolean
  onToggleExpand: (key: string) => void
  checkable: boolean
  checkState: CheckState
  onCheck: (key: string) => void
  selectedKey?: string
  onSelect?: (key: string, node: TreeNode) => void
  showLines: boolean
  /** This item is the tree's one Tab stop. */
  tabStop: boolean
  onFocusItem: (key: string) => void
}

function TreeNodeRow({
  row: { node, level, setsize, posinset },
  expanded,
  onToggleExpand,
  checkable,
  checkState,
  onCheck,
  selectedKey,
  onSelect,
  showLines,
  tabStop,
  onFocusItem,
}: TreeNodeRowProps) {
  const hasChildren = (node.children?.length ?? 0) > 0
  const isSelected = selectedKey === node.key

  return (
    <div
      role="treeitem"
      aria-level={level + 1}
      aria-setsize={setsize}
      aria-posinset={posinset}
      aria-expanded={hasChildren ? expanded : undefined}
      // Single-select tree (APG): only the selected item says so.
      aria-selected={isSelected || undefined}
      aria-checked={
        checkable
          ? checkState === 'indeterminate'
            ? 'mixed'
            : checkState === 'checked'
          : undefined
      }
      aria-disabled={node.disabled}
      tabIndex={tabStop ? 0 : -1}
      className={cn(
        'flex h-8 items-center gap-1 px-2 text-sm select-none',
        focusRingTight,
        !node.disabled && 'hover:bg-accent/50 cursor-pointer',
        isSelected && 'bg-accent text-accent-foreground',
        isSelected && selectedMarkerStart,
        node.disabled && 'cursor-not-allowed opacity-50',
        showLines && 'border-border border-l'
      )}
      style={{ paddingLeft: level * 24 + 8 }}
      onFocus={(e) => {
        if (e.target === e.currentTarget) onFocusItem(node.key)
      }}
      onClick={(e) => {
        // A link or button inside `label` (or a portal opened from one) takes
        // its own click; it does not select the node.
        if (isInteractiveTarget(e.target, e.currentTarget)) return
        if (node.disabled) return
        onSelect?.(node.key, node)
      }}
      onKeyDown={(e) => {
        // Only when the tree item itself is focused: a link or button in
        // `label` handles its own keys, and preventDefault here would cancel
        // its native click.
        if (e.target !== e.currentTarget) return
        // Display order is DOM order: the rows are flat (Design 3.2).
        const items = Array.from(
          e.currentTarget
            .closest('[role="tree"]')!
            .querySelectorAll<HTMLElement>('[role="treeitem"]')
        )
        const index = items.indexOf(e.currentTarget)
        let next: HTMLElement | undefined
        switch (e.key) {
          case 'ArrowDown':
            next = items[index + 1]
            break
          case 'ArrowUp':
            next = items[index - 1]
            break
          case 'Home':
            next = items[0]
            break
          case 'End':
            next = items[items.length - 1]
            break
          case 'ArrowRight':
            // Expanded: the next item is its first child.
            if (hasChildren) {
              if (expanded) next = items[index + 1]
              else onToggleExpand(node.key)
            }
            break
          case 'ArrowLeft':
            if (hasChildren && expanded) onToggleExpand(node.key)
            else {
              // The parent is the nearest item above, one level up.
              for (let i = index; i-- > 0 && !next; ) {
                if (items[i].getAttribute('aria-level') === String(level)) next = items[i]
              }
            }
            break
          case 'Enter':
          case ' ':
            // Disabled items stay focusable but neither select nor check.
            if (node.disabled) break
            if (checkable && e.key === ' ') onCheck(node.key)
            else onSelect?.(node.key, node)
            break
          default:
            return
        }
        e.preventDefault()
        next?.focus()
      }}
    >
      {/* Expand toggle: pointer only; the keyboard uses ArrowRight/ArrowLeft. */}
      {hasChildren ? (
        <span
          aria-hidden="true"
          className="hover:bg-accent inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm"
          onClick={(e) => {
            e.stopPropagation()
            onToggleExpand(node.key)
          }}
        >
          <ChevronRight
            className={cn(
              'text-muted-foreground h-4 w-4 transition-transform duration-150',
              expanded && 'rotate-90'
            )}
          />
        </span>
      ) : (
        <span className="inline-flex h-5 w-5 shrink-0" />
      )}

      {/* Checkbox */}
      {checkable && <TreeCheckbox state={checkState} onChange={() => onCheck(node.key)} />}

      {/* Icon */}
      {node.icon && (
        <span className="text-muted-foreground inline-flex h-4 w-4 shrink-0 items-center justify-center">
          {node.icon}
        </span>
      )}

      {/* Label */}
      <span className="truncate">{node.label}</span>
    </div>
  )
}

/* ─── Tree Component ─── */

/**
 * Hierarchical tree view with expand/collapse, selection, and optional checkboxes.
 *
 * Supports both controlled and uncontrolled expand state, and parent-child
 * cascading check behavior when `checkable` is enabled.
 */
export const Tree = forwardRef<HTMLDivElement, TreeProps>(function Tree(
  {
    data,
    defaultExpandedKeys = [],
    expandedKeys: controlledExpandedKeys,
    onExpandChange,
    checkable = false,
    defaultCheckedKeys = [],
    checkedKeys: controlledCheckedKeys,
    onSelectionChange,
    onCheckChange,
    onSelect,
    selectedKey: controlledSelectedKey,
    defaultSelectedKey,
    showLines = false,
    className,
    ...rest
  },
  ref
) {
  /* ── Expand state ── */
  const isExpandControlled = controlledExpandedKeys !== undefined
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState<Set<string>>(
    () => new Set(defaultExpandedKeys)
  )
  const expandedSet = useMemo(
    () => (isExpandControlled ? new Set(controlledExpandedKeys) : uncontrolledExpanded),
    [isExpandControlled, controlledExpandedKeys, uncontrolledExpanded]
  )

  const toggleExpand = useCallback(
    (key: string) => {
      const next = new Set(expandedSet)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      const arr = Array.from(next)
      if (!isExpandControlled) setUncontrolledExpanded(next)
      onExpandChange?.(arr)
    },
    [expandedSet, isExpandControlled, onExpandChange]
  )

  /* ── Check state ── */
  const isCheckControlled = controlledCheckedKeys !== undefined
  const [uncontrolledChecked, setUncontrolledChecked] = useState<Set<string>>(
    () => new Set(defaultCheckedKeys)
  )
  const checkedSet = useMemo(
    () => (isCheckControlled ? new Set(controlledCheckedKeys) : uncontrolledChecked),
    [isCheckControlled, controlledCheckedKeys, uncontrolledChecked]
  )

  const parentMap = useMemo(() => buildParentMap(data), [data])
  const nodeMap = useMemo(() => buildNodeMap(data), [data])

  const getCheckState = useCallback(
    (node: TreeNode): CheckState => {
      if (!node.children?.length) {
        return checkedSet.has(node.key) ? 'checked' : 'unchecked'
      }
      const descendantKeys = getDescendantKeys(node)
      const checkedCount = descendantKeys.filter((k) => checkedSet.has(k)).length
      if (checkedCount === 0)
        return checkedSet.has(node.key) && descendantKeys.length === 0 ? 'checked' : 'unchecked'
      if (checkedCount === descendantKeys.length) return 'checked'
      return 'indeterminate'
    },
    [checkedSet]
  )

  const handleCheck = useCallback(
    (key: string) => {
      const node = nodeMap.get(key)
      if (!node || node.disabled) return

      const next = new Set(checkedSet)
      const currentState = getCheckState(node)
      const shouldCheck = currentState !== 'checked'

      // Toggle self
      if (shouldCheck) next.add(key)
      else next.delete(key)

      // Cascade to descendants
      const descendantKeys = getDescendantKeys(node)
      for (const dk of descendantKeys) {
        if (shouldCheck) next.add(dk)
        else next.delete(dk)
      }

      // Cascade to ancestors
      let parentKey = parentMap.get(key)
      while (parentKey) {
        const parentNode = nodeMap.get(parentKey)
        if (parentNode) {
          const allDescendants = getDescendantKeys(parentNode)
          const allChecked = allDescendants.every((k) => next.has(k))
          if (allChecked) next.add(parentKey)
          else next.delete(parentKey)
        }
        parentKey = parentMap.get(parentKey)
      }

      if (!isCheckControlled) setUncontrolledChecked(next)
      const nextKeys = Array.from(next)
      if (onSelectionChange) {
        onSelectionChange(nextKeys)
      } else if (onCheckChange) {
        warnDeprecated('Tree', 'onCheckChange', 'onSelectionChange')
        onCheckChange(nextKeys)
      }
    },
    [
      checkedSet,
      getCheckState,
      isCheckControlled,
      nodeMap,
      parentMap,
      onSelectionChange,
      onCheckChange,
    ]
  )

  /* ── Selected state ── */
  const isSelectControlled = controlledSelectedKey !== undefined
  const [uncontrolledSelectedKey, setUncontrolledSelectedKey] = useState<string | undefined>(
    defaultSelectedKey
  )
  const selectedKey = isSelectControlled ? controlledSelectedKey : uncontrolledSelectedKey

  const handleSelect = useCallback(
    (key: string, node: TreeNode) => {
      if (!isSelectControlled) setUncontrolledSelectedKey(key)
      onSelect?.(key, node)
    },
    [isSelectControlled, onSelect]
  )

  /* ── Tab stop (roving tabindex, 0.27-structure D13) ── */
  // Written only when a tree item itself receives focus; may point at a key
  // that is now hidden or gone, which the fallback below absorbs.
  const [activeKey, setActiveKey] = useState<string>()

  /* ── Render ── */
  const rows: TreeRow[] = []
  const collectRows = (nodes: TreeNode[], level: number) =>
    nodes.forEach((node, index) => {
      rows.push({ node, level, setsize: nodes.length, posinset: index + 1 })
      if (expandedSet.has(node.key) && node.children?.length) collectRows(node.children, level + 1)
    })
  collectRows(data, 0)

  // The last focused item if visible, else its nearest visible ancestor, else
  // the selected item if visible, else the first root.
  const visible = new Set(rows.map((r) => r.node.key))
  let tabStopKey = activeKey
  while (tabStopKey !== undefined && !visible.has(tabStopKey)) {
    tabStopKey = parentMap.get(tabStopKey)
  }
  tabStopKey ??=
    selectedKey !== undefined && visible.has(selectedKey) ? selectedKey : rows[0]?.node.key

  return (
    <div ref={ref} role="tree" className={cn('text-foreground', className)} {...rest}>
      {rows.map((row) => (
        <TreeNodeRow
          key={row.node.key}
          row={row}
          expanded={expandedSet.has(row.node.key)}
          onToggleExpand={toggleExpand}
          checkable={checkable}
          checkState={checkable ? getCheckState(row.node) : 'unchecked'}
          onCheck={handleCheck}
          selectedKey={selectedKey}
          onSelect={handleSelect}
          showLines={showLines}
          tabStop={row.node.key === tabStopKey}
          onFocusItem={setActiveKey}
        />
      ))}
    </div>
  )
})

Tree.displayName = 'Tree'
