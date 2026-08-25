import { CalendarClockIcon, EyeIcon, XCircleIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import {
  getAdminTrainingSessionRescheduleRoute,
  getAdminTrainingSessionRoute,
} from '@/constants/routes'
import { AdminCancelSessionDialog } from '@/features/admin/components/admin-cancel-session-dialog'
import type { TrainingSession } from '@/features/student/types/student'

export function AdminSessionActions({
  session,
  showDetail = true,
}: {
  session: TrainingSession
  showDetail?: boolean
}) {
  const [isCancellationOpen, setIsCancellationOpen] = useState(false)

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {showDetail ? (
          <Button size="sm" variant="outline" asChild>
            <Link to={getAdminTrainingSessionRoute(session.id)}>
              <EyeIcon aria-hidden="true" /> Detail
            </Link>
          </Button>
        ) : null}
        {session.status === 'SCHEDULED' ? (
          <>
            <Button size="sm" variant="outline" asChild>
              <Link to={getAdminTrainingSessionRescheduleRoute(session.id)}>
                <CalendarClockIcon aria-hidden="true" /> Ubah jadwal
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              aria-label={`Batalkan sesi latihan #${session.id}`}
              onClick={() => setIsCancellationOpen(true)}
            >
              <XCircleIcon aria-hidden="true" /> Batalkan
            </Button>
          </>
        ) : null}
      </div>
      <AdminCancelSessionDialog
        open={isCancellationOpen}
        onOpenChange={setIsCancellationOpen}
        session={session}
      />
    </>
  )
}
