import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  CirclePlayIcon,
  Clock3Icon,
  SparklesIcon,
  StarIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getTrainerTrainingSessionRoute, trainerRoutes } from '@/constants/routes'
import {
  TrainerEmptyState,
  TrainerErrorState,
  TrainerPageSkeleton,
} from '@/features/trainer/components/trainer-resource-state'
import { TrainerSessionCard } from '@/features/trainer/components/trainer-session-card'
import {
  useTrainerAvailabilities,
  useTrainerReviewSummary,
  useTrainerSessions,
} from '@/features/trainer/hooks/use-trainer'
import { formatTrainerDate } from '@/features/trainer/lib/trainer-date'
import { useAuth } from '@/hooks/use-auth'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function TrainerDashboardContent() {
  const { user } = useAuth()
  const sessionsQuery = useTrainerSessions()
  const availabilitiesQuery = useTrainerAvailabilities()
  const reviewSummaryQuery = useTrainerReviewSummary()

  if (sessionsQuery.isPending || availabilitiesQuery.isPending) {
    return <TrainerPageSkeleton cards={4} />
  }

  if (sessionsQuery.isError || availabilitiesQuery.isError) {
    const failed = sessionsQuery.isError ? sessionsQuery : availabilitiesQuery
    return (
      <TrainerErrorState
        message={getApiErrorMessage(failed.error, 'Dashboard trainer belum dapat dimuat.')}
        retry={() => void failed.refetch()}
      />
    )
  }

  const today = formatTrainerDate(new Date())
  const sessions = sessionsQuery.data
  const todaysSessions = sessions
    .filter(
      (session) =>
        session.scheduled_date === today &&
        !['CANCELLED', 'RESCHEDULED'].includes(session.status),
    )
    .sort((left, right) => left.start_time.localeCompare(right.start_time))
  const activeSession = sessions.find((session) => session.status === 'IN_PROGRESS')
  const nextSession = sessions
    .filter(
      (session) =>
        session.status === 'SCHEDULED' && session.scheduled_date >= today,
    )
    .sort((left, right) =>
      `${left.scheduled_date} ${left.start_time}`.localeCompare(
        `${right.scheduled_date} ${right.start_time}`,
      ),
    )[0]
  const publishedCount = availabilitiesQuery.data.filter(
    (availability) =>
      availability.status === 'PUBLISHED' && availability.available_date >= today,
  ).length
  const rating = reviewSummaryQuery.data

  return (
    <PageTransition>
      <section className="relative overflow-hidden rounded-3xl bg-primary px-5 py-7 text-primary-foreground shadow-xl shadow-primary/15 md:px-8 md:py-9">
        <span className="pointer-events-none absolute -top-16 -right-12 size-52 rounded-full bg-white/10 blur-3xl" />
        <Badge className="border border-white/20 bg-white/10 text-white">
          <SparklesIcon aria-hidden="true" /> Portal Trainer
        </Badge>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight md:text-4xl">
          Halo, {user?.name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 md:text-base">
          Pantau agenda mengajar hari ini dan kelola ketersediaan waktu latihan.
        </p>
        <p className="mt-5 flex w-fit items-center gap-2 rounded-2xl bg-white/12 px-4 py-3 text-sm font-semibold">
          <CalendarClockIcon className="size-5" aria-hidden="true" />
          {formatDate(today)}
        </p>
      </section>

      {activeSession ? (
        <section className="mt-5 rounded-2xl border border-warning/35 bg-warning/10 p-5" aria-label="Sesi sedang berlangsung">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CirclePlayIcon className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
              <div>
                <p className="font-bold">Sesi sedang berlangsung</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sesi {activeSession.session_number} ·{' '}
                  {formatTime(activeSession.start_time)}–
                  {formatTime(activeSession.end_time)} WIB
                </p>
              </div>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to={getTrainerTrainingSessionRoute(activeSession.id)}>
                Kembali ke sesi
              </Link>
            </Button>
          </div>
        </section>
      ) : null}

      <section className="mt-7 grid gap-4 sm:grid-cols-3" aria-label="Ringkasan aktivitas trainer">
        {[
          {
            label: 'Sesi hari ini',
            value: String(todaysSessions.length),
            icon: CalendarClockIcon,
            path: trainerRoutes.schedule,
          },
          {
            label: 'Jadwal dipublikasikan',
            value: String(publishedCount),
            icon: CalendarCheckIcon,
            path: trainerRoutes.availability,
          },
          {
            label: rating?.total_reviews ? `${rating.total_reviews} ulasan siswa` : 'Belum ada ulasan',
            value: rating?.total_reviews
              ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(
                  rating.average_rating,
                )
              : '—',
            icon: StarIcon,
            path: trainerRoutes.reviews,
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

      {nextSession ? (
        <Card className="mt-7 gap-0 border-primary/20 bg-secondary/30">
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-wide text-primary uppercase">
                Sesi berikutnya
              </p>
              <p className="mt-2 font-bold">Sesi latihan {nextSession.session_number}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock3Icon className="size-4" aria-hidden="true" />
                {formatDate(nextSession.scheduled_date)} ·{' '}
                {formatTime(nextSession.start_time)}–
                {formatTime(nextSession.end_time)} WIB
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to={trainerRoutes.schedule}>
                Buka jadwal <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <section className="mt-8" aria-labelledby="trainer-today-agenda-title">
        <div className="flex items-center justify-between gap-3">
          <h2 id="trainer-today-agenda-title" className="text-lg font-bold">
            Agenda hari ini
          </h2>
          <Button asChild size="sm" variant="ghost">
            <Link to={trainerRoutes.schedule}>Semua jadwal</Link>
          </Button>
        </div>
        <div className="mt-4">
          {todaysSessions.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {todaysSessions.map((session) => (
                <TrainerSessionCard key={session.id} session={session} />
              ))}
            </div>
          ) : (
            <TrainerEmptyState
              title="Belum ada sesi hari ini"
              description="Agenda latihan akan tampil setelah siswa memilih jadwal Anda."
              action={
                <Button asChild variant="outline">
                  <Link to={trainerRoutes.availability}>Atur ketersediaan</Link>
                </Button>
              }
            />
          )}
        </div>
      </section>
    </PageTransition>
  )
}
