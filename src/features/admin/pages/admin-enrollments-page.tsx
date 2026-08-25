import type { ColumnDef } from '@tanstack/react-table'
import { ClipboardListIcon, EyeIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getAdminEnrollmentRoute } from '@/constants/routes'
import { enrollmentStatusLabels } from '@/constants/status'
import { AdminOperationsStatusBadge } from '@/features/admin/components/admin-operations-status-badge'
import { AdminOperationsTable } from '@/features/admin/components/admin-operations-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminStudents } from '@/features/admin/hooks/use-admin'
import { useAdminEnrollments } from '@/features/admin/hooks/use-admin-operations'
import type { StudentEnrollment } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate } from '@/lib/format'

export function AdminEnrollmentsPage() {
  const enrollmentsQuery = useAdminEnrollments()
  const studentsQuery = useAdminStudents()
  const studentNames = useMemo(
    () => new Map((studentsQuery.data ?? []).map((item) => [item.user.id, item.user.name])),
    [studentsQuery.data],
  )
  const columns = useMemo<ColumnDef<StudentEnrollment>[]>(
    () => [
      { accessorKey: 'id', header: 'ID', cell: ({ row }) => `#${row.original.id}` },
      {
        id: 'student',
        accessorFn: (item) =>
          studentNames.get(item.student_id) ?? `Siswa #${item.student_id}`,
        header: 'Siswa',
      },
      { accessorKey: 'package_name', header: 'Paket kursus' },
      {
        accessorKey: 'total_hours',
        header: 'Sesi',
        cell: ({ row }) => `${row.original.total_hours / 2} sesi`,
      },
      {
        accessorKey: 'package_price',
        header: 'Harga',
        cell: ({ row }) => formatCurrency(row.original.package_price),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <AdminOperationsStatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => (
          <Button size="sm" variant="outline" asChild>
            <Link to={getAdminEnrollmentRoute(row.original.id)}>
              <EyeIcon aria-hidden="true" /> Detail
            </Link>
          </Button>
        ),
      },
    ],
    [studentNames],
  )

  if (enrollmentsQuery.isPending || studentsQuery.isPending) return <AdminPageSkeleton />
  const failure = enrollmentsQuery.isError ? enrollmentsQuery : studentsQuery
  if (failure.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Daftar enrollment belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Monitoring pendaftaran"
        title="Enrollment siswa"
        description="Pantau pendaftaran siswa, paket kursus, jumlah sesi, dan status pembelajaran."
      />
      <AdminOperationsTable
        data={enrollmentsQuery.data!}
        columns={columns}
        renderCard={(item) => (
          <Card className="gap-0">
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">
                    {studentNames.get(item.student_id) ?? `Siswa #${item.student_id}`}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{item.package_name}</p>
                </div>
                <AdminOperationsStatusBadge status={item.status} />
              </div>
              <p className="mt-4 flex items-center gap-2 text-sm">
                <ClipboardListIcon className="size-4 text-primary" aria-hidden="true" />
                {item.total_hours / 2} sesi · {formatCurrency(item.package_price)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Terdaftar {formatDate(item.created_at)}
              </p>
              <div className="mt-5 border-t pt-4">
                <Button size="sm" variant="outline" asChild>
                  <Link to={getAdminEnrollmentRoute(item.id)}>
                    <EyeIcon aria-hidden="true" /> Detail
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        getStatus={(item) => item.status}
        statusOptions={Object.entries(enrollmentStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        searchPlaceholder="Cari siswa atau nama paket enrollment"
        emptyTitle="Belum ada enrollment siswa"
        emptyDescription="Pendaftaran siswa pada paket kursus akan muncul di halaman ini."
      />
    </PageTransition>
  )
}
