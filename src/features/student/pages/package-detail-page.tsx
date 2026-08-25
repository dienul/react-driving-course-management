import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarDaysIcon,
  Clock3Icon,
  GraduationCapIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { studentRoutes } from '@/constants/routes'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentPackage } from '@/features/student/hooks/use-student-course'
import { routeIdSchema } from '@/features/student/schemas/course-schemas'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/format'

export function PackageDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const parsedId = routeIdSchema.safeParse(id)
  const packageQuery = useStudentPackage(parsedId.success ? parsedId.data : undefined)

  if (!parsedId.success) {
    return (
      <StudentErrorState
        message="Paket kursus yang Anda buka tidak ditemukan."
        retry={() => void navigate(studentRoutes.packages)}
      />
    )
  }

  if (packageQuery.isPending) return <StudentPageSkeleton cards={2} />

  if (packageQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(packageQuery.error, 'Detail paket belum dapat dimuat.')}
        retry={() => void packageQuery.refetch()}
      />
    )
  }

  const coursePackage = packageQuery.data
  const totalSessions = Math.ceil(coursePackage.total_hours / 2)

  return (
    <PageTransition>
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={studentRoutes.packages}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke paket
        </Link>
      </Button>

      <StudentPageHeader
        eyebrow="Detail paket kursus"
        title={coursePackage.name}
        description={
          coursePackage.description ??
          'Program latihan mengemudi terstruktur bersama instruktur berpengalaman.'
        }
      />

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <Card className="gap-0">
          <CardContent>
            <Badge variant={coursePackage.level === 'PEMULA' ? 'default' : 'secondary'}>
              Level {coursePackage.level === 'PEMULA' ? 'Pemula' : 'Dasar'}
            </Badge>
            <h2 className="mt-5 text-lg font-bold">Yang Anda dapatkan</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Clock3Icon,
                  title: `${coursePackage.total_hours} jam latihan`,
                  description: 'Durasi belajar sesuai paket pilihan Anda.',
                },
                {
                  icon: CalendarDaysIcon,
                  title: `${totalSessions} sesi terarah`,
                  description: 'Setiap sesi berlangsung selama dua jam.',
                },
                {
                  icon: GraduationCapIcon,
                  title: 'Instruktur berpengalaman',
                  description: 'Belajar mengemudi bersama trainer terdaftar.',
                },
                {
                  icon: BadgeCheckIcon,
                  title: 'Progress terpantau',
                  description: 'Pantau perkembangan pembelajaran dari akun Anda.',
                },
              ].map(({ icon: Icon, title, description }) => (
                <div key={title} className="rounded-2xl border border-border/70 p-4">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-bold">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit gap-0 lg:sticky lg:top-24">
          <CardContent>
            <p className="text-sm text-muted-foreground">Biaya paket</p>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-primary">
              {formatCurrency(coursePackage.price)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {coursePackage.total_hours} jam · {totalSessions} sesi latihan
            </p>

            <Button asChild className="mt-6 w-full" size="lg">
              <Link to={`${studentRoutes.checkout}?packageId=${coursePackage.id}`}>
                Pilih paket ini <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheckIcon className="size-4 text-success" aria-hidden="true" />
              Nominal pembayaran sesuai harga paket.
            </p>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  )
}
