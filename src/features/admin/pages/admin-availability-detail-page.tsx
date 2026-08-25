import { ArrowLeftIcon, CalendarClockIcon, Clock3Icon, UserRoundIcon } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { adminRoutes, getAdminTrainerRoute } from '@/constants/routes'
import { AdminAvailabilityActions } from '@/features/admin/components/admin-availability-actions'
import { AdminOperationsStatusBadge } from '@/features/admin/components/admin-operations-status-badge'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminTrainers } from '@/features/admin/hooks/use-admin'
import { useAdminAvailability } from '@/features/admin/hooks/use-admin-operations'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatDateTime, formatTime } from '@/lib/format'

export function AdminAvailabilityDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const availabilityId =
    Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const availabilityQuery = useAdminAvailability(availabilityId)
  const trainersQuery = useAdminTrainers()

  if (!availabilityId) {
    return (
      <AdminErrorState
        message="Jadwal trainer yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.availability)}
      />
    )
  }
  if (availabilityQuery.isPending || trainersQuery.isPending) {
    return <AdminPageSkeleton rows={3} />
  }
  const failure = availabilityQuery.isError ? availabilityQuery : trainersQuery
  if (failure.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Detail jadwal belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const item = availabilityQuery.data!
  const trainer = trainersQuery.data?.find(
    (candidate) => candidate.user.id === item.trainer_id,
  )
  const trainerName = trainer?.user.name ?? `Trainer #${item.trainer_id}`

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.availability}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke ketersediaan
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Detail ketersediaan trainer"
        title={trainerName}
        description="Tinjau detail pengajuan jadwal dan status persetujuan instruktur."
        action={
          <AdminAvailabilityActions availability={item} trainerName={trainerName} />
        }
      />
      <Card className="mt-7 gap-0">
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Status jadwal</p>
            <div className="mt-2"><AdminOperationsStatusBadge status={item.status} /></div>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Trainer</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <UserRoundIcon className="size-4 text-primary" aria-hidden="true" />
              {trainer ? <Link to={getAdminTrainerRoute(item.trainer_id)}>{trainerName}</Link> : trainerName}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Tanggal tersedia</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <CalendarClockIcon className="size-4 text-primary" aria-hidden="true" />
              {formatDate(item.available_date)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Rentang waktu</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <Clock3Icon className="size-4 text-primary" aria-hidden="true" />
              {formatTime(item.start_time)}–{formatTime(item.end_time)} WIB
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Diajukan pada</p>
            <p className="mt-2 text-sm">{formatDateTime(item.created_at)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Dipublikasikan pada</p>
            <p className="mt-2 text-sm">
              {item.published_at ? formatDateTime(item.published_at) : 'Belum dipublikasikan'}
            </p>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  )
}
