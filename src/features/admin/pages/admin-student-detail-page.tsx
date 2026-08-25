import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  GraduationCapIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { adminRoutes } from '@/constants/routes'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminStatusAction } from '@/features/admin/components/admin-status-action'
import { AdminStatusBadge } from '@/features/admin/components/admin-status-badge'
import {
  useAdminStudent,
  useAdminStudentStatus,
} from '@/features/admin/hooks/use-admin'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/format'

export function AdminStudentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const studentId = Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const studentQuery = useAdminStudent(studentId)
  const statusMutation = useAdminStudentStatus(studentId ?? 0)

  if (!studentId) {
    return (
      <AdminErrorState
        message="Data siswa yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.students)}
      />
    )
  }
  if (studentQuery.isPending) return <AdminPageSkeleton rows={2} />
  if (studentQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(studentQuery.error, 'Detail siswa belum dapat dimuat.')}
        retry={() => void studentQuery.refetch()}
      />
    )
  }

  const student = studentQuery.data

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.students}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke data siswa
        </Link>
      </Button>

      <AdminPageHeader
        eyebrow="Profil akun siswa"
        title={student.user.name}
        description="Periksa identitas, kontak, dan status akun siswa."
        action={
          <AdminStatusAction
            status={student.user.status}
            label={`siswa ${student.user.name}`}
            mutation={statusMutation}
          />
        }
      />

      <Card className="mt-7 gap-0">
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <GraduationCapIcon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold">Informasi siswa</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  ID akun #{student.user.id}
                </p>
              </div>
            </div>
            <AdminStatusBadge status={student.user.status} />
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { icon: MailIcon, label: 'Email', value: student.user.email },
              {
                icon: PhoneIcon,
                label: 'Nomor telepon',
                value: student.profile.phone ?? 'Belum tersedia',
              },
              {
                icon: MapPinIcon,
                label: 'Alamat',
                value: student.profile.address ?? 'Belum tersedia',
              },
              {
                icon: CalendarDaysIcon,
                label: 'Terdaftar sejak',
                value: formatDate(student.user.created_at),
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
        </CardContent>
      </Card>
    </PageTransition>
  )
}
