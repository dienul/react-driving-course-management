import {
  ArrowRightIcon,
  AwardIcon,
  CalendarDaysIcon,
  MailIcon,
  ReceiptTextIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { studentRoutes } from '@/constants/routes'
import { LogoutButton } from '@/features/auth/components/logout-button'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import { useStudentInvoices } from '@/features/student/hooks/use-student-course'
import { useStudentCertificates } from '@/features/student/hooks/use-student-progress'
import { useAuth } from '@/hooks/use-auth'
import { formatDate } from '@/lib/format'

export function StudentProfilePage() {
  const { user } = useAuth()
  const invoicesQuery = useStudentInvoices()
  const certificatesQuery = useStudentCertificates()

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <StudentPageHeader
        eyebrow="Pengaturan akun"
        title="Profil siswa"
        description="Lihat informasi akun dan akses dokumen kursus Anda."
      />

      <Card className="mt-7 gap-0">
        <CardContent>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                <UserRoundIcon className="size-7" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold">{user?.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">Siswa kursus mengemudi</p>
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

      <section className="mt-8" aria-labelledby="profile-documents-title">
        <h2 id="profile-documents-title" className="text-lg font-bold">
          Dokumen kursus
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Akses dokumen pembayaran dan pencapaian kursus.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            {
              title: 'Invoice pembayaran',
              description: invoicesQuery.data
                ? `${invoicesQuery.data.length} invoice tersedia`
                : 'Lihat dokumen pembayaran',
              icon: ReceiptTextIcon,
              path: studentRoutes.invoices,
            },
            {
              title: 'Sertifikat kursus',
              description: certificatesQuery.data
                ? `${certificatesQuery.data.length} sertifikat tersedia`
                : 'Lihat dokumen kelulusan',
              icon: AwardIcon,
              path: studentRoutes.certificates,
            },
          ].map(({ title, description, icon: Icon, path }) => (
            <Link
              key={path}
              to={path}
              className="group flex items-center gap-4 rounded-2xl border bg-surface p-4 transition-colors hover:border-primary/35"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{title}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {description}
                </span>
              </span>
              <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <Card className="mt-7 gap-0">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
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
