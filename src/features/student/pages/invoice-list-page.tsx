import { ArrowRightIcon, ReceiptTextIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getStudentInvoiceRoute, studentRoutes } from '@/constants/routes'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentEmptyState,
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { PaymentStatusBadge } from '@/features/student/components/student-status-badge'
import { useStudentInvoices } from '@/features/student/hooks/use-student-course'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate } from '@/lib/format'

export function InvoiceListPage() {
  const invoicesQuery = useStudentInvoices()

  if (invoicesQuery.isPending) return <StudentPageSkeleton />

  if (invoicesQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(invoicesQuery.error, 'Daftar invoice belum dapat dimuat.')}
        retry={() => void invoicesQuery.refetch()}
      />
    )
  }

  const invoices = [...invoicesQuery.data].sort(
    (left, right) =>
      new Date(right.issued_at).getTime() - new Date(left.issued_at).getTime(),
  )

  return (
    <PageTransition>
      <StudentPageHeader
        eyebrow="Dokumen pembayaran"
        title="Invoice kursus"
        description="Temukan invoice dan rincian pembayaran paket kursus Anda."
      />

      <section className="mt-7" aria-label="Daftar invoice">
        {invoices.length ? (
          <div className="space-y-4">
            {invoices.map((invoice) => (
              <Card key={invoice.id} className="gap-0 py-0">
                <CardContent className="flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                      <ReceiptTextIcon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold break-all">
                        {invoice.invoice_number}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {invoice.enrollment.package_name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(invoice.issued_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-primary">
                        {formatCurrency(invoice.payment.amount)}
                      </p>
                      <div className="mt-2">
                        <PaymentStatusBadge status={invoice.payment.status} />
                      </div>
                    </div>
                    <Button asChild size="icon" variant="outline">
                      <Link
                        to={getStudentInvoiceRoute(invoice.id)}
                        aria-label={`Lihat invoice ${invoice.invoice_number}`}
                      >
                        <ArrowRightIcon aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <StudentEmptyState
            icon={ReceiptTextIcon}
            title="Belum ada invoice"
            description="Invoice akan muncul setelah Anda menyelesaikan pembayaran paket kursus."
            action={
              <Button asChild>
                <Link to={studentRoutes.packages}>Lihat paket kursus</Link>
              </Button>
            }
          />
        )}
      </section>
    </PageTransition>
  )
}
