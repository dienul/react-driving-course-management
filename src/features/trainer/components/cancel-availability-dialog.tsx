import { CircleAlertIcon, LoaderCircleIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { useCancelTrainerAvailability } from '@/features/trainer/hooks/use-trainer'
import type { TrainerAvailability } from '@/features/trainer/types/trainer'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function CancelAvailabilityDialog({
  open,
  onOpenChange,
  availability,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  availability: TrainerAvailability
}) {
  const mutation = useCancelTrainerAvailability(availability.id)
  const [error, setError] = useState<string>()

  function close(nextOpen: boolean) {
    if (mutation.isPending) return
    if (!nextOpen) setError(undefined)
    onOpenChange(nextOpen)
  }

  function handleConfirm() {
    if (mutation.isPending) return
    setError(undefined)
    mutation.mutate(undefined, {
      onSuccess: () => {
        toast.success('Jadwal ketersediaan berhasil dibatalkan.')
        onOpenChange(false)
      },
      onError: (reason) => {
        setError(
          getApiErrorMessage(
            reason,
            'Jadwal belum dapat dibatalkan. Pastikan tidak ada sesi aktif.',
          ),
        )
      },
    })
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={close}
      title="Batalkan ketersediaan?"
      description="Jadwal yang dibatalkan tidak dapat digunakan siswa untuk booking latihan."
    >
      <div className="rounded-2xl bg-muted/50 p-4">
        <p className="text-sm font-bold">{formatDate(availability.available_date)}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatTime(availability.start_time)}–
          {formatTime(availability.end_time)} WIB
        </p>
      </div>
      {error ? (
        <div className="mt-4 flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive" role="alert">
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ) : null}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => close(false)}>
          Kembali
        </Button>
        <Button
          type="button"
          variant="destructive"
          data-dialog-initial-focus
          disabled={mutation.isPending}
          onClick={handleConfirm}
        >
          {mutation.isPending ? (
            <><LoaderCircleIcon className="animate-spin" aria-hidden="true" /> Membatalkan...</>
          ) : 'Batalkan jadwal'}
        </Button>
      </div>
    </ResponsiveDialog>
  )
}
