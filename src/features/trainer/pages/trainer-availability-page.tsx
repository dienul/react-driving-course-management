import {
  CalendarDaysIcon,
  CalendarPlusIcon,
  Clock3Icon,
  PencilIcon,
  Trash2Icon,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  getTrainerAvailabilityEditRoute,
  trainerRoutes,
} from '@/constants/routes'
import { CancelAvailabilityDialog } from '@/features/trainer/components/cancel-availability-dialog'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import {
  TrainerEmptyState,
  TrainerErrorState,
  TrainerPageSkeleton,
} from '@/features/trainer/components/trainer-resource-state'
import { TrainerAvailabilityStatusBadge } from '@/features/trainer/components/trainer-status-badge'
import { useTrainerAvailabilities } from '@/features/trainer/hooks/use-trainer'
import type { TrainerAvailability } from '@/features/trainer/types/trainer'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

function AvailabilityCard({ availability }: { availability: TrainerAvailability }) {
  const [isCancellationOpen, setIsCancellationOpen] = useState(false)

  return (
    <>
      <Card className="gap-0">
        <CardContent>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <CalendarDaysIcon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold">
                  {formatDate(availability.available_date)}
                </h2>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock3Icon className="size-4" aria-hidden="true" />
                  {formatTime(availability.start_time)}–
                  {formatTime(availability.end_time)} WIB
                </p>
              </div>
            </div>
            <TrainerAvailabilityStatusBadge status={availability.status} />
          </div>

          {availability.status !== 'CANCELLED' ? (
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4">
              {availability.status === 'PENDING' ? (
                <Button asChild size="sm" variant="outline">
                  <Link to={getTrainerAvailabilityEditRoute(availability.id)}>
                    <PencilIcon aria-hidden="true" /> Ubah
                  </Link>
                </Button>
              ) : null}
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={() => setIsCancellationOpen(true)}
              >
                <Trash2Icon aria-hidden="true" /> Batalkan
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <CancelAvailabilityDialog
        open={isCancellationOpen}
        onOpenChange={setIsCancellationOpen}
        availability={availability}
      />
    </>
  )
}

export function TrainerAvailabilityPage() {
  const availabilitiesQuery = useTrainerAvailabilities()

  if (availabilitiesQuery.isPending) return <TrainerPageSkeleton />

  if (availabilitiesQuery.isError) {
    return (
      <TrainerErrorState
        message={getApiErrorMessage(
          availabilitiesQuery.error,
          'Daftar ketersediaan mengajar belum dapat dimuat.',
        )}
        retry={() => void availabilitiesQuery.refetch()}
      />
    )
  }

  const availabilities = [...availabilitiesQuery.data].sort((left, right) =>
    `${left.available_date} ${left.start_time}`.localeCompare(
      `${right.available_date} ${right.start_time}`,
    ),
  )

  return (
    <PageTransition>
      <TrainerPageHeader
        eyebrow="Pengaturan jam mengajar"
        title="Ketersediaan trainer"
        description="Atur tanggal dan rentang waktu Anda tersedia untuk melatih siswa."
        action={
          <Button asChild>
            <Link to={trainerRoutes.availabilityCreate}>
              <CalendarPlusIcon aria-hidden="true" /> Tambah ketersediaan
            </Link>
          </Button>
        }
      />

      <section className="mt-7" aria-label="Daftar ketersediaan trainer">
        {availabilities.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {availabilities.map((availability) => (
              <AvailabilityCard key={availability.id} availability={availability} />
            ))}
          </div>
        ) : (
          <TrainerEmptyState
            icon={CalendarPlusIcon}
            title="Belum ada jadwal ketersediaan"
            description="Tambahkan waktu mengajar agar admin dapat mempublikasikan jadwal Anda kepada siswa."
            action={
              <Button asChild>
                <Link to={trainerRoutes.availabilityCreate}>
                  Buat ketersediaan pertama
                </Link>
              </Button>
            }
          />
        )}
      </section>
    </PageTransition>
  )
}
