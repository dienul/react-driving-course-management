import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, LoaderCircleIcon, SaveIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { evaluationPredicateLabels } from '@/constants/status'
import { useSaveTrainerEvaluation } from '@/features/trainer/hooks/use-trainer-training'
import {
  type TrainerEvaluationFormValues,
  trainerEvaluationSchema,
} from '@/features/trainer/schemas/training-schemas'
import type { TrainerSessionEvaluation } from '@/features/trainer/types/training-process'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import type { EvaluationPredicate } from '@/types/common'

const predicates: EvaluationPredicate[] = [
  'KURANG',
  'CUKUP',
  'BAIK',
  'SANGAT_BAIK',
]

export function TrainerEvaluationForm({
  sessionId,
  evaluation,
  readOnly = false,
}: {
  sessionId: number
  evaluation: TrainerSessionEvaluation | null
  readOnly?: boolean
}) {
  const mutation = useSaveTrainerEvaluation(sessionId)
  const {
    clearErrors,
    formState: { errors, isDirty },
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
    watch,
  } = useForm<TrainerEvaluationFormValues>({
    resolver: zodResolver(trainerEvaluationSchema),
    defaultValues: {
      predicate: evaluation?.predicate,
      notes: evaluation?.notes ?? '',
      recommendation: evaluation?.recommendation ?? '',
    },
  })
  const selectedPredicate = watch('predicate')

  const onSubmit = handleSubmit((values) => {
    if (readOnly || mutation.isPending) return
    clearErrors('root')

    mutation.mutate(values, {
      onSuccess: (saved) => {
        reset({
          predicate: saved.predicate,
          notes: saved.notes,
          recommendation: saved.recommendation,
        })
        toast.success('Evaluasi sesi latihan berhasil disimpan.')
      },
      onError: (error) => {
        setError('root', {
          message: getApiErrorMessage(error, 'Evaluasi latihan belum dapat disimpan.'),
        })
      },
    })
  })

  return (
    <Card className="gap-0">
      <CardContent>
        <form className="space-y-6" onSubmit={onSubmit} noValidate>
          <fieldset>
            <legend className="text-sm font-bold">Predikat hasil latihan</legend>
            <div
              className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
              role="group"
              aria-label="Pilih predikat latihan"
            >
              {predicates.map((predicate) => (
                <button
                  key={predicate}
                  type="button"
                  aria-pressed={selectedPredicate === predicate}
                  disabled={readOnly || mutation.isPending}
                  className={cn(
                    'min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed',
                    selectedPredicate === predicate
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-surface text-muted-foreground hover:bg-muted',
                  )}
                  onClick={() =>
                    setValue('predicate', predicate, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                >
                  {evaluationPredicateLabels[predicate]}
                </button>
              ))}
            </div>
            {errors.predicate?.message ? (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {errors.predicate.message}
              </p>
            ) : null}
          </fieldset>

          <div>
            <label htmlFor="trainer-evaluation-notes" className="text-sm font-bold">
              Catatan latihan
            </label>
            <Textarea
              id="trainer-evaluation-notes"
              className="mt-2"
              maxLength={5000}
              disabled={readOnly || mutation.isPending}
              placeholder="Jelaskan kemampuan dan perkembangan siswa selama latihan."
              aria-invalid={Boolean(errors.notes)}
              {...register('notes')}
            />
            {errors.notes?.message ? (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {errors.notes.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="trainer-evaluation-recommendation"
              className="text-sm font-bold"
            >
              Rekomendasi sesi berikutnya
            </label>
            <Textarea
              id="trainer-evaluation-recommendation"
              className="mt-2"
              maxLength={5000}
              disabled={readOnly || mutation.isPending}
              placeholder="Tuliskan fokus latihan yang perlu dilanjutkan."
              aria-invalid={Boolean(errors.recommendation)}
              {...register('recommendation')}
            />
            {errors.recommendation?.message ? (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {errors.recommendation.message}
              </p>
            ) : null}
          </div>

          {errors.root?.message ? (
            <div
              className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive"
              role="alert"
            >
              <CircleAlertIcon
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {errors.root.message}
            </div>
          ) : null}

          {!readOnly ? (
            <Button type="submit" disabled={mutation.isPending || (!isDirty && Boolean(evaluation))}>
              {mutation.isPending ? (
                <>
                  <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
                  Menyimpan evaluasi...
                </>
              ) : (
                <>
                  <SaveIcon aria-hidden="true" /> Simpan evaluasi
                </>
              )}
            </Button>
          ) : null}
        </form>
      </CardContent>
    </Card>
  )
}
