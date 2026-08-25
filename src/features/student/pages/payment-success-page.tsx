import { ArrowRightIcon, CircleCheckBigIcon, ReceiptTextIcon } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getStudentInvoiceRoute, studentRoutes } from '@/constants/routes'
import { paymentMethodLabels } from '@/constants/status'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentPaymentResult } from '@/features/student/hooks/use-student-course'
import { routeIdSchema } from '@/features/student/schemas/course-schemas'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDateTime } from '@/lib/format'

export function PaymentSuccessPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const parsedId = routeIdSchema.safeParse(id)
  const paymentId = parsedId.success ? parsedId.data : undefined
  const resultQuery = useStudentPaymentResult(paymentId)

  if (!paymentId) {
    return (
      <StudentErrorState
        message="Bukti pembayaran tidak ditemukan."
        retry={() => void navigate(studentRoutes.invoices)}
      />
    )
  }

  if (resultQuery.isPending) return <StudentPageSkeleton cards={1} />

  if (resultQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(
          resultQuery.error,
          'Bukti pembayaran belum dapat ditemukan.',
        )}
        retry={() => void resultQuery.refetch()}
      />
    )
  }

  const { enrollment, payment, invoice } = resultQuery.data

  return (
    <PageTransition className="mx-auto max-w-2xl">
      <section className="text-center">
        <span className="mx-auto flex size-18 items-center justify-center rounded-3xl bg-success/10 text-success">
          <CircleCheckBigIcon className="size-9" aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight">
          Pembayaran berhasil
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Course Anda sudah aktif. Simpan informasi transaksi berikut sebagai bukti
          pembayaran.
        </p>
      </section>

      <Card className="mt-8 gap-0">
        <CardContent>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Total dibayarkan</p>
            <p className="mt-2 text-3xl font-extrabold text-primary">
              {formatCurrency(payment.amount)}
            </p>
          </div>
          <Separator className="my-6" />
          <dl className="space-y-4 text-sm">
            {[
              ['Paket kursus', enrollment.package_name],
              ['Kode pembayaran', payment.payment_code],
              ['Nomor invoice', invoice.invoice_number],
              [
                'Metode pembayaran',
                payment.payment_method
                  ? paymentMethodLabels[payment.payment_method]
                  : '—',
              ],
              [
                'Tanggal pembayaran',
                payment.paid_at ? formatDateTime(payment.paid_at) : '—',
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-semibold break-all">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Button asChild variant="outline">
              <Link to={getStudentInvoiceRoute(invoice.id)}>
                <ReceiptTextIcon aria-hidden="true" /> Lihat invoice
              </Link>
            </Button>
            <Button asChild>
              <Link to={studentRoutes.course}>
                Buka course <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  )
}
