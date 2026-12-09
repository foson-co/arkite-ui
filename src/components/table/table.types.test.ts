import { describe, it, expectTypeOf } from 'vitest'
import type { TableProps } from './Table'
import type { DataTableProps } from '../data-table/DataTable'

describe('stickyHeader type', () => {
  it('accepts a boolean or "page" on Table and DataTable', () => {
    expectTypeOf<TableProps['stickyHeader']>().toEqualTypeOf<boolean | 'page' | undefined>()
    expectTypeOf<DataTableProps<{ id: string }>['stickyHeader']>().toEqualTypeOf<
      boolean | 'page' | undefined
    >()
  })
})
