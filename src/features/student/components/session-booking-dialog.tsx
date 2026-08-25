import {
  CalendarDaysIcon,
  CircleAlertIcon,
  Clock3Icon,
  LoaderCircleIcon,
  UserRoundIcon,
} from 'lucide-react'

import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import type { ScheduleSelection } from '@/features/student/types/schedule'
import { formatDate, formatTime } from '@/lib/format'

interface SessionBookingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selection: ScheduleSelection | null
  mode: 'booking' | 'reschedule'
  onConfirm: () => void
  isPending: boolean
  error?: string
}

export function SessionBookingDialog({
  open,
  onOpenChange,
  selection,
  mode,
  onConfirm,
  isPending,
  error,
}: SessionBookingDialogProps) {
  if (!selection) return null

  const isReschedule = mode === 'reschedule'

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) onOpenChange(nextOpen)
      }}
      title={isReschedule ? 'Konfirmasi perubahan jadwal' : 'Konfirmasi booking jadwal'}
      description="Periksa kembali trainer, tanggal, dan jam latihan yang Anda pilih."
    >
      <div className="space-y-4 rounded-2xl bg-muted/55 p-4">
        {[
          {
            icon: CalendarDaysIcon,
            label: 'Tanggal latihan',
            value: formatDate(selection.available_date),
          },
          {
            icon: UserRoundIcon,
            label: 'Trainer',
            value: selection.trainer.name,
          },
          {
            icon: Clock3Icon,
            label: 'Waktu latihan',
            value: `${formatTime(selection.slot.start_time)}–${formatTime(selection.slot.end_time)} WIB`,
          },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-sm font-semibold">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
        >
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onOpenChange(false)}
        >
          Periksa kembali
        </Button>
        <Button
          type="button"
          data-dialog-initial-focus
          disabled={isPending}
          onClick={onConfirm}
        >
          {isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
              Memproses...
            </>
          ) : isReschedule ? (
            'Ubah jadwal'
          ) : (
            'Konfirmasi booking'
          )}
        </Button>
      </div>
    </ResponsiveDialog>
  )
}
