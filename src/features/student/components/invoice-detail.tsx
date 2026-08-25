import { BadgeCheckIcon, ReceiptTextIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { paymentMethodLabels } from '@/constants/status'
import { PaymentStatusBadge } from '@/features/student/components/student-status-badge'
import type { Invoice } from '@/features/student/types/student'
import { formatCurrency, formatDateTime } from '@/lib/format'

function InvoiceRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold sm:text-right">{value}</dd>
    </div>
  )
}

export function InvoiceDetail({ invoice }: { invoice: Invoice }) {
  return (
    <Card className="overflow-hidden py-0">
      <div className="border-b border-border/70 bg-secondary/45 px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-white text-primary">
              <ReceiptTextIcon className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-xs font-bold tracking-widest text-muted-foreground uppercase">
              Invoice pembayaran
            </p>
            <h2 className="mt-2 text-lg font-extrabold break-all sm:text-xl">
              {invoice.invoice_number}
            </h2>
          </div>
          <PaymentStatusBadge status={invoice.payment.status} />
        </div>
      </div>

      <CardContent className="px-5 py-6 sm:px-8 sm:py-8">
        <dl className="space-y-4">
          <InvoiceRow label="Nama siswa" value={invoice.student.name} />
          <InvoiceRow label="Email" value={invoice.student.email} />
          <InvoiceRow label="Paket kursus" value={invoice.enrollment.package_name} />
          <InvoiceRow
            label="Durasi kursus"
            value={`${invoice.enrollment.total_hours} jam · ${Math.ceil(invoice.enrollment.total_hours / 2)} sesi`}
          />
          <InvoiceRow label="Kode pembayaran" value={invoice.payment.payment_code} />
          <InvoiceRow
            label="Metode pembayaran"
            value={
              invoice.payment.payment_method
                ? paymentMethodLabels[invoice.payment.payment_method]
                : '—'
            }
          />
          <InvoiceRow
            label="Tanggal diterbitkan"
            value={formatDateTime(invoice.issued_at)}
          />
          {invoice.payment.paid_at ? (
            <InvoiceRow
              label="Tanggal pembayaran"
              value={formatDateTime(invoice.payment.paid_at)}
            />
          ) : null}
        </dl>

        <Separator className="my-6" />

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total pembayaran</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {formatCurrency(invoice.payment.amount)}
            </p>
          </div>
          <BadgeCheckIcon className="size-9 text-success" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  )
}
