import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CalendarRangeIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  Clock3Icon,
  Trash2Icon,
  UserRoundIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  getStudentTrainingSessionRescheduleRoute,
  studentRoutes,
} from '@/constants/routes'
import { CancelSessionDialog } from '@/features/student/components/cancel-session-dialog'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { TrainerReviewCard } from '@/features/student/components/trainer-review-card'
import { TrainingSessionStatusBadge } from '@/features/student/components/training-session-status-badge'
import {
  useStudentSchedules,
  useStudentSession,
} from '@/features/student/hooks/use-student-schedule'
import { routeIdSchema } from '@/features/student/schemas/course-schemas'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatDateTime, formatTime } from '@/lib/format'

interface SessionLocationState {
  trainerName?: string
}

export function TrainingSessionDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as SessionLocationState | null
  const [isCancellationOpen, setIsCancellationOpen] = useState(false)
  const parsedId = routeIdSchema.safeParse(id)
  const sessionId = parsedId.success ? parsedId.data : undefined
  const sessionQuery = useStudentSession(sessionId)
  const schedulesQuery = useStudentSchedules(undefined, Boolean(sessionId))

  if (!sessionId) {
    return (
      <StudentErrorState
        message="Sesi latihan yang Anda buka tidak ditemukan."
        retry={() => void navigate(studentRoutes.schedule)}
      />
    )
  }

  if (sessionQuery.isPending) return <StudentPageSkeleton cards={1} />

  if (sessionQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(
          sessionQuery.error,
          'Detail sesi latihan belum dapat dimuat.',
        )}
        retry={() => void sessionQuery.refetch()}
      />
    )
  }

  const session = sessionQuery.data
  const trainerName =
    state?.trainerName ??
    schedulesQuery.data?.find((item) => item.trainer.id === session.trainer_id)
      ?.trainer.name ??
    `Trainer #${session.trainer_id}`

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={studentRoutes.schedule}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke jadwal
        </Link>
      </Button>

      <StudentPageHeader
        eyebrow="Informasi jadwal latihan"
        title={`Sesi latihan ${session.session_number}`}
        description="Periksa trainer, waktu pelaksanaan, dan status sesi latihan Anda."
      />

      <Card className="mt-7 gap-0">
        <CardContent>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                Sesi latihan
              </p>
              <h2 className="mt-2 text-xl font-extrabold">
                Pertemuan ke-{session.session_number}
              </h2>
            </div>
            <TrainingSessionStatusBadge status={session.status} />
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: CalendarDaysIcon,
                label: 'Tanggal latihan',
                value: formatDate(session.scheduled_date),
              },
              {
                icon: Clock3Icon,
                label: 'Waktu latihan',
                value: `${formatTime(session.start_time)}–${formatTime(session.end_time)} WIB`,
              },
              {
                icon: UserRoundIcon,
                label: 'Trainer',
                value: trainerName,
              },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-muted/55 p-4">
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <dt className="mt-3 text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm leading-5 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          {session.status === 'IN_PROGRESS' ? (
            <div className="mt-5 rounded-2xl border border-warning/30 bg-warning/8 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Clock3Icon className="size-4 text-warning" aria-hidden="true" />
                Sesi latihan sedang berlangsung.
              </p>
            </div>
          ) : null}

          {session.status === 'COMPLETED' ? (
            <div className="mt-5 rounded-2xl border border-success/25 bg-success/8 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <CircleCheckIcon className="size-4 text-success" aria-hidden="true" />
                Sesi latihan telah selesai.
              </p>
              {session.actual_completed_at ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Diselesaikan {formatDateTime(session.actual_completed_at)}
                </p>
              ) : null}
            </div>
          ) : null}

          {session.status === 'CANCELLED' && session.cancellation_reason ? (
            <div className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-destructive">
                <CircleAlertIcon className="size-4" aria-hidden="true" />
                Alasan pembatalan
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {session.cancellation_reason}
              </p>
              {session.cancelled_at ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Dibatalkan {formatDateTime(session.cancelled_at)}
                </p>
              ) : null}
            </div>
          ) : null}

          {session.status === 'SCHEDULED' ? (
            <>
              <Separator className="my-6" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Button asChild variant="outline">
                  <Link
                    to={getStudentTrainingSessionRescheduleRoute(session.id)}
                    state={{ trainerName }}
                  >
                    <CalendarRangeIcon aria-hidden="true" /> Ubah jadwal
                  </Link>
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setIsCancellationOpen(true)}
                >
                  <Trash2Icon aria-hidden="true" /> Batalkan jadwal
                </Button>
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>

      {session.status === 'COMPLETED' ? (
        <TrainerReviewCard session={session} trainerName={trainerName} />
      ) : null}

      <CancelSessionDialog
        open={isCancellationOpen}
        onOpenChange={setIsCancellationOpen}
        session={session}
      />
    </PageTransition>
  )
}
