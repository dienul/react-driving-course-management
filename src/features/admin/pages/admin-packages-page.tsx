import type { ColumnDef } from '@tanstack/react-table'
import { Clock3Icon, PackagePlusIcon, PencilIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AdminDataTable } from '@/features/admin/components/admin-data-table'
import { AdminPackageDialog } from '@/features/admin/components/admin-package-dialog'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminStatusAction } from '@/features/admin/components/admin-status-action'
import { AdminStatusBadge } from '@/features/admin/components/admin-status-badge'
import {
  useAdminPackages,
  useAdminPackageStatus,
} from '@/features/admin/hooks/use-admin'
import type { AdminCoursePackage } from '@/features/admin/types/admin'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/format'

function PackageActions({
  coursePackage,
  onEdit,
}: {
  coursePackage: AdminCoursePackage
  onEdit: (value: AdminCoursePackage) => void
}) {
  const mutation = useAdminPackageStatus(coursePackage.id)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={() => onEdit(coursePackage)}>
        <PencilIcon aria-hidden="true" /> Ubah
      </Button>
      <AdminStatusAction
        status={coursePackage.status}
        label={`paket ${coursePackage.name}`}
        mutation={mutation}
      />
    </div>
  )
}

function PackageCard({
  coursePackage,
  onEdit,
}: {
  coursePackage: AdminCoursePackage
  onEdit: (value: AdminCoursePackage) => void
}) {
  return (
    <Card className="gap-0">
      <CardContent>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-bold">{coursePackage.name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {coursePackage.level === 'PEMULA' ? 'Pemula' : 'Dasar'}
              </Badge>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock3Icon className="size-3.5" aria-hidden="true" />
                {coursePackage.total_hours} jam · {coursePackage.total_hours / 2} sesi
              </p>
            </div>
          </div>
          <AdminStatusBadge status={coursePackage.status} />
        </div>
        <p className="mt-4 text-lg font-extrabold text-primary">
          {formatCurrency(coursePackage.price)}
        </p>
        <div className="mt-5 border-t pt-4">
          <PackageActions coursePackage={coursePackage} onEdit={onEdit} />
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminPackagesPage() {
  const packagesQuery = useAdminPackages()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selected, setSelected] = useState<AdminCoursePackage>()
  const columns = useMemo<ColumnDef<AdminCoursePackage>[]>(
    () => [
      { accessorKey: 'name', header: 'Nama paket' },
      {
        accessorKey: 'level',
        header: 'Level',
        cell: ({ row }) => (row.original.level === 'PEMULA' ? 'Pemula' : 'Dasar'),
      },
      {
        accessorKey: 'total_hours',
        header: 'Durasi',
        cell: ({ row }) => `${row.original.total_hours} jam`,
      },
      {
        id: 'sessions',
        accessorFn: (item) => item.total_hours / 2,
        header: 'Sesi',
      },
      {
        accessorKey: 'price',
        header: 'Harga',
        cell: ({ row }) => formatCurrency(row.original.price),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <AdminStatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => (
          <PackageActions
            coursePackage={row.original}
            onEdit={(value) => {
              setSelected(value)
              setIsDialogOpen(true)
            }}
          />
        ),
      },
    ],
    [],
  )

  if (packagesQuery.isPending) return <AdminPageSkeleton />
  if (packagesQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(packagesQuery.error, 'Daftar paket belum dapat dimuat.')}
        retry={() => void packagesQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Master data kursus"
        title="Paket kursus"
        description="Kelola level, durasi, jumlah sesi, harga, dan status paket mengemudi."
        action={
          <Button
            onClick={() => {
              setSelected(undefined)
              setIsDialogOpen(true)
            }}
          >
            <PackagePlusIcon aria-hidden="true" /> Tambah paket
          </Button>
        }
      />
      <AdminDataTable
        data={packagesQuery.data}
        columns={columns}
        renderCard={(coursePackage) => (
          <PackageCard
            coursePackage={coursePackage}
            onEdit={(value) => {
              setSelected(value)
              setIsDialogOpen(true)
            }}
          />
        )}
        getStatus={(coursePackage) => coursePackage.status}
        searchPlaceholder="Cari nama atau level paket"
        emptyTitle="Belum ada paket kursus"
        emptyDescription="Tambahkan paket kursus agar siswa dapat melakukan pendaftaran."
      />
      <AdminPackageDialog
        key={selected?.id ?? 'create-package'}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        coursePackage={selected}
      />
    </PageTransition>
  )
}
