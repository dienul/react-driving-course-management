import type { ColumnDef } from '@tanstack/react-table'
import { EyeIcon, ReceiptTextIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getAdminInvoiceRoute } from '@/constants/routes'
import { paymentStatusLabels } from '@/constants/status'
import { AdminOperationsTable } from '@/features/admin/components/admin-operations-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminInvoices } from '@/features/admin/hooks/use-admin-finance'
import { PaymentStatusBadge } from '@/features/student/components/student-status-badge'
import type { Invoice } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate } from '@/lib/format'

export function AdminInvoicesPage() {
  const invoicesQuery = useAdminInvoices()
  const columns = useMemo<ColumnDef<Invoice>[]>(
    () => [
      { accessorKey: 'invoice_number', header: 'Nomor invoice' },
      {
        id: 'student',
        accessorFn: (invoice) => invoice.student.name,
        header: 'Siswa',
      },
      {
        id: 'package',
        accessorFn: (invoice) => invoice.enrollment.package_name,
        header: 'Paket kursus',
      },
      {
        id: 'amount',
        accessorFn: (invoice) => invoice.payment.amount,
        header: 'Nominal',
        cell: ({ row }) => formatCurrency(row.original.payment.amount),
      },
      {
        accessorKey: 'issued_at',
        header: 'Tanggal terbit',
        cell: ({ row }) => formatDate(row.original.issued_at),
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => (
          <Button size="sm" variant="outline" asChild>
            <Link to={getAdminInvoiceRoute(row.original.id)}>
              <EyeIcon aria-hidden="true" /> Detail
            </Link>
          </Button>
        ),
      },
    ],
    [],
  )

  if (invoicesQuery.isPending) return <AdminPageSkeleton />
  if (invoicesQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(invoicesQuery.error, 'Daftar invoice belum dapat dimuat.')}
        retry={() => void invoicesQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Dokumen transaksi"
        title="Invoice pembayaran"
        description="Pantau invoice resmi yang diterbitkan setelah pembayaran kursus siswa."
      />
      <AdminOperationsTable
        data={invoicesQuery.data}
        columns={columns}
        renderCard={(invoice) => (
          <Card className="gap-0">
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{invoice.student.name}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {invoice.invoice_number}
                  </p>
                </div>
                <PaymentStatusBadge status={invoice.payment.status} />
              </div>
              <p className="mt-4 text-sm font-semibold">
                {invoice.enrollment.package_name}
              </p>
              <p className="mt-1 text-lg font-extrabold text-primary">
                {formatCurrency(invoice.payment.amount)}
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <ReceiptTextIcon className="size-4" aria-hidden="true" />
                Terbit {formatDate(invoice.issued_at)}
              </p>
              <div className="mt-5 border-t pt-4">
                <Button size="sm" variant="outline" asChild>
                  <Link to={getAdminInvoiceRoute(invoice.id)}>
                    <EyeIcon aria-hidden="true" /> Detail
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        getStatus={(invoice) => invoice.payment.status}
        statusOptions={Object.entries(paymentStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        searchPlaceholder="Cari nomor invoice, siswa, atau paket kursus"
        emptyTitle="Belum ada invoice diterbitkan"
        emptyDescription="Invoice akan muncul setelah pembayaran siswa berhasil diproses."
      />
    </PageTransition>
  )
}
