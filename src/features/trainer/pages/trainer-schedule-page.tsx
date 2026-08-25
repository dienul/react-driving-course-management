import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  HistoryIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getTrainerTrainingSessionRoute } from '@/constants/routes'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import {
  TrainerErrorState,
  TrainerPageSkeleton,
} from '@/features/trainer/components/trainer-resource-state'
import { TrainerSessionStatusBadge } from '@/features/trainer/components/trainer-status-badge'
import { useTrainerSessions } from '@/features/trainer/hooks/use-trainer'
import { formatTrainerDate } from '@/features/trainer/lib/trainer-date'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'

type TrainerScheduleTab = 'today' | 'upcoming' | 'history'

const tabs: Array<{
  value: TrainerScheduleTab
  label: string
  icon: typeof CalendarClockIcon
}> = [
  { value: 'today', label: 'Hari Ini', icon: CalendarClockIcon },
  { value: 'upcoming', label: 'Akan Datang', icon: CalendarCheckIcon },
  { value: 'history', label: 'Riwayat', icon: HistoryIcon },
]

export function TrainerSchedulePage() {
  const [activeTab, setActiveTab] = useState<TrainerScheduleTab>('today')
  const sessionsQuery = useTrainerSessions()

  if (sessionsQuery.isPending) return <TrainerPageSkeleton />

  if (sessionsQuery.isError) {
    return (
      <TrainerErrorState
        message={getApiErrorMessage(
          sessionsQuery.error,
          'Jadwal latihan trainer belum dapat dimuat.',
        )}
        retry={() => void sessionsQuery.refetch()}
      />
    )
  }

  const today = formatTrainerDate(new Date())
  const sessions = sessionsQuery.data
    .filter((session) => {
      if (activeTab === 'today') {
        return (
          session.scheduled_date === today &&
          ['SCHEDULED', 'IN_PROGRESS'].includes(session.status)
        )
      }
      if (activeTab === 'upcoming') {
        return (
          session.scheduled_date > today && session.status === 'SCHEDULED'
        )
      }
      return ['COMPLETED', 'CANCELLED', 'RESCHEDULED'].includes(session.status)
    })
    .sort((left, right) => {
      const comparison = `${left.scheduled_date} ${left.start_time}`.localeCompare(
        `${right.scheduled_date} ${right.start_time}`,
      )
      return activeTab === 'history' ? -comparison : comparison
    })

  return (
    <PageTransition>
      <TrainerPageHeader
        eyebrow="Agenda mengajar"
        title="Jadwal latihan trainer"
        description="Pantau sesi hari ini, jadwal mendatang, dan riwayat latihan siswa."
      />

      <div
        className="mt-7 grid grid-cols-3 gap-1 rounded-2xl border bg-surface p-1.5"
        role="tablist"
        aria-label="Filter jadwal trainer"
      >
        {tabs.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={activeTab === value}
            className={cn(
              'flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-colors sm:gap-2 sm:text-sm',
              activeTab === value
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted',
            )}
            onClick={() => setActiveTab(value)}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <section className="mt-5 space-y-4" aria-label="Daftar sesi latihan trainer">
        {sessions.length ? (
          sessions.map((session) => (
            <Card key={session.id} className="gap-0">
              <CardContent>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      Course #{session.enrollment_id}
                    </p>
                    <h2 className="mt-2 text-base font-bold">
                      Sesi latihan {session.session_number}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {formatDate(session.scheduled_date)} ·{' '}
                      {formatTime(session.start_time)}–
                      {formatTime(session.end_time)} WIB
                    </p>
                  </div>
                  <TrainerSessionStatusBadge status={session.status} />
                </div>
                <div className="mt-5 border-t pt-4">
                  <Button asChild size="sm" variant="outline">
                    <Link to={getTrainerTrainingSessionRoute(session.id)}>
                      {session.status === 'IN_PROGRESS'
                        ? 'Kembali ke sesi'
                        : 'Buka detail sesi'}{' '}
                      <ArrowRightIcon aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="gap-0 border-dashed">
            <CardContent className="py-10 text-center">
              <p className="font-bold">
                {activeTab === 'today'
                  ? 'Belum ada sesi hari ini'
                  : activeTab === 'upcoming'
                    ? 'Belum ada jadwal mendatang'
                    : 'Belum ada riwayat latihan'}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {activeTab === 'history'
                  ? 'Sesi selesai, dibatalkan, dan dijadwalkan ulang akan tampil di sini.'
                  : 'Jadwal akan tampil setelah siswa melakukan booking latihan.'}
              </p>
            </CardContent>
          </Card>
        )}
      </section>
    </PageTransition>
  )
}
