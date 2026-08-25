import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, LoaderCircleIcon, StarIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useUpsertStudentReview } from '@/features/student/hooks/use-student-progress'
import {
  type TrainerReviewFormValues,
  trainerReviewSchema,
} from '@/features/student/schemas/review-schemas'
import type { TrainerReview } from '@/features/student/types/progress'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'

interface TrainerReviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sessionId: number
  trainerName: string
  review: TrainerReview | null
}

export function TrainerReviewDialog({
  open,
  onOpenChange,
  sessionId,
  trainerName,
  review,
}: TrainerReviewDialogProps) {
  const mutation = useUpsertStudentReview(sessionId, Boolean(review))
  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
    watch,
  } = useForm<TrainerReviewFormValues>({
    resolver: zodResolver(trainerReviewSchema),
    defaultValues: {
      rating: review?.rating ?? 0,
      feedback: review?.feedback ?? '',
    },
  })
  const selectedRating = watch('rating')

  function handleOpenChange(nextOpen: boolean) {
    if (mutation.isPending) return
    if (!nextOpen) {
      reset({ rating: review?.rating ?? 0, feedback: review?.feedback ?? '' })
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = handleSubmit((values) => {
    if (mutation.isPending) return
    clearErrors('root')
    mutation.mutate(
      { rating: values.rating, feedback: values.feedback || null },
      {
        onSuccess: () => {
          toast.success(
            review ? 'Ulasan trainer berhasil diperbarui.' : 'Ulasan trainer berhasil dikirim.',
          )
          onOpenChange(false)
        },
        onError: (error) => {
          setError('root', {
            message: getApiErrorMessage(
              error,
              'Ulasan belum dapat disimpan. Silakan coba kembali.',
            ),
          })
        },
      },
    )
  })

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={review ? 'Ubah ulasan trainer' : 'Beri ulasan trainer'}
      description={`Bagikan pengalaman latihan Anda bersama ${trainerName}.`}
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        <fieldset>
          <legend className="text-sm font-semibold">Rating trainer</legend>
          <div className="mt-3 flex items-center gap-2" role="group" aria-label="Pilih rating trainer">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                aria-label={`${rating} bintang`}
                aria-pressed={selectedRating === rating}
                disabled={mutation.isPending}
                data-dialog-initial-focus={rating === 1 ? true : undefined}
                className="flex size-11 items-center justify-center rounded-xl transition-colors hover:bg-warning/10 disabled:opacity-50"
                onClick={() =>
                  setValue('rating', rating, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <StarIcon
                  className={cn(
                    'size-7 transition-colors',
                    rating <= selectedRating
                      ? 'fill-warning text-warning'
                      : 'text-border',
                  )}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
          {errors.rating?.message ? (
            <p className="mt-2 text-sm text-destructive" role="alert">
              {errors.rating.message}
            </p>
          ) : null}
        </fieldset>

        <div>
          <label htmlFor="trainer-review-feedback" className="text-sm font-semibold">
            Ceritakan pengalaman Anda <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <Textarea
            id="trainer-review-feedback"
            className="mt-2"
            maxLength={2000}
            disabled={mutation.isPending}
            placeholder="Contoh: Trainer sabar dan instruksinya mudah dipahami."
            aria-invalid={Boolean(errors.feedback)}
            {...register('feedback')}
          />
          {errors.feedback?.message ? (
            <p className="mt-2 text-sm text-destructive" role="alert">
              {errors.feedback.message}
            </p>
          ) : null}
        </div>

        {errors.root?.message ? (
          <div className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive" role="alert">
            <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => handleOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <><LoaderCircleIcon className="animate-spin" aria-hidden="true" /> Menyimpan...</>
            ) : review ? 'Simpan perubahan' : 'Kirim ulasan'}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
