import {
  AwardIcon,
  BookOpenCheckIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  MessageSquareTextIcon,
  TargetIcon,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { evaluationPredicateLabels } from '@/constants/status'
import { SkillStatusBadge } from '@/features/student/components/skill-status-badge'
import {
  calculateStudentSkillProgress,
  getTrainerCurriculum,
} from '@/features/trainer/lib/trainer-curriculum'
import type { TrainerStudentProgress } from '@/features/trainer/types/training-process'
import { formatDate } from '@/lib/format'

export function TrainerStudentProgressContent({
  progress,
}: {
  progress: TrainerStudentProgress
}) {
  const curriculum = getTrainerCurriculum(progress, [])
  const summary = calculateStudentSkillProgress(progress, curriculum)
  const materials = new Map<
    string,
    { name: string; skills: typeof curriculum }
  >()

  for (const skill of curriculum) {
    const key = `${skill.material_id}:${skill.material_name}`
    const group = materials.get(key)
    if (group) group.skills.push(skill)
    else materials.set(key, { name: skill.material_name, skills: [skill] })
  }

  return (
    <div className="space-y-8">
      <Card className="gap-0 border-primary/20 bg-secondary/30">
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-wide text-primary uppercase">
                Progress kemampuan siswa
              </p>
              <p className="mt-2 text-3xl font-extrabold">{summary.percentage}%</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {summary.mastered} dari {curriculum.length} kemampuan dikuasai
              </p>
            </div>
            <span className="flex size-14 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
              <AwardIcon className="size-7" aria-hidden="true" />
            </span>
          </div>
          <div
            className="mt-5 h-2.5 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-label="Progress kemampuan siswa"
            aria-valuenow={summary.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300"
              style={{ width: `${summary.percentage}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="trainer-student-skills-title">
        <h2 id="trainer-student-skills-title" className="text-lg font-bold">
          Kemampuan berdasarkan materi
        </h2>
        <div className="mt-4 space-y-3">
          {[...materials.values()].map((material, index) => (
            <Card key={material.name} className="gap-0 py-0">
              <details className="group" open={index === 0}>
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3 text-sm font-bold">
                    <BookOpenCheckIcon className="size-5 text-primary" aria-hidden="true" />
                    {material.name}
                  </span>
                  <ChevronDownIcon
                    className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <CardContent className="space-y-3 border-t px-4 pt-4 pb-5 sm:px-5">
                  {material.skills.map((skill) => (
                    <div
                      key={skill.sub_material_id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3"
                    >
                      <p className="text-sm font-semibold">
                        {skill.sub_material_name}
                      </p>
                      <SkillStatusBadge
                        status={
                          summary.latest.get(skill.sub_material_id)?.skill_status ??
                          'NOT_STARTED'
                        }
                      />
                    </div>
                  ))}
                </CardContent>
              </details>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="trainer-student-history-title">
        <h2 id="trainer-student-history-title" className="text-lg font-bold">
          Evaluasi dan rekomendasi sebelumnya
        </h2>
        <div className="mt-4 space-y-4">
          {progress.previous_sessions.length ? (
            progress.previous_sessions.map(({ session, evaluation, assessments }) => (
              <Card key={session.id} className="gap-0">
                <CardContent>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold">Sesi latihan {session.session_number}</h3>
                      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDaysIcon className="size-4" aria-hidden="true" />
                        {formatDate(session.scheduled_date)} · {assessments.length}{' '}
                        kemampuan dinilai
                      </p>
                    </div>
                    {evaluation ? (
                      <Badge variant="success">
                        {evaluationPredicateLabels[evaluation.predicate]}
                      </Badge>
                    ) : null}
                  </div>

                  {evaluation ? (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-muted/50 p-4">
                        <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                          <MessageSquareTextIcon className="size-4" aria-hidden="true" />
                          CATATAN LATIHAN
                        </p>
                        <p className="mt-2 text-sm leading-6">{evaluation.notes}</p>
                      </div>
                      <div className="rounded-2xl bg-secondary/50 p-4">
                        <p className="flex items-center gap-2 text-xs font-bold text-primary">
                          <TargetIcon className="size-4" aria-hidden="true" />
                          REKOMENDASI
                        </p>
                        <p className="mt-2 text-sm leading-6">
                          {evaluation.recommendation}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="gap-0 border-dashed">
              <CardContent className="py-7 text-center">
                <p className="font-semibold">Belum ada riwayat latihan</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Evaluasi akan muncul setelah siswa menyelesaikan sesi pertama.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </div>
  )
}
