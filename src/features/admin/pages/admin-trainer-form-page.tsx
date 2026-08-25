import { ArrowLeftIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { adminRoutes, getAdminTrainerRoute } from '@/constants/routes'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminTrainerForm } from '@/features/admin/components/admin-trainer-form'
import {
  useAdminTrainer,
  useCreateAdminTrainer,
  useUpdateAdminTrainer,
} from '@/features/admin/hooks/use-admin'
import type { CreateAdminTrainerFormValues } from '@/features/admin/schemas/admin-schemas'
import { getApiErrorMessage } from '@/lib/api-error'

function optional(value: string) {
  return value.trim() || null
}

export function AdminCreateTrainerPage() {
  const navigate = useNavigate()
  const mutation = useCreateAdminTrainer()
  const [error, setError] = useState<string>()

  function submit(values: CreateAdminTrainerFormValues) {
    if (mutation.isPending) return
    setError(undefined)
    mutation.mutate(
      {
        name: values.name,
        email: values.email.toLowerCase(),
        password: values.password,
        phone: optional(values.phone),
        address: optional(values.address),
        bio: optional(values.bio),
      },
      {
        onSuccess: (trainer) => {
          toast.success('Akun trainer berhasil dibuat.')
          void navigate(getAdminTrainerRoute(trainer.user.id))
        },
        onError: (reason) => {
          setError(getApiErrorMessage(reason, 'Akun trainer belum dapat dibuat.'))
        },
      },
    )
  }

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.trainers}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke data trainer
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Tambah instruktur baru"
        title="Buat akun trainer"
        description="Lengkapi identitas, kontak, dan profil instruktur kursus mengemudi."
      />
      <AdminTrainerForm
        isPending={mutation.isPending}
        error={error}
        onSubmit={submit}
        onCancel={() => void navigate(adminRoutes.trainers)}
      />
    </PageTransition>
  )
}

export function AdminEditTrainerPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const trainerId = Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const trainerQuery = useAdminTrainer(trainerId)
  const mutation = useUpdateAdminTrainer(trainerId ?? 0)
  const [error, setError] = useState<string>()

  if (!trainerId) {
    return (
      <AdminErrorState
        message="Trainer yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.trainers)}
      />
    )
  }
  if (trainerQuery.isPending) return <AdminPageSkeleton rows={3} />
  if (trainerQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(trainerQuery.error, 'Data trainer belum dapat dimuat.')}
        retry={() => void trainerQuery.refetch()}
      />
    )
  }

  function submit(values: CreateAdminTrainerFormValues) {
    if (mutation.isPending) return
    setError(undefined)
    mutation.mutate(
      {
        name: values.name,
        email: values.email.toLowerCase(),
        phone: optional(values.phone),
        address: optional(values.address),
        bio: optional(values.bio),
      },
      {
        onSuccess: (trainer) => {
          toast.success('Profil trainer berhasil diperbarui.')
          void navigate(getAdminTrainerRoute(trainer.user.id))
        },
        onError: (reason) => {
          setError(getApiErrorMessage(reason, 'Profil trainer belum dapat diperbarui.'))
        },
      },
    )
  }

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={getAdminTrainerRoute(trainerId)}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke profil trainer
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Perbarui profil instruktur"
        title="Ubah data trainer"
        description="Perbarui identitas, kontak, dan bio trainer tanpa mengubah kata sandi."
      />
      <AdminTrainerForm
        trainer={trainerQuery.data}
        isPending={mutation.isPending}
        error={error}
        onSubmit={submit}
        onCancel={() => void navigate(getAdminTrainerRoute(trainerId))}
      />
    </PageTransition>
  )
}
