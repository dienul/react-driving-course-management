import { ArrowLeftIcon } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { adminRoutes } from '@/constants/routes'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminInvoice } from '@/features/admin/hooks/use-admin-finance'
import { InvoiceDetail } from '@/features/student/components/invoice-detail'
import { getApiErrorMessage } from '@/lib/api-error'

export function AdminInvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const invoiceId =
    Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const invoiceQuery = useAdminInvoice(invoiceId)

  if (!invoiceId) {
    return (
      <AdminErrorState
        message="Invoice yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.invoices)}
      />
    )
  }
  if (invoiceQuery.isPending) return <AdminPageSkeleton rows={3} />
  if (invoiceQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(invoiceQuery.error, 'Detail invoice belum dapat dimuat.')}
        retry={() => void invoiceQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.invoices}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke invoice
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Dokumen pembayaran resmi"
        title="Detail invoice"
        description="Rincian resmi transaksi dan invoice pembayaran paket kursus siswa."
      />
      <div className="mt-7">
        <InvoiceDetail invoice={invoiceQuery.data} />
      </div>
    </PageTransition>
  )
}
