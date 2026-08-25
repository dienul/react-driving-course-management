import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, LoaderCircleIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useCancelTrainingSession } from '@/features/student/hooks/use-student-schedule'
import {
  type SessionCancellationFormValues,
  sessionCancellationSchema,
} from '@/features/student/schemas/schedule-schemas'
import type { TrainingSession } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'

interface CancelSessionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: TrainingSession
  onCancelled?: () => void
}

export function CancelSessionDialog({
  open,
  onOpenChange,
  session,
  onCancelled,
}: CancelSessionDialogProps) {
  const cancellation = useCancelTrainingSession(session.id)
  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<SessionCancellationFormValues>({
    resolver: zodResolver(sessionCancellationSchema),
    defaultValues: { cancellation_reason: '' },
  })

  function handleOpenChange(nextOpen: boolean) {
    if (cancellation.isPending) return
    if (!nextOpen) {
      reset()
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = handleSubmit((values) => {
    if (cancellation.isPending) return
    clearErrors('root')

    cancellation.mutate(values, {
      onSuccess: () => {
        toast.success('Jadwal latihan berhasil dibatalkan.')
        reset()
        onOpenChange(false)
        onCancelled?.()
      },
      onError: (error) => {
        setError('root', {
          message: getApiErrorMessage(
            error,
            'Jadwal belum dapat dibatalkan. Silakan coba kembali.',
          ),
        })
      },
    })
  })

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Batalkan jadwal latihan"
      description={`Sesi ${session.session_number} akan dibatalkan dan slot trainer kembali tersedia.`}
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <div>
          <label
            htmlFor="session-cancellation-reason"
            className="text-sm font-semibold"
          >
            Alasan pembatalan
          </label>
          <Textarea
            id="session-cancellation-reason"
            className="mt-2"
            placeholder="Contoh: Ada keperluan mendadak pada jadwal tersebut."
            maxLength={2000}
            disabled={cancellation.isPending}
            aria-invalid={Boolean(errors.cancellation_reason)}
            aria-describedby={
              errors.cancellation_reason
                ? 'session-cancellation-reason-error'
                : undefined
            }
            data-dialog-initial-focus
            {...register('cancellation_reason')}
          />
          {errors.cancellation_reason?.message ? (
            <p
              id="session-cancellation-reason-error"
              className="mt-2 text-sm text-destructive"
              role="alert"
            >
              {errors.cancellation_reason.message}
            </p>
          ) : null}
        </div>

        {errors.root?.message ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
          >
            <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        ) : null}

        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            disabled={cancellation.isPending}
            onClick={() => handleOpenChange(false)}
          >
            Kembali
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={cancellation.isPending}
          >
            {cancellation.isPending ? (
              <>
                <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
                Membatalkan...
              </>
            ) : (
              'Batalkan jadwal'
            )}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
