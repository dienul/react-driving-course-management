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
import { useAdminCertificate } from '@/features/admin/hooks/use-admin-finance'
import { CertificateView } from '@/features/student/components/certificate-view'
import { getApiErrorMessage } from '@/lib/api-error'

export function AdminCertificateDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const certificateId =
    Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const certificateQuery = useAdminCertificate(certificateId)

  if (!certificateId) {
    return (
      <AdminErrorState
        message="Sertifikat yang Anda buka tidak ditemukan."
        retry={() => void navigate(adminRoutes.certificates)}
      />
    )
  }
  if (certificateQuery.isPending) return <AdminPageSkeleton rows={3} />
  if (certificateQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(
          certificateQuery.error,
          'Detail sertifikat belum dapat dimuat.',
        )}
        retry={() => void certificateQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={adminRoutes.certificates}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke sertifikat
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Dokumen kelulusan resmi"
        title="Detail sertifikat"
        description="Sertifikat kelulusan dan capaian kemampuan siswa ketika kursus diselesaikan."
      />
      <div className="mt-7">
        <CertificateView certificate={certificateQuery.data} />
      </div>
    </PageTransition>
  )
}
