import { ArrowLeftIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { trainerRoutes } from '@/constants/routes'
import { AvailabilityForm } from '@/features/trainer/components/availability-form'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import { useCreateTrainerAvailability } from '@/features/trainer/hooks/use-trainer'
import type { TrainerAvailabilityFormValues } from '@/features/trainer/schemas/availability-schemas'
import { getApiErrorMessage } from '@/lib/api-error'

export function CreateAvailabilityPage() {
  const navigate = useNavigate()
  const mutation = useCreateTrainerAvailability()
  const [error, setError] = useState<string>()

  function handleSubmit(values: TrainerAvailabilityFormValues) {
    if (mutation.isPending) return
    setError(undefined)
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success('Ketersediaan berhasil dibuat dan menunggu persetujuan admin.')
        void navigate(trainerRoutes.availability)
      },
      onError: (reason) => {
        setError(
          getApiErrorMessage(
            reason,
            'Ketersediaan belum dapat dibuat. Periksa tanggal dan jam yang dipilih.',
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
        eyebrow="Buat jadwal baru"
        title="Tambah ketersediaan"
        description="Tentukan hari kerja dan rentang waktu Anda dapat melatih siswa."
      />
      <AvailabilityForm
        isPending={mutation.isPending}
        error={error}
        onSubmit={handleSubmit}
        onCancel={() => void navigate(trainerRoutes.availability)}
      />
    </PageTransition>
  )
}
