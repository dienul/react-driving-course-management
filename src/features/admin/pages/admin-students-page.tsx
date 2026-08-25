import type { ColumnDef } from '@tanstack/react-table'
import { ArrowRightIcon, GraduationCapIcon, MailIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getAdminStudentRoute } from '@/constants/routes'
import { AdminDataTable } from '@/features/admin/components/admin-data-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminStatusAction } from '@/features/admin/components/admin-status-action'
import { AdminStatusBadge } from '@/features/admin/components/admin-status-badge'
import {
  useAdminStudents,
  useAdminStudentStatus,
} from '@/features/admin/hooks/use-admin'
import type { AdminStudent } from '@/features/admin/types/admin'
import { getApiErrorMessage } from '@/lib/api-error'

function StudentActions({ student }: { student: AdminStudent }) {
  const mutation = useAdminStudentStatus(student.user.id)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="outline">
        <Link to={getAdminStudentRoute(student.user.id)}>
          Detail <ArrowRightIcon aria-hidden="true" />
        </Link>
      </Button>
      <AdminStatusAction
        status={student.user.status}
        label={`siswa ${student.user.name}`}
        mutation={mutation}
      />
    </div>
  )
}

function StudentCard({ student }: { student: AdminStudent }) {
  return (
    <Card className="gap-0">
      <CardContent>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-bold">{student.user.name}</h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <MailIcon className="size-4" aria-hidden="true" />
              {student.user.email}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {student.profile.phone ?? 'Nomor telepon belum tersedia'}
            </p>
          </div>
          <AdminStatusBadge status={student.user.status} />
        </div>
        <div className="mt-5 border-t pt-4">
          <StudentActions student={student} />
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminStudentsPage() {
  const studentsQuery = useAdminStudents()
  const columns = useMemo<ColumnDef<AdminStudent>[]>(
    () => [
      { id: 'name', accessorFn: (item) => item.user.name, header: 'Nama siswa' },
      { id: 'email', accessorFn: (item) => item.user.email, header: 'Email' },
      {
        id: 'phone',
        accessorFn: (item) => item.profile.phone ?? '—',
        header: 'Telepon',
      },
      {
        id: 'status',
        accessorFn: (item) => item.user.status,
        header: 'Status',
        cell: ({ row }) => <AdminStatusBadge status={row.original.user.status} />,
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => <StudentActions student={row.original} />,
      },
    ],
    [],
  )

  if (studentsQuery.isPending) return <AdminPageSkeleton />
  if (studentsQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(studentsQuery.error, 'Daftar siswa belum dapat dimuat.')}
        retry={() => void studentsQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Manajemen pengguna"
        title="Data siswa"
        description="Cari siswa, periksa informasi akun, dan kelola status keaktifan."
        action={
          <span className="flex items-center gap-2 rounded-xl bg-secondary px-4 py-3 text-sm font-semibold text-primary">
            <GraduationCapIcon className="size-4" aria-hidden="true" />
            {studentsQuery.data.length} siswa
          </span>
        }
      />
      <AdminDataTable
        data={studentsQuery.data}
        columns={columns}
        renderCard={(student) => <StudentCard student={student} />}
        getStatus={(student) => student.user.status}
        searchPlaceholder="Cari nama atau email siswa"
        emptyTitle="Belum ada data siswa"
        emptyDescription="Data siswa akan tampil setelah pengguna mendaftarkan akun."
      />
    </PageTransition>
  )
}
