import { ArrowLeftIcon } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import {
  getTrainerTrainingSessionRoute,
  trainerRoutes,
} from '@/constants/routes'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import {
  TrainerErrorState,
  TrainerPageSkeleton,
} from '@/features/trainer/components/trainer-resource-state'
import { TrainerStudentProgressContent } from '@/features/trainer/components/trainer-student-progress-content'
import { useTrainerStudentProgress } from '@/features/trainer/hooks/use-trainer-training'
import { getApiErrorMessage } from '@/lib/api-error'

export function TrainerStudentProgressPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const sessionId = Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const progressQuery = useTrainerStudentProgress(sessionId)

  if (!sessionId) {
    return (
      <TrainerErrorState
        message="Sesi latihan yang Anda buka tidak ditemukan."
        retry={() => void navigate(trainerRoutes.schedule)}
      />
    )
  }

  if (progressQuery.isPending) return <TrainerPageSkeleton cards={2} />

  if (progressQuery.isError) {
    return (
      <TrainerErrorState
        message={getApiErrorMessage(
          progressQuery.error,
          'Progress latihan siswa belum dapat dimuat.',
        )}
        retry={() => void progressQuery.refetch()}
      />
    )
  }

  return (
    <PageTransition className="mx-auto max-w-4xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={getTrainerTrainingSessionRoute(sessionId)}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke detail sesi
        </Link>
      </Button>

      <TrainerPageHeader
        eyebrow="Riwayat pembelajaran siswa"
        title="Progress latihan siswa"
        description={`Pantau perkembangan siswa #${progressQuery.data.student_id} dan rekomendasi dari trainer sebelumnya.`}
      />

      <div className="mt-7">
        <TrainerStudentProgressContent progress={progressQuery.data} />
      </div>
    </PageTransition>
  )
}
