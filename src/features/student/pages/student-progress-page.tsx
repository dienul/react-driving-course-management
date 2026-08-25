import { ArrowRightIcon, BookOpenCheckIcon, HistoryIcon, SparklesIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { studentRoutes } from '@/constants/routes'
import { skillLevelLabels } from '@/constants/status'
import { SkillMaterialAccordion } from '@/features/student/components/skill-material-accordion'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentEmptyState,
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { useStudentSkills } from '@/features/student/hooks/use-student-progress'
import { getApiErrorMessage } from '@/lib/api-error'

export function StudentProgressPage() {
  const skillsQuery = useStudentSkills()
  const reducedMotion = useReducedMotion()

  if (skillsQuery.isPending) return <StudentPageSkeleton cards={3} />

  if (skillsQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(skillsQuery.error, 'Progress kemampuan belum dapat dimuat.')}
        retry={() => void skillsQuery.refetch()}
      />
    )
  }

  const progress = skillsQuery.data
  const masteredCount = progress.skills.filter(
    (skill) => skill.skill_status === 'MASTERED',
  ).length
  const practicedCount = progress.skills.filter(
    (skill) => skill.skill_status === 'PRACTICED',
  ).length

  return (
    <PageTransition>
      <StudentPageHeader
        eyebrow="Perkembangan mengemudi"
        title="Progress kemampuan"
        description="Pantau skill terkini berdasarkan penilaian dari sesi latihan yang telah selesai."
        action={
          <Button asChild variant="outline">
            <Link to={studentRoutes.progressHistory}>
              <HistoryIcon aria-hidden="true" /> Riwayat penilaian
            </Link>
          </Button>
        }
      />

      <Card className="relative mt-7 overflow-hidden border-primary/15 bg-primary text-primary-foreground">
        <span className="pointer-events-none absolute -top-12 -right-10 size-40 rounded-full bg-white/10 blur-3xl" />
        <CardContent className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge className="border border-white/20 bg-white/10 text-white">
                <SparklesIcon aria-hidden="true" /> Skill saat ini
              </Badge>
              <p className="mt-5 text-4xl font-extrabold tracking-tight">
                {progress.skill_score}%
              </p>
              <p className="mt-2 text-sm text-white/80">
                Level {skillLevelLabels[progress.skill_level]}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
              <p className="text-xl font-bold">{masteredCount}</p>
              <p className="mt-1 text-xs text-white/75">kemampuan dikuasai</p>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Progress kemampuan mengemudi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.skill_score}
            className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/20"
          >
            <motion.div
              className="h-full rounded-full bg-white"
              initial={reducedMotion ? false : { width: 0 }}
              animate={{ width: `${progress.skill_score}%` }}
              transition={{ duration: reducedMotion ? 0 : 0.45, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-3 text-xs text-white/75">
            {masteredCount} dikuasai · {practicedCount} sudah dilatih ·{' '}
            {progress.total_sub_materials} kemampuan dalam kurikulum
          </p>
        </CardContent>
      </Card>

      <section className="mt-8" aria-labelledby="skill-materials-title">
        <h2 id="skill-materials-title" className="text-lg font-bold">
          Kemampuan berdasarkan materi
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Buka materi untuk melihat status masing-masing kemampuan.
        </p>

        <div className="mt-5">
          {progress.skills.length ? (
            <SkillMaterialAccordion skills={progress.skills} />
          ) : (
            <StudentEmptyState
              icon={BookOpenCheckIcon}
              title="Belum ada materi latihan"
              description="Materi dan kemampuan akan tampil ketika kurikulum tersedia."
              action={
                <Button asChild>
                  <Link to={studentRoutes.schedule}>
                    Lihat jadwal latihan <ArrowRightIcon aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
          )}
        </div>
      </section>
    </PageTransition>
  )
}
