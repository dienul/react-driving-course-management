import { CircleAlertIcon, LoaderCircleIcon, SendIcon, XCircleIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import {
  useCancelAdminAvailability,
  usePublishAdminAvailability,
} from '@/features/admin/hooks/use-admin-operations'
import type { TrainerAvailability } from '@/features/trainer/types/trainer'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function AdminAvailabilityActions({
  availability,
  trainerName,
}: {
  availability: TrainerAvailability
  trainerName: string
}) {
  const [action, setAction] = useState<'publish' | 'cancel'>()
  const [error, setError] = useState<string>()
  const publication = usePublishAdminAvailability(availability.id)
  const cancellation = useCancelAdminAvailability(availability.id)
  const mutation = action === 'publish' ? publication : cancellation

  function close(open: boolean) {
    if (!open && !mutation.isPending) {
      setAction(undefined)
      setError(undefined)
    }
  }

  function confirm() {
    if (mutation.isPending) return
    setError(undefined)
    mutation.mutate(undefined, {
      onSuccess: () => {
        toast.success(
          action === 'publish'
            ? 'Jadwal trainer berhasil dipublikasikan.'
            : 'Jadwal trainer berhasil dibatalkan.',
        )
        setAction(undefined)
      },
      onError: (reason) => {
        setError(
          getApiErrorMessage(reason, 'Status jadwal trainer belum dapat diubah.'),
        )
      },
    })
  }

  if (availability.status === 'CANCELLED') return null

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {availability.status === 'PENDING' ? (
          <Button
            size="sm"
            aria-label={`Publikasikan jadwal ${trainerName} ${availability.available_date}`}
            onClick={() => setAction('publish')}
          >
            <SendIcon aria-hidden="true" /> Publikasikan
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="outline"
          aria-label={`Batalkan jadwal ${trainerName} ${availability.available_date}`}
          onClick={() => setAction('cancel')}
        >
          <XCircleIcon aria-hidden="true" /> Batalkan
        </Button>
      </div>

      <ResponsiveDialog
        open={Boolean(action)}
        onOpenChange={close}
        title={
          action === 'publish'
            ? 'Publikasikan jadwal trainer?'
            : 'Batalkan jadwal trainer?'
        }
        description={
          action === 'publish'
            ? 'Jadwal yang disetujui akan tersedia untuk booking siswa.'
            : 'Jadwal yang dibatalkan tidak dapat digunakan untuk booking.'
        }
      >
        <div className="space-y-5">
          <div className="rounded-2xl bg-muted/50 p-4 text-sm">
            <p className="font-bold">{trainerName}</p>
            <p className="mt-1 text-muted-foreground">
              {formatDate(availability.available_date)} ·{' '}
              {formatTime(availability.start_time)}–
              {formatTime(availability.end_time)} WIB
            </p>
          </div>
          {error ? (
            <div className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive" role="alert">
              <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => close(false)}
            >
              Kembali
            </Button>
            <Button
              variant={action === 'cancel' ? 'destructive' : 'default'}
              disabled={mutation.isPending}
              onClick={confirm}
            >
              {mutation.isPending ? (
                <><LoaderCircleIcon className="animate-spin" aria-hidden="true" /> Memproses...</>
              ) : action === 'publish' ? (
                'Ya, publikasikan'
              ) : (
                'Ya, batalkan'
              )}
            </Button>
          </div>
        </div>
      </ResponsiveDialog>
    </>
  )
}
