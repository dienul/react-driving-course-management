import type { ColumnDef } from '@tanstack/react-table'
import { CalendarClockIcon, EyeIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getAdminAvailabilityRoute } from '@/constants/routes'
import { availabilityStatusLabels } from '@/constants/status'
import { AdminAvailabilityActions } from '@/features/admin/components/admin-availability-actions'
import { AdminOperationsStatusBadge } from '@/features/admin/components/admin-operations-status-badge'
import { AdminOperationsTable } from '@/features/admin/components/admin-operations-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminTrainers } from '@/features/admin/hooks/use-admin'
import { useAdminAvailabilities } from '@/features/admin/hooks/use-admin-operations'
import type { TrainerAvailability } from '@/features/trainer/types/trainer'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

function AvailabilityActions({
  item,
  name,
}: {
  item: TrainerAvailability
  name: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" asChild>
        <Link to={getAdminAvailabilityRoute(item.id)}>
          <EyeIcon aria-hidden="true" /> Detail
        </Link>
      </Button>
      <AdminAvailabilityActions availability={item} trainerName={name} />
    </div>
  )
}

export function AdminAvailabilityPage() {
  const availabilityQuery = useAdminAvailabilities()
  const trainersQuery = useAdminTrainers()
  const trainerNames = useMemo(
    () =>
      new Map(
        (trainersQuery.data ?? []).map((trainer) => [
          trainer.user.id,
          trainer.user.name,
        ]),
      ),
    [trainersQuery.data],
  )
  const columns = useMemo<ColumnDef<TrainerAvailability>[]>(
    () => [
      {
        id: 'trainer',
        accessorFn: (item) =>
          trainerNames.get(item.trainer_id) ?? `Trainer #${item.trainer_id}`,
        header: 'Trainer',
      },
      {
        accessorKey: 'available_date',
        header: 'Tanggal',
        cell: ({ row }) => formatDate(row.original.available_date),
      },
      {
        accessorKey: 'start_time',
        header: 'Jam',
        cell: ({ row }) =>
          `${formatTime(row.original.start_time)}–${formatTime(row.original.end_time)}`,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <AdminOperationsStatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => (
          <AvailabilityActions
            item={row.original}
            name={
              trainerNames.get(row.original.trainer_id) ??
              `Trainer #${row.original.trainer_id}`
            }
          />
        ),
      },
    ],
    [trainerNames],
  )

  if (availabilityQuery.isPending || trainersQuery.isPending) {
    return <AdminPageSkeleton />
  }
  const failure = availabilityQuery.isError ? availabilityQuery : trainersQuery
  if (failure.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(
          failure.error,
          'Data ketersediaan trainer belum dapat dimuat.',
        )}
        retry={() => void failure.refetch()}
      />
    )
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Persetujuan operasional"
        title="Ketersediaan trainer"
        description="Tinjau jadwal instruktur, publikasikan availability, dan kelola pembatalan."
      />
      <AdminOperationsTable
        data={availabilityQuery.data!}
        columns={columns}
        renderCard={(item) => {
          const name = trainerNames.get(item.trainer_id) ?? `Trainer #${item.trainer_id}`

          return (
            <Card className="gap-0">
              <CardContent>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">{name}</h2>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarClockIcon className="size-4" aria-hidden="true" />
                      {formatDate(item.available_date)}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatTime(item.start_time)}–{formatTime(item.end_time)} WIB
                    </p>
                  </div>
                  <AdminOperationsStatusBadge status={item.status} />
                </div>
                <div className="mt-5 border-t pt-4">
                  <AvailabilityActions item={item} name={name} />
                </div>
              </CardContent>
            </Card>
          )
        }}
        getStatus={(item) => item.status}
        statusOptions={Object.entries(availabilityStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        searchPlaceholder="Cari trainer atau tanggal ketersediaan"
        emptyTitle="Belum ada ketersediaan trainer"
        emptyDescription="Jadwal yang diajukan trainer akan muncul di halaman ini."
      />
    </PageTransition>
  )
}
