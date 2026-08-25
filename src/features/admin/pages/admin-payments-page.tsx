import type { ColumnDef } from '@tanstack/react-table'
import { EyeIcon, WalletCardsIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getAdminPaymentRoute } from '@/constants/routes'
import { paymentMethodLabels, paymentStatusLabels } from '@/constants/status'
import { AdminOperationsTable } from '@/features/admin/components/admin-operations-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminStudents } from '@/features/admin/hooks/use-admin'
import { useAdminPayments } from '@/features/admin/hooks/use-admin-finance'
import { useAdminEnrollments } from '@/features/admin/hooks/use-admin-operations'
import { PaymentStatusBadge } from '@/features/student/components/student-status-badge'
import type { Payment } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate } from '@/lib/format'

export function AdminPaymentsPage() {
  const paymentsQuery = useAdminPayments()
  const enrollmentsQuery = useAdminEnrollments()
  const studentsQuery = useAdminStudents()
  const [method, setMethod] = useState('ALL')
  const enrollmentStudents = useMemo(
    () => new Map((enrollmentsQuery.data ?? []).map((item) => [item.id, item.student_id])),
    [enrollmentsQuery.data],
  )
  const studentNames = useMemo(
    () => new Map((studentsQuery.data ?? []).map((item) => [item.user.id, item.user.name])),
    [studentsQuery.data],
  )
  const getStudent = (payment: Payment) => {
    const studentId = enrollmentStudents.get(payment.enrollment_id)
    return studentId
      ? studentNames.get(studentId) ?? `Siswa #${studentId}`
      : `Enrollment #${payment.enrollment_id}`
  }
  const columns = useMemo<ColumnDef<Payment>[]>(
    () => [
      { accessorKey: 'payment_code', header: 'Kode pembayaran' },
      {
        id: 'student',
        accessorFn: (payment) => {
          const id = enrollmentStudents.get(payment.enrollment_id)
          return id ? studentNames.get(id) ?? `Siswa #${id}` : `Enrollment #${payment.enrollment_id}`
        },
        header: 'Siswa',
      },
      {
        accessorKey: 'amount',
        header: 'Nominal',
        cell: ({ row }) => formatCurrency(row.original.amount),
      },
      {
        accessorKey: 'payment_method',
        header: 'Metode',
        cell: ({ row }) =>
          row.original.payment_method
            ? paymentMethodLabels[row.original.payment_method]
            : 'Belum dipilih',
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <PaymentStatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => (
          <Button size="sm" variant="outline" asChild>
            <Link to={getAdminPaymentRoute(row.original.id)}>
              <EyeIcon aria-hidden="true" /> Detail
            </Link>
          </Button>
        ),
      },
    ],
    [enrollmentStudents, studentNames],
  )
  const queries = [paymentsQuery, enrollmentsQuery, studentsQuery]
  if (queries.some((query) => query.isPending)) return <AdminPageSkeleton />
  const failure = queries.find((query) => query.isError)
  if (failure) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Daftar pembayaran belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const payments = paymentsQuery.data!.filter(
    (payment) => method === 'ALL' || payment.payment_method === method,
  )

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Monitoring transaksi"
        title="Pembayaran siswa"
        description="Pantau kode pembayaran, nominal, metode, dan status transaksi kursus."
      />
      <AdminOperationsTable
        data={payments}
        columns={columns}
        renderCard={(payment) => (
          <Card className="gap-0">
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{getStudent(payment)}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {payment.payment_code}
                  </p>
                </div>
                <PaymentStatusBadge status={payment.status} />
              </div>
              <p className="mt-4 text-xl font-extrabold text-primary">
                {formatCurrency(payment.amount)}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <WalletCardsIcon className="size-4" aria-hidden="true" />
                {payment.payment_method
                  ? paymentMethodLabels[payment.payment_method]
                  : 'Belum memilih metode'}
                {' · '}{formatDate(payment.created_at)}
              </p>
              <div className="mt-5 border-t pt-4">
                <Button size="sm" variant="outline" asChild>
                  <Link to={getAdminPaymentRoute(payment.id)}>
                    <EyeIcon aria-hidden="true" /> Detail
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        getStatus={(payment) => payment.status}
        statusOptions={Object.entries(paymentStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        searchPlaceholder="Cari kode pembayaran atau nama siswa"
        emptyTitle="Belum ada pembayaran siswa"
        emptyDescription="Transaksi pembayaran kursus akan muncul di halaman monitoring ini."
        filters={
          <div className="max-w-xs">
            <select
              value={method}
              aria-label="Filter metode pembayaran"
              className="min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm"
              onChange={(event) => setMethod(event.target.value)}
            >
              <option value="ALL">Semua metode pembayaran</option>
              {Object.entries(paymentMethodLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        }
      />
    </PageTransition>
  )
}
