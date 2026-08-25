import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  CalendarPlusIcon,
  CircleAlertIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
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
import { TrainingSessionCard } from '@/features/student/components/training-session-card'
import {
  useStudentEnrollments,
  useStudentSessions,
} from '@/features/student/hooks/use-student-course'
import {
  useBookTrainingSession,
  useStudentSchedules,
} from '@/features/student/hooks/use-student-schedule'
import {
  formatScheduleDate,
  nextWorkingDate,
} from '@/features/student/lib/schedule-date'
import { sessionBookingSchema } from '@/features/student/schemas/schedule-schemas'
import type { ScheduleSelection } from '@/features/student/types/schedule'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'

type ScheduleTab = 'upcoming' | 'history'

export function StudentSchedulePage() {
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState(() => nextWorkingDate())
  const [selection, setSelection] = useState<ScheduleSelection | null>(null)
  const [activeTab, setActiveTab] = useState<ScheduleTab>('upcoming')
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false)
  const [bookingError, setBookingError] = useState<string>()

  const enrollmentsQuery = useStudentEnrollments()
  const sessionsQuery = useStudentSessions()
  const enrollment = enrollmentsQuery.data?.find((item) => item.status === 'ACTIVE')
  const hasOpenSession = Boolean(
    sessionsQuery.data?.some(
      (session) =>
        session.enrollment_id === enrollment?.id &&
        (session.status === 'SCHEDULED' || session.status === 'IN_PROGRESS'),
    ),
  )
  const allSchedulesQuery = useStudentSchedules(
    undefined,
    Boolean(enrollment),
  )
  const schedulesQuery = useStudentSchedules(
    formatScheduleDate(selectedDate),
    Boolean(enrollment) && !hasOpenSession,
  )
  const bookingMutation = useBookTrainingSession()

  if (enrollmentsQuery.isPending || sessionsQuery.isPending) {
    return <StudentPageSkeleton cards={3} />
  }

  if (enrollmentsQuery.isError || sessionsQuery.isError) {
    const failedQuery = enrollmentsQuery.isError ? enrollmentsQuery : sessionsQuery
    return (
      <StudentErrorState
        message={getApiErrorMessage(
          failedQuery.error,
          'Jadwal latihan Anda belum dapat dimuat.',
        )}
        retry={() => void failedQuery.refetch()}
      />
    )
  }

  const upcomingSessions = sessionsQuery.data
    .filter((session) =>
      ['SCHEDULED', 'IN_PROGRESS'].includes(session.status),
    )
    .sort((left, right) =>
      `${left.scheduled_date} ${left.start_time}`.localeCompare(
        `${right.scheduled_date} ${right.start_time}`,
      ),
    )
  const historySessions = sessionsQuery.data
    .filter((session) =>
      ['COMPLETED', 'CANCELLED', 'RESCHEDULED'].includes(session.status),
    )
    .sort((left, right) =>
      `${right.scheduled_date} ${right.start_time}`.localeCompare(
        `${left.scheduled_date} ${left.start_time}`,
      ),
    )
  const displayedSessions =
    activeTab === 'upcoming' ? upcomingSessions : historySessions
  const trainerNames = new Map(
    allSchedulesQuery.data?.map((schedule) => [
      schedule.trainer.id,
      schedule.trainer.name,
    ]),
  )

  function handleConfirmBooking() {
    if (!selection || bookingMutation.isPending) return

    const payload = sessionBookingSchema.safeParse({
      trainer_availability_id: selection.availability_id,
      start_time: selection.slot.start_time,
    })
    if (!payload.success) {
      setBookingError('Pilih trainer dan slot latihan yang valid.')
      return
    }

    setBookingError(undefined)
    bookingMutation.mutate(payload.data, {
      onSuccess: (session) => {
        setIsConfirmationOpen(false)
        toast.success('Jadwal latihan berhasil di-booking.')
        void navigate(getStudentTrainingSessionRoute(session.id), {
          state: { trainerName: selection.trainer.name },
        })
      },
      onError: (error) => {
        setBookingError(
          getApiErrorMessage(
            error,
            'Jadwal belum dapat di-booking. Silakan pilih slot lainnya.',
          ),
        )
      },
    })
  }

  return (
    <PageTransition className={selection ? 'pb-20 lg:pb-0' : undefined}>
      <StudentPageHeader
        eyebrow="Atur sesi latihan"
        title="Jadwal latihan"
        description="Pilih trainer dan slot dua jam, atau lihat riwayat perjalanan latihan Anda."
      />

      <section className="mt-7" aria-labelledby="student-session-list-title">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="student-session-list-title" className="text-lg font-bold">
            Sesi latihan saya
          </h2>
          <div className="inline-flex rounded-xl bg-muted p-1" role="tablist">
            {[
              { value: 'upcoming', label: 'Akan Datang', count: upcomingSessions.length },
              { value: 'history', label: 'Riwayat', count: historySessions.length },
            ].map(({ value, label, count }) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={activeTab === value}
                className={cn(
                  'min-h-9 rounded-lg px-3 text-xs font-semibold transition-colors',
                  activeTab === value
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-muted-foreground',
                )}
                onClick={() => setActiveTab(value as ScheduleTab)}
              >
                {label} {count > 0 ? `(${count})` : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4" role="tabpanel">
          {displayedSessions.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {displayedSessions.map((session) => (
                <TrainingSessionCard
                  key={session.id}
                  session={session}
                  trainerName={trainerNames.get(session.trainer_id)}
                />
              ))}
            </div>
          ) : (
            <Card className="gap-0 border-dashed py-0">
              <CardContent className="flex items-center gap-4 px-5 py-6">
                <CalendarClockIcon
                  className="size-6 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold">
                    {activeTab === 'upcoming'
                      ? 'Belum ada sesi yang akan datang'
                      : 'Belum ada riwayat sesi latihan'}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {activeTab === 'upcoming'
                      ? 'Jadwal yang Anda booking akan muncul di sini.'
                      : 'Sesi selesai, dibatalkan, dan dijadwalkan ulang akan muncul di sini.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <section className="mt-9" aria-labelledby="student-booking-title">
        <div className="mb-5">
          <h2 id="student-booking-title" className="text-lg font-bold">
            Booking jadwal latihan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Setiap sesi berlangsung selama dua jam.
          </p>
        </div>

        {!enrollment ? (
          <StudentEmptyState
            icon={BookOpenCheckIcon}
            title="Course aktif diperlukan"
            description="Aktifkan paket kursus terlebih dahulu sebelum memesan jadwal latihan."
            action={
              <Button asChild>
                <Link to={studentRoutes.course}>
                  Buka course <ArrowRightIcon aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        ) : hasOpenSession ? (
          <Card className="gap-0 border-primary/20 bg-secondary/35">
            <CardContent className="flex items-start gap-3">
              <CalendarCheckIcon
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold">Anda sudah memiliki sesi aktif</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Selesaikan sesi yang sedang berjalan, atau buka detail sesi untuk
                  mengubah maupun membatalkan jadwal.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <BookingSchedulePicker
              selectedDate={selectedDate}
              onDateSelect={(date) => {
                setSelectedDate(date)
                setSelection(null)
                setBookingError(undefined)
              }}
              selection={selection}
              onSelect={(nextSelection) => {
                setSelection(nextSelection)
                setBookingError(undefined)
              }}
              schedules={schedulesQuery.data ?? []}
              availableDates={[
                ...new Set(
                  allSchedulesQuery.data?.map((item) => item.available_date) ?? [],
                ),
              ]}
              isLoading={schedulesQuery.isPending || schedulesQuery.isFetching}
              error={
                schedulesQuery.isError
                  ? getApiErrorMessage(
                      schedulesQuery.error,
                      'Jadwal trainer belum dapat dimuat.',
                    )
                  : undefined
              }
              onRetry={() => void schedulesQuery.refetch()}
            />

            {selection ? (
              <>
                <div className="mt-5 hidden items-center justify-between gap-4 rounded-2xl border bg-surface p-4 lg:flex">
                  <div>
                    <p className="text-sm font-bold">{selection.trainer.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatTime(selection.slot.start_time)}–
                      {formatTime(selection.slot.end_time)} WIB
                    </p>
                  </div>
                  <Button onClick={() => setIsConfirmationOpen(true)}>
                    <CalendarPlusIcon aria-hidden="true" /> Review booking
                  </Button>
                </div>

                <div className="fixed inset-x-0 bottom-[calc(5.1rem+env(safe-area-inset-bottom))] z-30 border-t border-border/75 bg-surface/95 px-4 py-3 backdrop-blur-xl lg:hidden">
                  <Button
                    className="mx-auto flex w-full max-w-xl"
                    onClick={() => setIsConfirmationOpen(true)}
                  >
                    <CalendarPlusIcon aria-hidden="true" /> Booking{' '}
                    {formatTime(selection.slot.start_time)}–
                    {formatTime(selection.slot.end_time)}
                  </Button>
                </div>
              </>
            ) : bookingError ? (
              <p className="mt-4 flex items-center gap-2 text-sm text-destructive">
                <CircleAlertIcon className="size-4" aria-hidden="true" />
                {bookingError}
              </p>
            ) : null}
          </>
        )}
      </section>

      <SessionBookingDialog
        open={isConfirmationOpen}
        onOpenChange={setIsConfirmationOpen}
        selection={selection}
        mode="booking"
        onConfirm={handleConfirmBooking}
        isPending={bookingMutation.isPending}
        error={bookingError}
      />
    </PageTransition>
  )
}
