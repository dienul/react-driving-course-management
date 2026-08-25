import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  MailIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  UserRoundIcon,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { adminRoutes, getAdminTrainerEditRoute } from '@/constants/routes'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminStatusAction } from '@/features/admin/components/admin-status-action'
import { AdminStatusBadge } from '@/features/admin/components/admin-status-badge'
import {
  useAdminTrainer,
  useAdminTrainerStatus,
} from '@/features/admin/hooks/use-admin'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/format'

export function AdminTrainerDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const trainerId = Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const trainerQuery = useAdminTrainer(trainerId)
  const statusMutation = useAdminTrainerStatus(trainerId ?? 0)

  if (!trainerId) {
    return (
      <AdminErrorState
        message="Data trainer yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.trainers)}
      />
    )
  }
  if (trainerQuery.isPending) return <AdminPageSkeleton rows={2} />
  if (trainerQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(trainerQuery.error, 'Detail trainer belum dapat dimuat.')}
        retry={() => void trainerQuery.refetch()}
      />
    )
  }

  const trainer = trainerQuery.data

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.trainers}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke data trainer
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Profil instruktur"
        title={trainer.user.name}
        description="Periksa kontak, bio, dan status keaktifan trainer."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link to={getAdminTrainerEditRoute(trainer.user.id)}>
                <PencilIcon aria-hidden="true" /> Ubah profil
              </Link>
            </Button>
            <AdminStatusAction
              status={trainer.user.status}
              label={`trainer ${trainer.user.name}`}
              mutation={statusMutation}
            />
          </div>
        }
      />

      <Card className="mt-7 gap-0">
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <UserRoundIcon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold">Informasi trainer</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  ID akun #{trainer.user.id}
                </p>
              </div>
            </div>
            <AdminStatusBadge status={trainer.user.status} />
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { icon: MailIcon, label: 'Email', value: trainer.user.email },
              {
                icon: PhoneIcon,
                label: 'Nomor telepon',
                value: trainer.profile.phone ?? 'Belum tersedia',
              },
              {
                icon: MapPinIcon,
                label: 'Alamat',
                value: trainer.profile.address ?? 'Belum tersedia',
              },
              {
                icon: CalendarDaysIcon,
                label: 'Bergabung sejak',
                value: formatDate(trainer.user.created_at),
              },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-muted/50 p-4">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                <dt className="mt-3 text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm leading-6 font-semibold break-words">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 rounded-2xl bg-secondary/40 p-4">
            <p className="text-xs font-bold text-primary">BIO TRAINER</p>
            <p className="mt-2 text-sm leading-7">
              {trainer.profile.bio ?? 'Trainer belum menambahkan bio.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  )
}
