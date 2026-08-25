import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  CalendarClockIcon,
  CircleAlertIcon,
  GraduationCapIcon,
  ReceiptTextIcon,
  SparklesIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { studentRoutes } from '@/constants/routes'
import { CourseProgress } from '@/features/student/components/course-progress'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { EnrollmentStatusBadge } from '@/features/student/components/student-status-badge'
import {
  useStudentEnrollments,
  useStudentInvoices,
  useStudentSessions,
} from '@/features/student/hooks/use-student-course'
import { getEnrollmentProgress } from '@/features/student/lib/student-progress'
import { useAuth } from '@/hooks/use-auth'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function StudentDashboardPage() {
  const { user } = useAuth()
  const enrollmentsQuery = useStudentEnrollments()
  const invoicesQuery = useStudentInvoices()
  const activeEnrollment = enrollmentsQuery.data?.find(
    (enrollment) => enrollment.status === 'ACTIVE',
  )
  const sessionsQuery = useStudentSessions(Boolean(activeEnrollment))

  if (enrollmentsQuery.isPending) return <StudentPageSkeleton cards={3} />

  if (enrollmentsQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(
          enrollmentsQuery.error,
          'Dashboard siswa belum dapat dimuat.',
        )}
        retry={() => void enrollmentsQuery.refetch()}
      />
    )
  }

  const pendingCount = enrollmentsQuery.data.filter(
    (enrollment) => enrollment.status === 'PENDING_PAYMENT',
  ).length
  const sessions = sessionsQuery.data ?? []
  const upcomingSession = sessions
    .filter(
      (session) =>
        session.enrollment_id === activeEnrollment?.id &&
        (session.status === 'SCHEDULED' || session.status === 'IN_PROGRESS'),
    )
    .sort((left, right) =>
      `${left.scheduled_date} ${left.start_time}`.localeCompare(
        `${right.scheduled_date} ${right.start_time}`,
      ),
    )[0]
  const progress = activeEnrollment
    ? getEnrollmentProgress(activeEnrollment, sessions)
    : undefined

  return (
    <PageTransition>
      <section className="relative overflow-hidden rounded-3xl bg-primary px-5 py-7 text-primary-foreground shadow-xl shadow-primary/15 md:px-8 md:py-9">
        <div className="pointer-events-none absolute -top-16 -right-12 size-52 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-40 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative">
          <Badge className="border border-white/20 bg-white/10 text-white">
            <SparklesIcon aria-hidden="true" /> Portal Siswa
          </Badge>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight md:text-4xl">
            Halo, {user?.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 md:text-base">
            {activeEnrollment
              ? 'Lanjutkan perjalanan belajar mengemudi Anda dan pantau setiap perkembangannya.'
              : 'Temukan paket kursus terbaik dan mulai perjalanan belajar mengemudi Anda.'}
          </p>
          <div className="mt-6 flex w-fit items-center gap-3 rounded-2xl bg-white/12 px-4 py-3">
            <GraduationCapIcon className="size-5 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold">
              {activeEnrollment?.package_name ?? 'Siap memulai course pertama Anda.'}
            </span>
          </div>
        </div>
      </section>

      {pendingCount ? (
        <Link
          to={studentRoutes.course}
          className="mt-5 flex items-center gap-3 rounded-2xl border border-warning/35 bg-warning/10 px-4 py-4"
        >
          <CircleAlertIcon className="size-5 shrink-0 text-warning" aria-hidden="true" />
          <span className="flex-1 text-sm font-semibold">
            {pendingCount} pendaftaran masih menunggu pembayaran.
          </span>
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      ) : null}

      <section className="mt-7 grid gap-4 sm:grid-cols-3" aria-label="Ringkasan belajar">
        {[
          {
            label: 'Course aktif',
            value: activeEnrollment ? '1' : '0',
            icon: BookOpenCheckIcon,
            path: studentRoutes.course,
          },
          {
            label: 'Sesi selesai',
            value: progress
              ? `${progress.completedSessions}/${progress.totalSessions}`
              : '0',
            icon: GraduationCapIcon,
            path: studentRoutes.course,
          },
          {
            label: 'Invoice',
            value: invoicesQuery.data ? String(invoicesQuery.data.length) : '-',
            icon: ReceiptTextIcon,
            path: studentRoutes.invoices,
          },
        ].map(({ label, value, icon: Icon, path }) => (
          <Link key={label} to={path}>
            <Card className="h-full gap-0 py-0 transition-colors hover:border-primary/30">
              <CardContent className="px-5 py-5">
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <p className="mt-4 text-2xl font-extrabold">{value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <Card className="gap-0">
          <CardContent>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Course Anda</h2>
              {activeEnrollment ? (
                <EnrollmentStatusBadge status={activeEnrollment.status} />
              ) : null}
            </div>

            {activeEnrollment ? (
              <>
                <p className="mt-4 font-bold">{activeEnrollment.package_name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activeEnrollment.total_hours} jam latihan terarah
                </p>
                <div className="mt-5">
                  {sessionsQuery.isPending ? (
                    <Skeleton className="h-18 w-full" />
                  ) : sessionsQuery.isError ? (
                    <p className="text-sm text-muted-foreground">
                      Progress sesi belum dapat dimuat.
                    </p>
                  ) : (
                    <CourseProgress enrollment={activeEnrollment} sessions={sessions} />
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Belum ada course aktif. Pilih paket untuk memulai latihan.
                </p>
                <Button asChild className="mt-5" size="sm">
                  <Link to={studentRoutes.packages}>
                    Lihat paket kursus <ArrowRightIcon aria-hidden="true" />
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0">
          <CardContent>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Jadwal terdekat</h2>
              <CalendarClockIcon className="size-5 text-primary" aria-hidden="true" />
            </div>
            {upcomingSession ? (
              <>
                <p className="mt-5 font-bold">
                  Sesi {upcomingSession.session_number}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {formatDate(upcomingSession.scheduled_date)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatTime(upcomingSession.start_time)}-
                  {formatTime(upcomingSession.end_time)} WIB
                </p>
              </>
            ) : (
              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                {activeEnrollment
                  ? 'Belum ada sesi latihan yang dijadwalkan.'
                  : 'Jadwal akan muncul setelah course Anda aktif.'}
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </PageTransition>
  )
}
