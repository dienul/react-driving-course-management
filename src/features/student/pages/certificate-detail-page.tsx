import { ArrowLeftIcon } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { studentRoutes } from '@/constants/routes'
import { CertificateView } from '@/features/student/components/certificate-view'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentCertificate } from '@/features/student/hooks/use-student-progress'
import { routeIdSchema } from '@/features/student/schemas/course-schemas'
import { getApiErrorMessage } from '@/lib/api-error'

export function CertificateDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const parsedId = routeIdSchema.safeParse(id)
  const certificateId = parsedId.success ? parsedId.data : undefined
  const certificateQuery = useStudentCertificate(certificateId)

  if (!certificateId) {
    return (
      <StudentErrorState
        message="Sertifikat yang Anda buka tidak ditemukan."
        retry={() => void navigate(studentRoutes.certificates)}
      />
    )
  }

  if (certificateQuery.isPending) return <StudentPageSkeleton cards={1} />

  if (certificateQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(certificateQuery.error, 'Detail sertifikat belum dapat dimuat.')}
        retry={() => void certificateQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={studentRoutes.certificates}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke sertifikat
        </Link>
      </Button>
      <StudentPageHeader
        eyebrow="Dokumen resmi"
        title="Detail sertifikat"
        description="Sertifikat kelulusan dan capaian kemampuan saat course diselesaikan."
      />
      <div className="mt-7">
        <CertificateView certificate={certificateQuery.data} />
      </div>
    </PageTransition>
  )
}
