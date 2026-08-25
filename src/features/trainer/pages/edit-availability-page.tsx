import { ArrowLeftIcon, ArrowRightIcon, CalendarClockIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { trainerRoutes } from '@/constants/routes'
import { routeIdSchema } from '@/features/student/schemas/course-schemas'
import { AvailabilityForm } from '@/features/trainer/components/availability-form'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import {
  TrainerEmptyState,
  TrainerErrorState,
  TrainerPageSkeleton,
} from '@/features/trainer/components/trainer-resource-state'
import {
  useTrainerAvailability,
  useUpdateTrainerAvailability,
} from '@/features/trainer/hooks/use-trainer'
import type { TrainerAvailabilityFormValues } from '@/features/trainer/schemas/availability-schemas'
import { getApiErrorMessage } from '@/lib/api-error'

export function EditAvailabilityPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const parsed = routeIdSchema.safeParse(id)
  const availabilityId = parsed.success ? parsed.data : undefined
  const availabilityQuery = useTrainerAvailability(availabilityId)
  const mutation = useUpdateTrainerAvailability(availabilityId ?? 0)
  const [error, setError] = useState<string>()

  if (!availabilityId) {
    return (
      <TrainerErrorState
        message="Jadwal ketersediaan yang ingin diubah tidak ditemukan."
        retry={() => void navigate(trainerRoutes.availability)}
      />
    )
  }

  if (availabilityQuery.isPending) return <TrainerPageSkeleton cards={2} />

  if (availabilityQuery.isError) {
    return (
      <TrainerErrorState
        message={getApiErrorMessage(
          availabilityQuery.error,
          'Detail ketersediaan belum dapat dimuat.',
        )}
        retry={() => void availabilityQuery.refetch()}
      />
    )
  }

  const availability = availabilityQuery.data
  if (availability.status !== 'PENDING') {
    return (
      <TrainerEmptyState
        icon={CalendarClockIcon}
        title="Jadwal tidak dapat diubah"
        description="Hanya ketersediaan yang masih menunggu persetujuan admin yang dapat diubah."
        action={
          <Button asChild>
            <Link to={trainerRoutes.availability}>
              Kembali ke ketersediaan <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        }
      />
    )
  }

  function handleSubmit(values: TrainerAvailabilityFormValues) {
    if (mutation.isPending) return
    setError(undefined)
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success('Ketersediaan mengajar berhasil diperbarui.')
        void navigate(trainerRoutes.availability)
      },
      onError: (reason) => {
        setError(
          getApiErrorMessage(
            reason,
            'Ketersediaan belum dapat diubah. Periksa tanggal dan jam yang dipilih.',
          ),
        )
      },
    })
  }

  return (
    <PageTransition>
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={trainerRoutes.availability}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke ketersediaan
        </Link>
      </Button>
      <TrainerPageHeader
        eyebrow="Perbarui jadwal mengajar"
        title="Ubah ketersediaan"
        description="Sesuaikan hari kerja dan rentang waktu ketersediaan Anda."
      />
      <AvailabilityForm
        availability={availability}
        isPending={mutation.isPending}
        error={error}
        onSubmit={handleSubmit}
        onCancel={() => void navigate(trainerRoutes.availability)}
      />
    </PageTransition>
  )
}
