import { ArrowLeftIcon } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { studentRoutes } from '@/constants/routes'
import { InvoiceDetail } from '@/features/student/components/invoice-detail'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentInvoice } from '@/features/student/hooks/use-student-course'
import { routeIdSchema } from '@/features/student/schemas/course-schemas'
import { getApiErrorMessage } from '@/lib/api-error'

export function InvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const parsedId = routeIdSchema.safeParse(id)
  const invoiceId = parsedId.success ? parsedId.data : undefined
  const invoiceQuery = useStudentInvoice(invoiceId)

  if (!invoiceId) {
    return (
      <StudentErrorState
        message="Invoice yang Anda buka tidak ditemukan."
        retry={() => void navigate(studentRoutes.invoices)}
      />
    )
  }

  if (invoiceQuery.isPending) return <StudentPageSkeleton cards={1} />

  if (invoiceQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(invoiceQuery.error, 'Detail invoice belum dapat dimuat.')}
        retry={() => void invoiceQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={studentRoutes.invoices}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke invoice
        </Link>
      </Button>
      <StudentPageHeader
        eyebrow="Dokumen pembayaran"
        title="Detail invoice"
        description="Rincian resmi pembayaran paket kursus mengemudi Anda."
      />
      <div className="mt-7">
        <InvoiceDetail invoice={invoiceQuery.data} />
      </div>
    </PageTransition>
  )
}
