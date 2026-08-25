import { PackageOpenIcon } from 'lucide-react'

import { PageTransition } from '@/components/shared/page-transition'
import { PackageCard } from '@/features/student/components/package-card'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentEmptyState,
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentPackages } from '@/features/student/hooks/use-student-course'
import { getApiErrorMessage } from '@/lib/api-error'

export function PackageListPage() {
  const packagesQuery = useStudentPackages()

  if (packagesQuery.isPending) return <StudentPageSkeleton cards={4} />

  if (packagesQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(packagesQuery.error, 'Daftar paket belum dapat dimuat.')}
        retry={() => void packagesQuery.refetch()}
      />
    )
  }

  const packages = packagesQuery.data.filter((item) => item.status === 'ACTIVE')

  return (
    <PageTransition>
      <StudentPageHeader
        eyebrow="Pilih perjalanan belajar"
        title="Paket kursus mengemudi"
        description="Temukan durasi latihan yang sesuai dengan pengalaman dan target belajar Anda."
      />

      <section className="mt-7" aria-label="Pilihan paket kursus">
        {packages.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((coursePackage) => (
              <PackageCard key={coursePackage.id} coursePackage={coursePackage} />
            ))}
          </div>
        ) : (
          <StudentEmptyState
            icon={PackageOpenIcon}
            title="Paket belum tersedia"
            description="Belum ada paket kursus yang dapat dipilih saat ini. Silakan cek kembali nanti."
          />
        )}
      </section>
    </PageTransition>
  )
}
