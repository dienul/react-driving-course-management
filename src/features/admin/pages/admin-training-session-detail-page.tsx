import {
  ArrowLeftIcon,
  CalendarClockIcon,
  Clock3Icon,
  GraduationCapIcon,
  UserRoundIcon,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  adminRoutes,
  getAdminEnrollmentRoute,
  getAdminStudentRoute,
  getAdminTrainerRoute,
} from '@/constants/routes'
import { AdminOperationsStatusBadge } from '@/features/admin/components/admin-operations-status-badge'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminSessionActions } from '@/features/admin/components/admin-session-actions'
import { useAdminStudents, useAdminTrainers } from '@/features/admin/hooks/use-admin'
import {
  useAdminEnrollments,
  useAdminTrainingSession,
} from '@/features/admin/hooks/use-admin-operations'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatDateTime, formatTime } from '@/lib/format'

export function AdminTrainingSessionDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const sessionId =
    Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const sessionQuery = useAdminTrainingSession(sessionId)
  const trainersQuery = useAdminTrainers()
  const studentsQuery = useAdminStudents()
  const enrollmentsQuery = useAdminEnrollments()
  if (!sessionId) {
    return (
      <AdminErrorState
        message="Sesi latihan yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.trainingSessions)}
      />
    )
  }
  const queries = [sessionQuery, trainersQuery, studentsQuery, enrollmentsQuery]
  if (queries.some((query) => query.isPending)) return <AdminPageSkeleton rows={3} />
  const failure = queries.find((query) => query.isError)
  if (failure) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Detail sesi latihan belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const session = sessionQuery.data!
  const trainer = trainersQuery.data?.find((item) => item.user.id === session.trainer_id)
  const enrollment = enrollmentsQuery.data?.find((item) => item.id === session.enrollment_id)
  const student = studentsQuery.data?.find(
    (item) => item.user.id === enrollment?.student_id,
  )

  return (
    <PageTransition className="mx-auto max-w-5xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.trainingSessions}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke sesi latihan
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow={`Detail sesi latihan #${session.id}`}
        title={`Sesi latihan ke-${session.session_number}`}
        description="Informasi jadwal, peserta, trainer, dan riwayat operasional sesi."
        action={<AdminSessionActions session={session} showDetail={false} />}
      />
      <Card className="mt-7 gap-0">
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Status sesi</p>
            <div className="mt-2"><AdminOperationsStatusBadge status={session.status} /></div>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Enrollment</p>
            <p className="mt-2 text-sm font-semibold">
              <Link to={getAdminEnrollmentRoute(session.enrollment_id)}>
                #{session.enrollment_id}{enrollment ? ` · ${enrollment.package_name}` : ''}
              </Link>
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Siswa</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <GraduationCapIcon className="size-4 text-primary" aria-hidden="true" />
              {student ? (
                <Link to={getAdminStudentRoute(student.user.id)}>{student.user.name}</Link>
              ) : (
                'Data siswa tidak tersedia'
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Trainer</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <UserRoundIcon className="size-4 text-primary" aria-hidden="true" />
              {trainer ? (
                <Link to={getAdminTrainerRoute(trainer.user.id)}>{trainer.user.name}</Link>
              ) : (
                `Trainer #${session.trainer_id}`
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Tanggal latihan</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <CalendarClockIcon className="size-4 text-primary" aria-hidden="true" />
              {formatDate(session.scheduled_date)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Jam latihan</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <Clock3Icon className="size-4 text-primary" aria-hidden="true" />
              {formatTime(session.start_time)}–{formatTime(session.end_time)} WIB
            </p>
          </div>
          {session.rescheduled_from_id ? (
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Riwayat reschedule</p>
              <p className="mt-2 text-sm">Pengganti sesi #{session.rescheduled_from_id}</p>
            </div>
          ) : null}
          {session.cancelled_at ? (
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Dibatalkan pada</p>
              <p className="mt-2 text-sm">{formatDateTime(session.cancelled_at)}</p>
            </div>
          ) : null}
          {session.cancellation_reason ? (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-muted-foreground">Alasan pembatalan</p>
              <p className="mt-2 rounded-xl bg-muted/50 p-3 text-sm">
                {session.cancellation_reason}
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </PageTransition>
  )
}
