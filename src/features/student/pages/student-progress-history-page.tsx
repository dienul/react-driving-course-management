import { ArrowLeftIcon, ClipboardListIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getStudentTrainingSessionRoute, studentRoutes } from '@/constants/routes'
import { SkillStatusBadge } from '@/features/student/components/skill-status-badge'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentEmptyState,
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentSkillHistory } from '@/features/student/hooks/use-student-progress'
import type { StudentSkillHistory } from '@/features/student/types/progress'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/format'

export function StudentProgressHistoryPage() {
  const historyQuery = useStudentSkillHistory()

  if (historyQuery.isPending) return <StudentPageSkeleton />

  if (historyQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(historyQuery.error, 'Riwayat penilaian belum dapat dimuat.')}
        retry={() => void historyQuery.refetch()}
      />
    )
  }

  const groups = new Map<number, StudentSkillHistory[]>()
  for (const item of historyQuery.data) {
    const existing = groups.get(item.training_session_id)
    if (existing) existing.push(item)
    else groups.set(item.training_session_id, [item])
  }
  const sessions = [...groups.values()].sort(
    (left, right) =>
      new Date(right[0].completed_at).getTime() -
      new Date(left[0].completed_at).getTime(),
  )

  return (
    <PageTransition>
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={studentRoutes.progress}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke progress
        </Link>
      </Button>
      <StudentPageHeader
        eyebrow="Riwayat pembelajaran"
        title="Riwayat penilaian"
        description="Penilaian kemampuan dari sesi latihan yang sudah selesai."
      />

      <section className="mt-7" aria-label="Riwayat penilaian kemampuan">
        {sessions.length ? (
          <div className="space-y-4">
            {sessions.map((assessments) => {
              const first = assessments[0]
              return (
                <Card key={first.training_session_id} className="gap-0">
                  <CardContent>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="font-bold">Sesi latihan {first.session_number}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatDate(first.completed_at)}
                        </p>
                      </div>
                      <Button asChild size="sm" variant="outline">
                        <Link to={getStudentTrainingSessionRoute(first.training_session_id)}>
                          Detail sesi
                        </Link>
                      </Button>
                    </div>
                    <ul className="mt-5 space-y-3">
                      {assessments.map((assessment) => (
                        <li
                          key={assessment.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/45 px-4 py-3"
                        >
                          <div>
                            <p className="text-sm font-semibold">
                              {assessment.sub_material_name}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {assessment.material_name}
                            </p>
                          </div>
                          <SkillStatusBadge status={assessment.skill_status} />
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <StudentEmptyState
            icon={ClipboardListIcon}
            title="Belum ada riwayat penilaian"
            description="Penilaian akan muncul setelah trainer menyelesaikan sesi latihan Anda."
            action={
              <Button asChild>
                <Link to={studentRoutes.schedule}>Lihat jadwal latihan</Link>
              </Button>
            }
          />
        )}
      </section>
    </PageTransition>
  )
}
