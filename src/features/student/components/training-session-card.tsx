import {
  ArrowRightIcon,
  CalendarDaysIcon,
  Clock3Icon,
  UserRoundIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getStudentTrainingSessionRoute } from '@/constants/routes'
import { TrainingSessionStatusBadge } from '@/features/student/components/training-session-status-badge'
import type { TrainingSession } from '@/features/student/types/student'
import { formatDate, formatTime } from '@/lib/format'

export function TrainingSessionCard({
  session,
  trainerName,
}: {
  session: TrainingSession
  trainerName?: string
}) {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
              Latihan mengemudi
            </p>
            <h3 className="mt-2 font-bold">Sesi {session.session_number}</h3>
          </div>
          <TrainingSessionStatusBadge status={session.status} />
        </div>

        <div className="mt-4 grid gap-2.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <CalendarDaysIcon className="size-4 text-primary" aria-hidden="true" />
            {formatDate(session.scheduled_date)}
          </p>
          <p className="flex items-center gap-2">
            <Clock3Icon className="size-4 text-primary" aria-hidden="true" />
            {formatTime(session.start_time)}–{formatTime(session.end_time)} WIB
          </p>
          <p className="flex items-center gap-2">
            <UserRoundIcon className="size-4 text-primary" aria-hidden="true" />
            {trainerName ?? `Trainer #${session.trainer_id}`}
          </p>
        </div>

        <Button asChild className="mt-5 w-full" size="sm" variant="outline">
          <Link to={getStudentTrainingSessionRoute(session.id)}>
            Lihat detail sesi <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
