import type { ColumnDef } from '@tanstack/react-table'
import { ArrowRightIcon, MailIcon, PencilIcon, UserRoundPlusIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  adminRoutes,
  getAdminTrainerEditRoute,
  getAdminTrainerRoute,
} from '@/constants/routes'
import { AdminDataTable } from '@/features/admin/components/admin-data-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminStatusAction } from '@/features/admin/components/admin-status-action'
import { AdminStatusBadge } from '@/features/admin/components/admin-status-badge'
import {
  useAdminTrainers,
  useAdminTrainerStatus,
} from '@/features/admin/hooks/use-admin'
import type { AdminTrainer } from '@/features/admin/types/admin'
import { getApiErrorMessage } from '@/lib/api-error'

function TrainerActions({ trainer }: { trainer: AdminTrainer }) {
  const mutation = useAdminTrainerStatus(trainer.user.id)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="outline">
        <Link to={getAdminTrainerRoute(trainer.user.id)}>
          Detail <ArrowRightIcon aria-hidden="true" />
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link to={getAdminTrainerEditRoute(trainer.user.id)}>
          <PencilIcon aria-hidden="true" /> Ubah
        </Link>
      </Button>
      <AdminStatusAction
        status={trainer.user.status}
        label={`trainer ${trainer.user.name}`}
        mutation={mutation}
      />
    </div>
  )
}

function TrainerCard({ trainer }: { trainer: AdminTrainer }) {
  return (
    <Card className="gap-0">
      <CardContent>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-bold">{trainer.user.name}</h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <MailIcon className="size-4" aria-hidden="true" />
              {trainer.user.email}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {trainer.profile.phone ?? 'Nomor telepon belum tersedia'}
            </p>
          </div>
          <AdminStatusBadge status={trainer.user.status} />
        </div>
        <div className="mt-5 border-t pt-4">
          <TrainerActions trainer={trainer} />
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminTrainersPage() {
  const trainersQuery = useAdminTrainers()
  const columns = useMemo<ColumnDef<AdminTrainer>[]>(
    () => [
      { id: 'name', accessorFn: (item) => item.user.name, header: 'Nama trainer' },
      { id: 'email', accessorFn: (item) => item.user.email, header: 'Email' },
      {
        id: 'phone',
        accessorFn: (item) => item.profile.phone ?? '—',
        header: 'Telepon',
      },
      {
        id: 'status',
        accessorFn: (item) => item.user.status,
        header: 'Status',
        cell: ({ row }) => <AdminStatusBadge status={row.original.user.status} />,
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => <TrainerActions trainer={row.original} />,
      },
    ],
    [],
  )

  if (trainersQuery.isPending) return <AdminPageSkeleton />
  if (trainersQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(
          trainersQuery.error,
          'Daftar trainer belum dapat dimuat.',
        )}
        retry={() => void trainersQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Manajemen instruktur"
        title="Data trainer"
        description="Kelola akun instruktur, profil mengajar, dan status keaktifan trainer."
        action={
          <Button asChild>
            <Link to={adminRoutes.trainerCreate}>
              <UserRoundPlusIcon aria-hidden="true" /> Tambah trainer
            </Link>
          </Button>
        }
      />
      <AdminDataTable
        data={trainersQuery.data}
        columns={columns}
        renderCard={(trainer) => <TrainerCard trainer={trainer} />}
        getStatus={(trainer) => trainer.user.status}
        searchPlaceholder="Cari nama atau email trainer"
        emptyTitle="Belum ada trainer"
        emptyDescription="Tambahkan akun trainer agar siswa dapat mulai memilih jadwal latihan."
      />
    </PageTransition>
  )
}
