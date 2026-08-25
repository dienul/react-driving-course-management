import { ArrowRightIcon, AwardIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getStudentCertificateRoute, studentRoutes } from '@/constants/routes'
import { skillLevelLabels } from '@/constants/status'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentEmptyState,
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentCertificates } from '@/features/student/hooks/use-student-progress'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/format'

export function CertificateListPage() {
  const certificatesQuery = useStudentCertificates()

  if (certificatesQuery.isPending) return <StudentPageSkeleton />

  if (certificatesQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(certificatesQuery.error, 'Daftar sertifikat belum dapat dimuat.')}
        retry={() => void certificatesQuery.refetch()}
      />
    )
  }

  const certificates = [...certificatesQuery.data].sort(
    (left, right) =>
      new Date(right.issued_at).getTime() - new Date(left.issued_at).getTime(),
  )

  return (
    <PageTransition>
      <StudentPageHeader
        eyebrow="Dokumen kelulusan"
        title="Sertifikat kursus"
        description="Sertifikat diterbitkan otomatis setelah Anda menyelesaikan paket kursus."
      />
      <section className="mt-7" aria-label="Daftar sertifikat kursus">
        {certificates.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {certificates.map((certificate) => (
              <Card key={certificate.id} className="gap-0">
                <CardContent>
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                      <AwardIcon className="size-6" aria-hidden="true" />
                    </span>
                    <Badge variant="success">
                      {skillLevelLabels[certificate.skill_level]}
                    </Badge>
                  </div>
                  <h2 className="mt-5 font-bold">
                    {certificate.enrollment.package_name}
                  </h2>
                  <p className="mt-2 text-sm break-all text-muted-foreground">
                    {certificate.certificate_number}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Diterbitkan {formatDate(certificate.issued_at)}
                  </p>
                  <Button asChild className="mt-5 w-full" variant="outline">
                    <Link to={getStudentCertificateRoute(certificate.id)}>
                      Lihat sertifikat <ArrowRightIcon aria-hidden="true" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <StudentEmptyState
            icon={AwardIcon}
            title="Belum ada sertifikat"
            description="Selesaikan seluruh sesi dalam paket kursus untuk memperoleh sertifikat kelulusan."
            action={
              <Button asChild>
                <Link to={studentRoutes.course}>Lihat course saya</Link>
              </Button>
            }
          />
        )}
      </section>
    </PageTransition>
  )
}
