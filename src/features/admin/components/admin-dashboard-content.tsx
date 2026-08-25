import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  GraduationCapIcon,
  PackageIcon,
  SparklesIcon,
  UsersRoundIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { adminRoutes } from '@/constants/routes'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import {
  useAdminMaterials,
  useAdminPackages,
  useAdminStudents,
  useAdminTrainers,
} from '@/features/admin/hooks/use-admin'
import { useAuth } from '@/hooks/use-auth'
import { getApiErrorMessage } from '@/lib/api-error'

export function AdminDashboardContent() {
  const { user } = useAuth()
  const students = useAdminStudents()
  const trainers = useAdminTrainers()
  const packages = useAdminPackages()
  const materials = useAdminMaterials()
  const queries = [students, trainers, packages, materials]

  if (queries.some((query) => query.isPending)) return <AdminPageSkeleton />

  const failure = queries.find((query) => query.isError)
  if (failure) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(
          failure.error,
          'Ringkasan dashboard administrator belum dapat dimuat.',
        )}
        retry={() => void failure.refetch()}
      />
    )
  }

  const cards = [
    {
      label: 'Siswa aktif',
      total: students.data?.filter((student) => student.user.status === 'ACTIVE').length ?? 0,
      description: `${students.data?.length ?? 0} total siswa`,
      icon: GraduationCapIcon,
      path: adminRoutes.students,
    },
    {
      label: 'Trainer aktif',
      total: trainers.data?.filter((trainer) => trainer.user.status === 'ACTIVE').length ?? 0,
      description: `${trainers.data?.length ?? 0} total trainer`,
      icon: UsersRoundIcon,
      path: adminRoutes.trainers,
    },
    {
      label: 'Paket aktif',
      total: packages.data?.filter((item) => item.status === 'ACTIVE').length ?? 0,
      description: `${packages.data?.length ?? 0} pilihan paket kursus`,
      icon: PackageIcon,
      path: adminRoutes.packages,
    },
    {
      label: 'Materi aktif',
      total: materials.data?.filter((material) => material.status === 'ACTIVE').length ?? 0,
      description: `${materials.data?.length ?? 0} materi kurikulum`,
      icon: BookOpenCheckIcon,
      path: adminRoutes.curriculum,
    },
  ]

  return (
    <PageTransition>
      <section className="relative overflow-hidden rounded-3xl bg-primary px-5 py-7 text-primary-foreground shadow-xl shadow-primary/15 md:px-8 md:py-9">
        <span className="pointer-events-none absolute -top-16 -right-12 size-52 rounded-full bg-white/10 blur-3xl" />
        <Badge className="border border-white/20 bg-white/10 text-white">
          <SparklesIcon aria-hidden="true" /> Portal Admin
        </Badge>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight md:text-4xl">
          Halo, {user?.name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 md:text-base">
          Pantau pengguna, paket kursus, dan kurikulum melalui data operasional terbaru.
        </p>
      </section>

      <section className="mt-8" aria-labelledby="admin-dashboard-summary-title">
        <h2 id="admin-dashboard-summary-title" className="text-lg font-bold">
          Ringkasan master data
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, total, description, icon: Icon, path }) => (
            <Link key={label} to={path}>
              <Card className="h-full gap-0 transition-colors hover:border-primary/30">
                <CardContent>
                  <div className="flex items-center justify-between gap-3">
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                    <ArrowRightIcon
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-5 text-3xl font-extrabold">{total}</p>
                  <p className="mt-1 text-sm font-bold">{label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </PageTransition>
  )
}
