import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type ColumnDef,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table'
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
} from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AdminEmptyState } from '@/features/admin/components/admin-resource-state'
import type { RecordStatus } from '@/types/common'

interface AdminDataTableProps<T> {
  data: T[]
  columns: ColumnDef<T>[]
  renderCard: (item: T) => ReactNode
  getStatus: (item: T) => RecordStatus
  searchPlaceholder: string
  emptyTitle: string
  emptyDescription: string
}

export function AdminDataTable<T>({
  data,
  columns,
  renderCard,
  getStatus,
  searchPlaceholder,
  emptyTitle,
  emptyDescription,
}: AdminDataTableProps<T>) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'ALL' | RecordStatus>('ALL')
  const [sorting, setSorting] = useState<SortingState>([])
  const filteredData =
    status === 'ALL' ? data : data.filter((item) => getStatus(item) === status)
  const table = useReactTable({
    data: filteredData,
    columns,
    state: { globalFilter: search, sorting },
    onGlobalFilterChange: setSearch,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 6 } },
  })
  const rows = table.getRowModel().rows

  return (
    <div className="mt-7 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <SearchIcon
            className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="pl-11"
            value={search}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <select
          value={status}
          aria-label="Filter status data"
          className="min-h-12 rounded-xl border border-border bg-surface px-4 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/25 sm:w-48"
          onChange={(event) => {
            setStatus(event.target.value as 'ALL' | RecordStatus)
            table.setPageIndex(0)
          }}
        >
          <option value="ALL">Semua status</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Tidak aktif</option>
        </select>
      </div>

      {rows.length ? (
        <>
          <div className="hidden overflow-hidden rounded-2xl border bg-surface lg:block">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-muted/55">
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id}>
                    {group.headers.map((header) => {
                      const sorted = header.column.getIsSorted()
                      const Icon =
                        sorted === 'asc'
                          ? ArrowUpIcon
                          : sorted === 'desc'
                            ? ArrowDownIcon
                            : ArrowUpDownIcon

                      return (
                        <th
                          key={header.id}
                          scope="col"
                          aria-sort={
                            header.column.getCanSort()
                              ? sorted === 'asc'
                                ? 'ascending'
                                : sorted === 'desc'
                                  ? 'descending'
                                  : 'none'
                              : undefined
                          }
                          className="px-4 py-4 text-left text-xs font-bold tracking-wide text-muted-foreground uppercase"
                        >
                          {header.isPlaceholder ? null : header.column.getCanSort() ? (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1.5"
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                              <Icon className="size-3.5" aria-hidden="true" />
                            </button>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-4 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 lg:hidden">
            {rows.map((row) => (
              <div key={row.id}>{renderCard(row.original)}</div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {table.getFilteredRowModel().rows.length} data · Halaman{' '}
              {table.getState().pagination.pageIndex + 1} dari{' '}
              {Math.max(1, table.getPageCount())}
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <ChevronLeftIcon aria-hidden="true" /> Sebelumnya
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                Berikutnya <ChevronRightIcon aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      ) : (
        <AdminEmptyState
          title={search || status !== 'ALL' ? 'Data tidak ditemukan' : emptyTitle}
          description={
            search || status !== 'ALL'
              ? 'Coba ubah kata pencarian atau filter status yang digunakan.'
              : emptyDescription
          }
        />
      )}
    </div>
  )
}
