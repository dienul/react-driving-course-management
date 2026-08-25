import { zodResolver } from '@hookform/resolvers/zod'
import {
  BookOpenCheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  SaveIcon,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { SkillStatusBadge } from '@/features/student/components/skill-status-badge'
import { useSaveTrainerAssessments } from '@/features/trainer/hooks/use-trainer-training'
import {
  type TrainerAssessmentFormValues,
  trainerAssessmentSchema,
} from '@/features/trainer/schemas/training-schemas'
import type {
  TrainerCurriculumSkill,
  TrainerSessionAssessment,
} from '@/features/trainer/types/training-process'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import type { SkillStatus } from '@/types/common'

const skillOptions: Array<{ value: SkillStatus; label: string }> = [
  { value: 'NOT_STARTED', label: 'Belum' },
  { value: 'PRACTICED', label: 'Dilatih' },
  { value: 'MASTERED', label: 'Dikuasai' },
]

interface TrainerAssessmentFormProps {
  sessionId: number
  curriculum: TrainerCurriculumSkill[]
  assessments: TrainerSessionAssessment[]
  readOnly?: boolean
}

export function TrainerAssessmentForm({
  sessionId,
  curriculum,
  assessments,
  readOnly = false,
}: TrainerAssessmentFormProps) {
  const mutation = useSaveTrainerAssessments(sessionId)
  const {
    clearErrors,
    formState: { errors, isDirty },
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
  } = useForm<TrainerAssessmentFormValues>({
    resolver: zodResolver(trainerAssessmentSchema),
    defaultValues: {
      assessments: assessments.map(({ sub_material_id, skill_status }) => ({
        sub_material_id,
        skill_status,
      })),
    },
  })
  const selected = watch('assessments')
  const groups = new Map<
    string,
    { name: string; skills: TrainerCurriculumSkill[] }
  >()

  for (const skill of curriculum) {
    const key = `${skill.material_id}:${skill.material_name}`
    const existing = groups.get(key)
    if (existing) existing.skills.push(skill)
    else groups.set(key, { name: skill.material_name, skills: [skill] })
  }

  function selectSkill(id: number, status: SkillStatus) {
    const next = selected.filter((item) => item.sub_material_id !== id)
    next.push({ sub_material_id: id, skill_status: status })
    setValue('assessments', next, {
      shouldDirty: true,
      shouldValidate: true,
    })
    clearErrors('root')
  }

  const onSubmit = handleSubmit((values) => {
    if (mutation.isPending || readOnly) return
    clearErrors('root')

    mutation.mutate(values, {
      onSuccess: (saved) => {
        reset({
          assessments: saved.map(({ sub_material_id, skill_status }) => ({
            sub_material_id,
            skill_status,
          })),
        })
        toast.success('Penilaian kemampuan berhasil disimpan.')
      },
      onError: (error) => {
        setError('root', {
          message: getApiErrorMessage(
            error,
            'Penilaian kemampuan belum dapat disimpan.',
          ),
        })
      },
    })
  })

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      <p className="text-sm leading-6 text-muted-foreground">
        {readOnly
          ? 'Penilaian sesi yang sudah selesai tidak dapat diubah.'
          : 'Pilih hanya kemampuan yang dilatih pada sesi ini. Kemampuan lain tidak wajib diisi.'}
      </p>

      {[...groups.values()].map((group, index) => (
        <Card key={group.name} className="gap-0 py-0">
          <details className="group" open={index === 0}>
            <summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 sm:px-5 [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <BookOpenCheckIcon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{group.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {
                      group.skills.filter((skill) =>
                        selected.some(
                          (item) =>
                            item.sub_material_id === skill.sub_material_id,
                        ),
                      ).length
                    }{' '}
                    kemampuan dinilai
                  </span>
                </span>
              </span>
              <ChevronDownIcon
                className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <CardContent className="space-y-4 border-t px-4 pt-4 pb-5 sm:px-5">
              {group.skills.map((skill) => {
                const current = selected.find(
                  (item) => item.sub_material_id === skill.sub_material_id,
                )

                return (
                  <fieldset
                    key={skill.sub_material_id}
                    className="rounded-2xl bg-muted/45 p-3 sm:p-4"
                  >
                    <legend className="float-left mb-3 w-full text-sm font-semibold">
                      {skill.sub_material_name}
                    </legend>
                    {readOnly ? (
                      current ? (
                        <SkillStatusBadge status={current.skill_status} />
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Tidak dinilai pada sesi ini
                        </span>
                      )
                    ) : (
                      <div
                        className="grid grid-cols-3 gap-1 rounded-xl border border-border/75 bg-surface p-1"
                        role="group"
                        aria-label={`Penilaian ${skill.sub_material_name}`}
                      >
                        {skillOptions.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={current?.skill_status === option.value}
                            disabled={mutation.isPending}
                            className={cn(
                              'min-h-11 rounded-lg px-1 text-xs font-semibold transition-colors sm:px-2 sm:text-sm',
                              current?.skill_status === option.value
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'text-muted-foreground hover:bg-muted',
                            )}
                            onClick={() =>
                              selectSkill(skill.sub_material_id, option.value)
                            }
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </fieldset>
                )
              })}
            </CardContent>
          </details>
        </Card>
      ))}

      {errors.assessments?.message || errors.root?.message ? (
        <div
          className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive"
          role="alert"
        >
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {errors.assessments?.message ?? errors.root?.message}
        </div>
      ) : null}

      {!readOnly ? (
        <Button type="submit" disabled={mutation.isPending || (!isDirty && selected.length > 0)}>
          {mutation.isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
              Menyimpan penilaian...
            </>
          ) : (
            <>
              <SaveIcon aria-hidden="true" /> Simpan penilaian
            </>
          )}
        </Button>
      ) : null}
    </form>
  )
}
