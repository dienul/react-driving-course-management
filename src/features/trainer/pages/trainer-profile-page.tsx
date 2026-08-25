import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  MailIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { trainerRoutes } from '@/constants/routes'
import { LogoutButton } from '@/features/auth/components/logout-button'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import { useTrainerAvailabilities } from '@/features/trainer/hooks/use-trainer'
import { useAuth } from '@/hooks/use-auth'
import { formatDate } from '@/lib/format'

export function TrainerProfilePage() {
  const { user } = useAuth()
  const availabilityQuery = useTrainerAvailabilities()
  const activeCount = availabilityQuery.data?.filter(
    (availability) => availability.status !== 'CANCELLED',
  ).length

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <TrainerPageHeader
        eyebrow="Pengaturan akun"
        title="Profil trainer"
        description="Lihat informasi akun dan kelola aktivitas mengajar Anda."
      />
      <Card className="mt-7 gap-0">
        <CardContent>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                <UserRoundIcon className="size-7" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold">{user?.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Trainer kursus mengemudi
                </p>
              </div>
            </div>
            <Badge variant="success">Akun aktif</Badge>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/45 p-4">
              <MailIcon className="size-4 text-primary" aria-hidden="true" />
              <dt className="mt-3 text-xs text-muted-foreground">Email</dt>
              <dd className="mt-1 text-sm font-semibold break-all">{user?.email}</dd>
            </div>
            <div className="rounded-xl bg-muted/45 p-4">
              <CalendarDaysIcon className="size-4 text-primary" aria-hidden="true" />
              <dt className="mt-3 text-xs text-muted-foreground">Bergabung sejak</dt>
              <dd className="mt-1 text-sm font-semibold">
                {user?.created_at ? formatDate(user.created_at) : '—'}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <section className="mt-8" aria-labelledby="trainer-profile-activity-title">
        <h2 id="trainer-profile-activity-title" className="text-lg font-bold">
          Aktivitas mengajar
        </h2>
        <Link
          to={trainerRoutes.availability}
          className="mt-4 flex items-center gap-4 rounded-2xl border bg-surface p-4 transition-colors hover:border-primary/35"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <CalendarCheckIcon className="size-5" aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-bold">Jadwal ketersediaan</span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {activeCount === undefined
                ? 'Kelola waktu mengajar'
                : `${activeCount} jadwal aktif`}
            </span>
          </span>
          <ArrowRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        </Link>
      </section>

      <Card className="mt-7 gap-0">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheckIcon className="mt-0.5 size-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold">Keamanan akun</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Keluar ketika selesai menggunakan perangkat bersama.
              </p>
            </div>
          </div>
          <LogoutButton variant="outline" />
        </CardContent>
      </Card>
    </PageTransition>
  )
}
