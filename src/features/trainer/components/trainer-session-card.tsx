import { CalendarDaysIcon, Clock3Icon, GraduationCapIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { TrainerSessionStatusBadge } from '@/features/trainer/components/trainer-status-badge'
import type { TrainerTrainingSession } from '@/features/trainer/types/trainer'
import { formatDate, formatTime } from '@/lib/format'

export function TrainerSessionCard({
  session,
}: {
  session: TrainerTrainingSession
}) {
  return (
    <Card className="gap-0">
      <CardContent>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Agenda latihan
            </p>
            <h3 className="mt-2 font-bold">Sesi latihan {session.session_number}</h3>
          </div>
          <TrainerSessionStatusBadge status={session.status} />
        </div>
        <dl className="mt-5 space-y-2.5">
          {[
            { icon: CalendarDaysIcon, label: 'Tanggal', value: formatDate(session.scheduled_date) },
            { icon: Clock3Icon, label: 'Jam', value: `${formatTime(session.start_time)}–${formatTime(session.end_time)} WIB` },
            { icon: GraduationCapIcon, label: 'Pendaftaran', value: `Course #${session.enrollment_id}` },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-2.5 text-sm">
              <Icon className="size-4 text-primary" aria-hidden="true" />
              <dt className="sr-only">{label}</dt>
              <dd className="text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
