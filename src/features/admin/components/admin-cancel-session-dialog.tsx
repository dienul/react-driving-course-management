import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, LoaderCircleIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { FormField } from '@/components/shared/form-field'
import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useCancelAdminTrainingSession } from '@/features/admin/hooks/use-admin-operations'
import {
  type AdminCancellationFormValues,
  adminCancellationSchema,
} from '@/features/admin/schemas/admin-operations-schemas'
import type { TrainingSession } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function AdminCancelSessionDialog({
  open,
  onOpenChange,
  session,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: TrainingSession
}) {
  const cancellation = useCancelAdminTrainingSession(session.id)
  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<AdminCancellationFormValues>({
    resolver: zodResolver(adminCancellationSchema),
    defaultValues: { cancellation_reason: '' },
  })

  function close(nextOpen: boolean) {
    if (cancellation.isPending) return
    if (!nextOpen) {
      reset()
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const submit = handleSubmit((values) => {
    if (cancellation.isPending) return
    clearErrors('root')
    cancellation.mutate(values, {
      onSuccess: () => {
        toast.success('Sesi latihan berhasil dibatalkan.')
        reset()
        onOpenChange(false)
      },
      onError: (error) => {
        setError('root', {
          message: getApiErrorMessage(
            error,
            'Sesi latihan belum dapat dibatalkan.',
          ),
        })
      },
    })
  })

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={close}
      title="Batalkan sesi latihan?"
      description="Masukkan alasan pembatalan sebelum mengembalikan slot jadwal trainer."
    >
      <form className="space-y-5" onSubmit={submit} noValidate>
        <div className="rounded-2xl bg-muted/50 p-4 text-sm">
          <p className="font-bold">Sesi #{session.session_number}</p>
          <p className="mt-1 text-muted-foreground">
            {formatDate(session.scheduled_date)} ·{' '}
            {formatTime(session.start_time)}–{formatTime(session.end_time)} WIB
          </p>
        </div>
        <FormField
          id="admin-session-cancellation-reason"
          label="Alasan pembatalan"
          error={errors.cancellation_reason?.message}
        >
          <Textarea
            id="admin-session-cancellation-reason"
            maxLength={2000}
            disabled={cancellation.isPending}
            aria-invalid={Boolean(errors.cancellation_reason)}
            placeholder="Contoh: Jadwal trainer berubah karena kondisi operasional."
            data-dialog-initial-focus
            {...register('cancellation_reason')}
          />
        </FormField>
        {errors.root?.message ? (
          <div className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive" role="alert">
            <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            disabled={cancellation.isPending}
            onClick={() => close(false)}
          >
            Kembali
          </Button>
          <Button type="submit" variant="destructive" disabled={cancellation.isPending}>
            {cancellation.isPending ? (
              <><LoaderCircleIcon className="animate-spin" aria-hidden="true" /> Membatalkan...</>
            ) : (
              'Batalkan sesi'
            )}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
