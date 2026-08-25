import { CircleAlertIcon, CircleCheckIcon, LoaderCircleIcon } from 'lucide-react'
import { useState } from 'react'

import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { useCompleteTrainerSession } from '@/features/trainer/hooks/use-trainer-training'
import type { TrainerTrainingSession } from '@/features/trainer/types/trainer'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function CompleteTrainingDialog({
  open,
  onOpenChange,
  onCompleted,
  session,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCompleted: () => void
  session: TrainerTrainingSession
}) {
  const mutation = useCompleteTrainerSession(session.id)
  const [error, setError] = useState<string>()

  function close(nextOpen: boolean) {
    if (mutation.isPending) return
    if (!nextOpen) setError(undefined)
    onOpenChange(nextOpen)
  }

  function complete() {
    if (mutation.isPending) return
    setError(undefined)
    mutation.mutate(undefined, {
      onSuccess: () => {
        onOpenChange(false)
        onCompleted()
      },
      onError: (reason) => {
        setError(
          getApiErrorMessage(reason, 'Sesi latihan belum dapat diselesaikan.'),
        )
      },
    })
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={close}
      title="Selesaikan sesi latihan?"
      description="Setelah sesi diselesaikan, penilaian kemampuan dan evaluasi tidak dapat diubah lagi."
    >
      <div className="rounded-2xl bg-muted/55 p-4">
        <p className="text-sm font-bold">Sesi latihan {session.session_number}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {formatDate(session.scheduled_date)} · {formatTime(session.start_time)}–
          {formatTime(session.end_time)} WIB
        </p>
      </div>

      {error ? (
        <div
          className="mt-4 flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive"
          role="alert"
        >
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => close(false)}
        >
          Periksa kembali
        </Button>
        <Button
          type="button"
          data-dialog-initial-focus
          disabled={mutation.isPending}
          onClick={complete}
        >
          {mutation.isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
              Menyelesaikan...
            </>
          ) : (
            <>
              <CircleCheckIcon aria-hidden="true" /> Selesaikan sesi
            </>
          )}
        </Button>
      </div>
    </ResponsiveDialog>
  )
}
