import type { ColumnDef } from '@tanstack/react-table'
import { AwardIcon, EyeIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getAdminCertificateRoute } from '@/constants/routes'
import { skillLevelLabels } from '@/constants/status'
import { AdminOperationsTable } from '@/features/admin/components/admin-operations-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminCertificates } from '@/features/admin/hooks/use-admin-finance'
import type { StudentCertificate } from '@/features/student/types/progress'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/format'

export function AdminCertificatesPage() {
  const certificatesQuery = useAdminCertificates()
  const columns = useMemo<ColumnDef<StudentCertificate>[]>(
    () => [
      { accessorKey: 'certificate_number', header: 'Nomor sertifikat' },
      {
        id: 'student',
        accessorFn: (item) => item.student.name,
        header: 'Siswa',
      },
      {
        id: 'package',
        accessorFn: (item) => item.enrollment.package_name,
        header: 'Paket kursus',
      },
      {
        accessorKey: 'skill_score',
        header: 'Skor',
        cell: ({ row }) => `${row.original.skill_score}%`,
      },
      {
        accessorKey: 'skill_level',
        header: 'Level',
        cell: ({ row }) => skillLevelLabels[row.original.skill_level],
      },
      {
        accessorKey: 'issued_at',
        header: 'Tanggal terbit',
        cell: ({ row }) => formatDate(row.original.issued_at),
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => (
          <Button size="sm" variant="outline" asChild>
            <Link to={getAdminCertificateRoute(row.original.id)}>
              <EyeIcon aria-hidden="true" /> Detail
            </Link>
          </Button>
        ),
      },
    ],
    [],
  )

  if (certificatesQuery.isPending) return <AdminPageSkeleton />
  if (certificatesQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(
          certificatesQuery.error,
          'Daftar sertifikat belum dapat dimuat.',
        )}
        retry={() => void certificatesQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Dokumen kelulusan"
        title="Sertifikat siswa"
        description="Pantau sertifikat kelulusan dan snapshot kemampuan siswa saat menyelesaikan kursus."
      />
      <AdminOperationsTable
        data={certificatesQuery.data}
        columns={columns}
        renderCard={(item) => (
          <Card className="gap-0">
            <CardContent>
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <AwardIcon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-bold">{item.student.name}</h2>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {item.certificate_number}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm font-semibold">{item.enrollment.package_name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Skor {item.skill_score}% · {skillLevelLabels[item.skill_level]}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Diterbitkan {formatDate(item.issued_at)}
              </p>
              <div className="mt-5 border-t pt-4">
                <Button size="sm" variant="outline" asChild>
                  <Link to={getAdminCertificateRoute(item.id)}>
                    <EyeIcon aria-hidden="true" /> Lihat sertifikat
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        getStatus={(item) => item.skill_level}
        statusOptions={Object.entries(skillLevelLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        searchPlaceholder="Cari nomor sertifikat, siswa, atau paket kursus"
        emptyTitle="Belum ada sertifikat diterbitkan"
        emptyDescription="Sertifikat muncul setelah siswa menyelesaikan seluruh sesi kursus."
      />
    </PageTransition>
  )
}
