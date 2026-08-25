import 'react-day-picker/style.css'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  CalendarDaysIcon,
  CircleAlertIcon,
  Clock3Icon,
  LoaderCircleIcon,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { DayPicker } from 'react-day-picker'
import { id } from 'react-day-picker/locale'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  formatTrainerDate,
  nextTrainerWorkingDate,
  parseTrainerDate,
} from '@/features/trainer/lib/trainer-date'
import {
  type TrainerAvailabilityFormValues,
  trainerAvailabilitySchema,
} from '@/features/trainer/schemas/availability-schemas'
import type { TrainerAvailability } from '@/features/trainer/types/trainer'
import { formatDate, formatTime } from '@/lib/format'

interface AvailabilityFormProps {
  availability?: TrainerAvailability
  isPending: boolean
  error?: string
  onSubmit: (values: TrainerAvailabilityFormValues) => void
  onCancel: () => void
}

const hourOptions = Array.from({ length: 10 }, (_, index) =>
  `${String(index + 8).padStart(2, '0')}:00`,
)

export function AvailabilityForm({
  availability,
  isPending,
  error,
  onSubmit,
  onCancel,
}: AvailabilityFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setValue,
    watch,
  } = useForm<TrainerAvailabilityFormValues>({
    resolver: zodResolver(trainerAvailabilitySchema),
    defaultValues: {
      available_date:
        availability?.available_date ?? formatTrainerDate(nextTrainerWorkingDate()),
      start_time: availability?.start_time ?? '08:00',
      end_time: availability?.end_time ?? '10:00',
    },
  })
  const selectedDate = watch('available_date')
  const startTime = watch('start_time')
  const endTime = watch('end_time')
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="grid gap-5 xl:grid-cols-[21rem_minmax(0,1fr)]">
        <Card className="h-fit gap-0">
          <CardContent className="px-4 sm:px-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <CalendarDaysIcon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold">Pilih hari mengajar</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Hari kerja Senin–Jumat.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-center overflow-x-auto">
              <DayPicker
                mode="single"
                locale={id}
                weekStartsOn={1}
                selected={parseTrainerDate(selectedDate)}
                disabled={[{ dayOfWeek: [0, 6] }, { before: today }]}
                onSelect={(date) => {
                  if (date) {
                    setValue('available_date', formatTrainerDate(date), {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                }}
                className="[--rdp-accent-background-color:var(--secondary)] [--rdp-accent-color:var(--primary)] [--rdp-day-height:2.35rem] [--rdp-day-width:2.35rem] [--rdp-day_button-height:2.2rem] [--rdp-day_button-width:2.2rem] sm:[--rdp-day-height:2.55rem] sm:[--rdp-day-width:2.55rem]"
              />
            </div>
            {errors.available_date?.message ? (
              <p className="mt-3 text-sm text-destructive" role="alert">
                {errors.available_date.message}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card className="gap-0">
          <CardContent>
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <Clock3Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold">Jam ketersediaan</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pilih jam bulat antara 08.00–17.00.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="trainer-availability-start" className="text-sm font-semibold">
                  Jam mulai
                </label>
                <select
                  id="trainer-availability-start"
                  disabled={isPending}
                  aria-invalid={Boolean(errors.start_time)}
                  className="mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/25"
                  {...register('start_time')}
                >
                  {hourOptions.slice(0, -1).map((hour) => (
                    <option key={hour} value={hour}>{formatTime(hour)}</option>
                  ))}
                </select>
                {errors.start_time?.message ? (
                  <p className="mt-2 text-sm text-destructive" role="alert">
                    {errors.start_time.message}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="trainer-availability-end" className="text-sm font-semibold">
                  Jam selesai
                </label>
                <select
                  id="trainer-availability-end"
                  disabled={isPending}
                  aria-invalid={Boolean(errors.end_time)}
                  className="mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/25"
                  {...register('end_time')}
                >
                  {hourOptions.slice(1).map((hour) => (
                    <option key={hour} value={hour}>{formatTime(hour)}</option>
                  ))}
                </select>
                {errors.end_time?.message ? (
                  <p className="mt-2 text-sm text-destructive" role="alert">
                    {errors.end_time.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-muted/45 p-4">
              <p className="text-xs font-semibold text-muted-foreground">
                Ringkasan jadwal
              </p>
              <p className="mt-2 text-sm font-bold">
                {formatDate(parseTrainerDate(selectedDate))}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatTime(startTime)}–{formatTime(endTime)} WIB
              </p>
            </div>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Ketersediaan baru menunggu persetujuan admin sebelum ditampilkan kepada siswa.
            </p>
          </CardContent>
        </Card>
      </div>

      {error ? (
        <div className="flex gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      <div className="grid gap-3 sm:flex sm:justify-end">
        <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <><LoaderCircleIcon className="animate-spin" aria-hidden="true" /> Menyimpan...</>
          ) : availability ? 'Simpan perubahan' : 'Buat ketersediaan'}
        </Button>
      </div>
    </form>
  )
}
