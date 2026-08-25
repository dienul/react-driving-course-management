import {
  ArrowLeftIcon,
  BanknoteIcon,
  CalendarClockIcon,
  GraduationCapIcon,
  WalletCardsIcon,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  adminRoutes,
  getAdminEnrollmentRoute,
  getAdminStudentRoute,
} from '@/constants/routes'
import { paymentMethodLabels } from '@/constants/status'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminStudents } from '@/features/admin/hooks/use-admin'
import { useAdminPayment } from '@/features/admin/hooks/use-admin-finance'
import { useAdminEnrollments } from '@/features/admin/hooks/use-admin-operations'
import { PaymentStatusBadge } from '@/features/student/components/student-status-badge'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDateTime } from '@/lib/format'

export function AdminPaymentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const paymentId =
    Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const paymentQuery = useAdminPayment(paymentId)
  const enrollmentsQuery = useAdminEnrollments()
  const studentsQuery = useAdminStudents()

  if (!paymentId) {
    return (
      <AdminErrorState
        message="Pembayaran yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.payments)}
      />
    )
  }
  const queries = [paymentQuery, enrollmentsQuery, studentsQuery]
  if (queries.some((query) => query.isPending)) return <AdminPageSkeleton rows={3} />
  const failure = queries.find((query) => query.isError)
  if (failure) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Detail pembayaran belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const payment = paymentQuery.data!
  const enrollment = enrollmentsQuery.data?.find(
    (candidate) => candidate.id === payment.enrollment_id,
  )
  const student = studentsQuery.data?.find(
    (candidate) => candidate.user.id === enrollment?.student_id,
  )

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.payments}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke pembayaran
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Detail transaksi pembayaran"
        title={payment.payment_code}
        description="Informasi transaksi, siswa, paket kursus, dan status pembayaran."
      />
      <Card className="mt-7 gap-0">
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Status pembayaran</p>
            <div className="mt-2"><PaymentStatusBadge status={payment.status} /></div>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Nominal transaksi</p>
            <p className="mt-2 flex items-center gap-2 text-lg font-extrabold text-primary">
              <BanknoteIcon className="size-4" aria-hidden="true" />
              {formatCurrency(payment.amount)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Siswa</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <GraduationCapIcon className="size-4 text-primary" aria-hidden="true" />
              {student ? (
                <Link to={getAdminStudentRoute(student.user.id)}>{student.user.name}</Link>
              ) : 'Data siswa tidak tersedia'}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Paket kursus</p>
            <p className="mt-2 text-sm font-semibold">
              <Link to={getAdminEnrollmentRoute(payment.enrollment_id)}>
                {enrollment?.package_name ?? `Enrollment #${payment.enrollment_id}`}
              </Link>
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Metode pembayaran</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <WalletCardsIcon className="size-4 text-primary" aria-hidden="true" />
              {payment.payment_method
                ? paymentMethodLabels[payment.payment_method]
                : 'Belum dipilih'}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Tanggal transaksi</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <CalendarClockIcon className="size-4 text-primary" aria-hidden="true" />
              {formatDateTime(payment.created_at)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Dibayarkan pada</p>
            <p className="mt-2 text-sm">
              {payment.paid_at ? formatDateTime(payment.paid_at) : 'Belum dibayar'}
            </p>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  )
}
