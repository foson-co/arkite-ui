import { describe, expectTypeOf, it } from 'vitest'
import type {
  AdminLayoutContext,
  AdminLayoutProps,
  AdminLayoutState,
  AdminNavGroup,
  AdminNavVisibilityContext,
} from '../../index'
import type { useAdminLayout } from '../../index'

// layout-sticky-sidebar S1: type-level checks for the rename (D13) and the
// new public types. Implementer's basic coverage.
describe('AdminLayout types', () => {
  it('AdminLayoutContext is an alias of AdminNavVisibilityContext', () => {
    expectTypeOf<AdminLayoutContext>().toEqualTypeOf<AdminNavVisibilityContext>()
    expectTypeOf<AdminNavVisibilityContext>().toEqualTypeOf<{
      currentPath: string
      hasPermission?: (permissions: string[]) => boolean
    }>()
  })

  it('visibleWhen takes an AdminNavVisibilityContext; old annotations still fit', () => {
    expectTypeOf<
      Parameters<NonNullable<AdminNavGroup['visibleWhen']>>[0]
    >().toEqualTypeOf<AdminNavVisibilityContext>()
    const legacy = (context: AdminLayoutContext) => context.currentPath !== '/'
    const group: AdminNavGroup = { label: 'Main', items: [], visibleWhen: legacy }
    expectTypeOf(group).toMatchTypeOf<AdminNavGroup>()
  })

  it('collapse props and the hook', () => {
    expectTypeOf<AdminLayoutProps['sidebarCollapsed']>().toEqualTypeOf<boolean | undefined>()
    expectTypeOf<AdminLayoutProps['defaultSidebarCollapsed']>().toEqualTypeOf<boolean | undefined>()
    expectTypeOf<AdminLayoutProps['onSidebarCollapsedChange']>().toEqualTypeOf<
      ((collapsed: boolean) => void) | undefined
    >()
    expectTypeOf<ReturnType<typeof useAdminLayout>>().toEqualTypeOf<AdminLayoutState | null>()
    expectTypeOf<keyof AdminLayoutState>().toEqualTypeOf<
      'mainRef' | 'sidebarCollapsed' | 'setSidebarCollapsed'
    >()
  })
})
