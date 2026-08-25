import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarClockIcon,
  CalendarRangeIcon,
  Clock3Icon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  getStudentTrainingSessionRoute,
  studentRoutes,
} from '@/constants/routes'
import { BookingSchedulePicker } from '@/features/student/components/booking-schedule-picker'
import { SessionBookingDialog } from '@/features/student/components/session-booking-dialog'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentEmptyState,
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import {
  useRescheduleTrainingSession,
  useStudentSchedules,
  useStudentSession,
} from '@/features/student/hooks/use-student-schedule'
import {
  formatScheduleDate,
  nextWorkingDate,
} from '@/features/student/lib/schedule-date'
import { routeIdSchema } from '@/features/student/schemas/course-schemas'
import { sessionBookingSchema } from '@/features/student/schemas/schedule-schemas'
import type { ScheduleSelection } from '@/features/student/types/schedule'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function RescheduleSessionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const parsedId = routeIdSchema.safeParse(id)
  const sessionId = parsedId.success ? parsedId.data : undefined
  const [selectedDate, setSelectedDate] = useState(() => nextWorkingDate())
  const [selection, setSelection] = useState<ScheduleSelection | null>(null)
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false)
  const [rescheduleError, setRescheduleError] = useState<string>()

  const sessionQuery = useStudentSession(sessionId)
  const allSchedulesQuery = useStudentSchedules(undefined, Boolean(sessionId))
  const schedulesQuery = useStudentSchedules(
    formatScheduleDate(selectedDate),
    Boolean(sessionId) && sessionQuery.data?.status === 'SCHEDULED',
  )
  const rescheduleMutation = useRescheduleTrainingSession(sessionId ?? 0)

  if (!sessionId) {
    return (
      <StudentErrorState
        message="Sesi latihan yang ingin diubah tidak ditemukan."
        retry={() => void navigate(studentRoutes.schedule)}
      />
    )
  }

  if (sessionQuery.isPending) return <StudentPageSkeleton cards={2} />

  if (sessionQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(
          sessionQuery.error,
          'Jadwal latihan belum dapat dimuat.',
        )}
        retry={() => void sessionQuery.refetch()}
      />
    )
  }

  const session = sessionQuery.data

  if (session.status !== 'SCHEDULED') {
    return (
      <StudentEmptyState
        icon={CalendarClockIcon}
        title="Jadwal tidak dapat diubah"
        description="Hanya sesi yang masih berstatus terjadwal yang dapat dijadwalkan ulang."
        action={
          <Button asChild>
            <Link to={getStudentTrainingSessionRoute(session.id)}>
              Kembali ke detail sesi <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        }
      />
    )
  }

  function handleConfirmReschedule() {
    if (!selection || rescheduleMutation.isPending) return

    const payload = sessionBookingSchema.safeParse({
      trainer_availability_id: selection.availability_id,
      start_time: selection.slot.start_time,
    })
    if (!payload.success) {
      setRescheduleError('Pilih trainer dan slot pengganti yang valid.')
      return
    }

    setRescheduleError(undefined)
    rescheduleMutation.mutate(payload.data, {
      onSuccess: (replacement) => {
        setIsConfirmationOpen(false)
        toast.success('Jadwal latihan berhasil diubah.')
        void navigate(getStudentTrainingSessionRoute(replacement.id), {
          replace: true,
          state: { trainerName: selection.trainer.name },
        })
      },
      onError: (error) => {
        setRescheduleError(
          getApiErrorMessage(
            error,
            'Jadwal belum dapat diubah. Silakan pilih slot lainnya.',
          ),
        )
      },
    })
  }

  return (
    <PageTransition className={selection ? 'pb-20 lg:pb-0' : undefined}>
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={getStudentTrainingSessionRoute(session.id)}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke detail sesi
        </Link>
      </Button>

      <StudentPageHeader
        eyebrow={`Sesi latihan ${session.session_number}`}
        title="Ubah jadwal latihan"
        description="Pilih tanggal, trainer, dan slot latihan pengganti yang tersedia."
      />

      <Card className="mt-6 gap-0 border-primary/20 bg-secondary/30">
        <CardContent className="flex items-start gap-3">
          <CalendarClockIcon className="mt-0.5 size-5 text-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold">Jadwal saat ini</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatDate(session.scheduled_date)} · {formatTime(session.start_time)}–
              {formatTime(session.end_time)} WIB
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6">
        <BookingSchedulePicker
          selectedDate={selectedDate}
          onDateSelect={(date) => {
            setSelectedDate(date)
            setSelection(null)
            setRescheduleError(undefined)
          }}
          selection={selection}
          onSelect={(nextSelection) => {
            setSelection(nextSelection)
            setRescheduleError(undefined)
          }}
          schedules={schedulesQuery.data ?? []}
          availableDates={[
            ...new Set(
              allSchedulesQuery.data?.map((schedule) => schedule.available_date) ?? [],
            ),
          ]}
          isLoading={schedulesQuery.isPending || schedulesQuery.isFetching}
          error={
            schedulesQuery.isError
              ? getApiErrorMessage(
                  schedulesQuery.error,
                  'Jadwal pengganti belum dapat dimuat.',
                )
              : undefined
          }
          onRetry={() => void schedulesQuery.refetch()}
        />
      </div>

      {selection ? (
        <>
          <div className="mt-5 hidden items-center justify-between gap-4 rounded-2xl border bg-surface p-4 lg:flex">
            <div>
              <p className="text-sm font-bold">{selection.trainer.name}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock3Icon className="size-4" aria-hidden="true" />
                {formatTime(selection.slot.start_time)}–
                {formatTime(selection.slot.end_time)} WIB
              </p>
            </div>
            <Button onClick={() => setIsConfirmationOpen(true)}>
              <CalendarRangeIcon aria-hidden="true" /> Review jadwal baru
            </Button>
          </div>

          <div className="fixed inset-x-0 bottom-[calc(5.1rem+env(safe-area-inset-bottom))] z-30 border-t border-border/75 bg-surface/95 px-4 py-3 backdrop-blur-xl lg:hidden">
            <Button
              className="mx-auto flex w-full max-w-xl"
              onClick={() => setIsConfirmationOpen(true)}
            >
              <CalendarRangeIcon aria-hidden="true" /> Ubah jadwal ke{' '}
              {formatTime(selection.slot.start_time)}–
              {formatTime(selection.slot.end_time)}
            </Button>
          </div>
        </>
      ) : null}

      <SessionBookingDialog
        open={isConfirmationOpen}
        onOpenChange={setIsConfirmationOpen}
        selection={selection}
        mode="reschedule"
        onConfirm={handleConfirmReschedule}
        isPending={rescheduleMutation.isPending}
        error={rescheduleError}
      />
    </PageTransition>
  )
}
