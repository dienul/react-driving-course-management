import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  CalendarDaysIcon,
  CircleAlertIcon,
  Clock3Icon,
  GraduationCapIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getStudentPaymentRoute, studentRoutes } from '@/constants/routes'
import { CourseProgress } from '@/features/student/components/course-progress'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentEmptyState,
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { EnrollmentStatusBadge } from '@/features/student/components/student-status-badge'
import {
  useStudentEnrollmentPayment,
  useStudentEnrollments,
  useStudentSessions,
} from '@/features/student/hooks/use-student-course'
import type { StudentEnrollment } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate } from '@/lib/format'

function PendingEnrollmentCard({ enrollment }: { enrollment: StudentEnrollment }) {
  const paymentQuery = useStudentEnrollmentPayment(enrollment.id)

  return (
    <Card className="border-warning/30 bg-warning/5">
      <CardContent>
        <div className="flex items-start gap-3">
          <CircleAlertIcon className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
          <div className="flex-1">
            <EnrollmentStatusBadge status={enrollment.status} />
            <h3 className="mt-3 font-bold">{enrollment.package_name}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Selesaikan pembayaran {formatCurrency(enrollment.package_price)}
              {' '}untuk mengaktifkan course Anda.
            </p>
            {paymentQuery.data ? (
              <Button asChild className="mt-4" size="sm">
                <Link to={getStudentPaymentRoute(paymentQuery.data.id)}>
                  Lanjutkan pembayaran <ArrowRightIcon aria-hidden="true" />
                </Link>
              </Button>
            ) : paymentQuery.isPending ? (
              <Skeleton className="mt-4 h-10 w-48" />
            ) : (
              <Button
                className="mt-4"
                size="sm"
                variant="outline"
                onClick={() => void paymentQuery.refetch()}
              >
                Muat ulang pembayaran
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function StudentCoursePage() {
  const enrollmentsQuery = useStudentEnrollments()
  const enrollment = enrollmentsQuery.data?.find((item) => item.status === 'ACTIVE')
  const sessionsQuery = useStudentSessions(Boolean(enrollment))

  if (enrollmentsQuery.isPending) return <StudentPageSkeleton cards={2} />

  if (enrollmentsQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(
          enrollmentsQuery.error,
          'Informasi course belum dapat dimuat.',
        )}
        retry={() => void enrollmentsQuery.refetch()}
      />
    )
  }

  const pendingEnrollments = enrollmentsQuery.data.filter(
    (item) => item.status === 'PENDING_PAYMENT',
  )
  const completedEnrollments = enrollmentsQuery.data.filter(
    (item) => item.status === 'COMPLETED',
  )

  return (
    <PageTransition>
      <StudentPageHeader
        eyebrow="Perjalanan belajar"
        title="Course saya"
        description="Pantau paket kursus, status pendaftaran, dan progress latihan mengemudi Anda."
        action={
          <Button asChild variant="outline">
            <Link to={studentRoutes.packages}>
              Lihat paket <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="mt-7 space-y-5">
        {pendingEnrollments.map((item) => (
          <PendingEnrollmentCard key={item.id} enrollment={item} />
        ))}

        {enrollment ? (
          <Card className="gap-0">
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <GraduationCapIcon className="size-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                      Course aktif
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold">
                      {enrollment.package_name}
                    </h2>
                  </div>
                </div>
                <EnrollmentStatusBadge status={enrollment.status} />
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-muted/55 p-4">
                  <Clock3Icon className="size-5 text-primary" aria-hidden="true" />
                  <p className="mt-3 text-sm font-bold">
                    {enrollment.total_hours} jam latihan
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {Math.ceil(enrollment.total_hours / 2)} sesi @ 2 jam
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/55 p-4">
                  <CalendarDaysIcon className="size-5 text-primary" aria-hidden="true" />
                  <p className="mt-3 text-sm font-bold">
                    {enrollment.started_at
                      ? formatDate(enrollment.started_at)
                      : 'Menunggu tanggal mulai'}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Tanggal aktivasi course
                  </p>
                </div>
              </div>

              <div className="mt-7">
                {sessionsQuery.isPending ? (
                  <Skeleton className="h-18 w-full" />
                ) : sessionsQuery.isError ? (
                  <p className="text-sm text-muted-foreground">
                    Progress sesi belum dapat dimuat.{' '}
                    <button
                      className="font-semibold text-primary"
                      onClick={() => void sessionsQuery.refetch()}
                    >
                      Coba lagi
                    </button>
                  </p>
                ) : (
                  <CourseProgress enrollment={enrollment} sessions={sessionsQuery.data} />
                )}
              </div>
            </CardContent>
          </Card>
        ) : pendingEnrollments.length === 0 ? (
          <StudentEmptyState
            icon={BookOpenCheckIcon}
            title="Belum ada course aktif"
            description="Pilih paket kursus yang sesuai untuk memulai perjalanan belajar mengemudi Anda."
            action={
              <Button asChild>
                <Link to={studentRoutes.packages}>
                  Lihat paket kursus <ArrowRightIcon aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        ) : null}

        {completedEnrollments.length ? (
          <section aria-labelledby="completed-courses-heading">
            <h2 id="completed-courses-heading" className="mb-4 text-lg font-bold">
              Course yang sudah selesai
            </h2>
            <div className="space-y-3">
              {completedEnrollments.map((item) => (
                <Card key={item.id} className="gap-0 py-4">
                  <CardContent className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold">{item.package_name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.completed_at
                          ? `Selesai ${formatDate(item.completed_at)}`
                          : `${item.total_hours} jam latihan`}
                      </p>
                    </div>
                    <EnrollmentStatusBadge status={item.status} />
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </PageTransition>
  )
}
