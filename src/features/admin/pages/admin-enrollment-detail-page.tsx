import {
  ArrowLeftIcon,
  BanknoteIcon,
  CalendarClockIcon,
  ClipboardListIcon,
  GraduationCapIcon,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { adminRoutes, getAdminStudentRoute } from '@/constants/routes'
import { AdminOperationsStatusBadge } from '@/features/admin/components/admin-operations-status-badge'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminStudents } from '@/features/admin/hooks/use-admin'
import { useAdminEnrollment } from '@/features/admin/hooks/use-admin-operations'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'

export function AdminEnrollmentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const enrollmentId =
    Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const enrollmentQuery = useAdminEnrollment(enrollmentId)
  const studentsQuery = useAdminStudents()

  if (!enrollmentId) {
    return (
      <AdminErrorState
        message="Enrollment yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.enrollments)}
      />
    )
  }
  if (enrollmentQuery.isPending || studentsQuery.isPending) {
    return <AdminPageSkeleton rows={3} />
  }
  const failure = enrollmentQuery.isError ? enrollmentQuery : studentsQuery
  if (failure.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Detail enrollment belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const enrollment = enrollmentQuery.data!
  const student = studentsQuery.data?.find(
    (candidate) => candidate.user.id === enrollment.student_id,
  )

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.enrollments}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke enrollment
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow={`Detail enrollment #${enrollment.id}`}
        title={enrollment.package_name}
        description="Informasi pendaftaran siswa dan snapshot paket kursus yang dibeli."
      />
      <Card className="mt-7 gap-0">
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Status enrollment</p>
            <div className="mt-2"><AdminOperationsStatusBadge status={enrollment.status} /></div>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Siswa</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <GraduationCapIcon className="size-4 text-primary" aria-hidden="true" />
              {student ? (
                <Link to={getAdminStudentRoute(student.user.id)}>{student.user.name}</Link>
              ) : (
                `Siswa #${enrollment.student_id}`
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Durasi kursus</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <ClipboardListIcon className="size-4 text-primary" aria-hidden="true" />
              {enrollment.total_hours} jam · {enrollment.total_hours / 2} sesi
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Harga paket</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-bold">
              <BanknoteIcon className="size-4 text-primary" aria-hidden="true" />
              {formatCurrency(enrollment.package_price)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Tanggal pendaftaran</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <CalendarClockIcon className="size-4 text-primary" aria-hidden="true" />
              {formatDateTime(enrollment.created_at)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Mulai pembelajaran</p>
            <p className="mt-2 text-sm">
              {enrollment.started_at ? formatDate(enrollment.started_at) : 'Belum dimulai'}
            </p>
          </div>
          {enrollment.completed_at ? (
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Selesai pada</p>
              <p className="mt-2 text-sm">{formatDate(enrollment.completed_at)}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </PageTransition>
  )
}
