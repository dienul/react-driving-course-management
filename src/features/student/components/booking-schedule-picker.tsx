import 'react-day-picker/style.css'

import {
  CalendarDaysIcon,
  CheckIcon,
  Clock3Icon,
  LoaderCircleIcon,
  UserRoundCheckIcon,
  UserRoundIcon,
} from 'lucide-react'
import { useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { id } from 'react-day-picker/locale'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type {
  ScheduleSelection,
  StudentSchedule,
} from '@/features/student/types/schedule'
import { parseScheduleDate } from '@/features/student/lib/schedule-date'
import { formatDate, formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'

interface BookingSchedulePickerProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  selection: ScheduleSelection | null
  onSelect: (selection: ScheduleSelection) => void
  schedules: StudentSchedule[]
  availableDates: string[]
  isLoading: boolean
  error?: string
  onRetry: () => void
}

export function BookingSchedulePicker({
  selectedDate,
  onDateSelect,
  selection,
  onSelect,
  schedules,
  availableDates,
  isLoading,
  error,
  onRetry,
}: BookingSchedulePickerProps) {
  const [expandedTrainer, setExpandedTrainer] = useState<number>()
  const trainers = [...new Map(schedules.map((item) => [item.trainer.id, item.trainer])).values()]
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <div className="grid gap-5 xl:grid-cols-[21rem_minmax(0,1fr)]">
      <Card className="h-fit gap-0">
        <CardContent className="px-4 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <CalendarDaysIcon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-bold">Pilih tanggal latihan</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Tersedia pada hari Senin–Jumat.
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-center overflow-x-auto">
            <DayPicker
              mode="single"
              locale={id}
              weekStartsOn={1}
              selected={selectedDate}
              onSelect={(date) => {
                if (date) {
                  setExpandedTrainer(undefined)
                  onDateSelect(date)
                }
              }}
              disabled={[{ dayOfWeek: [0, 6] }, { before: today }]}
              modifiers={{
                available: availableDates.map(parseScheduleDate),
              }}
              modifiersClassNames={{
                available: 'font-extrabold text-primary',
              }}
              className="[--rdp-accent-background-color:var(--secondary)] [--rdp-accent-color:var(--primary)] [--rdp-day-height:2.35rem] [--rdp-day-width:2.35rem] [--rdp-day_button-height:2.2rem] [--rdp-day_button-width:2.2rem] sm:[--rdp-day-height:2.55rem] sm:[--rdp-day-width:2.55rem]"
            />
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
            Ketersediaan trainer dan slot tetap mengikuti data dari server.
          </p>
        </CardContent>
      </Card>

      <Card className="gap-0">
        <CardContent className="px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-bold">Trainer tersedia</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatDate(selectedDate)}
              </p>
            </div>
            {isLoading ? (
              <LoaderCircleIcon
                className="size-5 animate-spin text-primary"
                aria-label="Memuat jadwal trainer"
              />
            ) : null}
          </div>

          {error ? (
            <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
              <p className="text-sm leading-6 text-destructive">{error}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>
                Muat ulang jadwal
              </Button>
            </div>
          ) : !isLoading && trainers.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed p-6 text-center">
              <UserRoundIcon
                className="mx-auto size-7 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold">
                Belum ada trainer untuk tanggal ini
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Pilih hari kerja lainnya untuk melihat jadwal yang tersedia.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {trainers.map((trainer) => {
                const trainerSchedules = schedules.filter(
                  (item) => item.trainer.id === trainer.id,
                )
                const selected =
                  selection?.trainer.id === trainer.id ||
                  expandedTrainer === trainer.id
                const slotCount = trainerSchedules.reduce(
                  (count, item) => count + item.slots.length,
                  0,
                )

                return (
                  <div
                    key={trainer.id}
                    className={cn(
                      'rounded-2xl border p-4 transition-colors',
                      selected ? 'border-primary/45 bg-secondary/30' : 'border-border',
                    )}
                  >
                    <button
                      type="button"
                      className="flex w-full items-center gap-3 rounded-xl text-left"
                      aria-label={`Pilih trainer ${trainer.name}`}
                      onClick={() => setExpandedTrainer(trainer.id)}
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <UserRoundCheckIcon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-bold">{trainer.name}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {slotCount} slot latihan tersedia
                        </span>
                      </span>
                      {selected ? (
                        <CheckIcon className="size-4 text-primary" aria-hidden="true" />
                      ) : null}
                    </button>

                    {selected ? (
                      <div className="mt-4 border-t border-border/70 pt-4">
                        <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                          <Clock3Icon className="size-4" aria-hidden="true" />
                          Pilih slot latihan 2 jam
                        </p>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {trainerSchedules.flatMap((schedule) =>
                            schedule.slots.map((slot) => {
                              const isSelected =
                                selection?.availability_id ===
                                  schedule.availability_id &&
                                selection.slot.start_time === slot.start_time

                              return (
                                <button
                                  key={`${schedule.availability_id}-${slot.start_time}`}
                                  type="button"
                                  aria-pressed={isSelected}
                                  className={cn(
                                    'flex min-h-11 items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-semibold transition-[border-color,background-color,color]',
                                    isSelected
                                      ? 'border-primary bg-primary text-primary-foreground'
                                      : 'border-border bg-surface text-foreground hover:border-primary/45',
                                  )}
                                  onClick={() =>
                                    onSelect({
                                      availability_id: schedule.availability_id,
                                      trainer,
                                      available_date: schedule.available_date,
                                      slot,
                                    })
                                  }
                                >
                                  {isSelected ? (
                                    <CheckIcon className="size-3" aria-hidden="true" />
                                  ) : null}
                                  {formatTime(slot.start_time)}–{formatTime(slot.end_time)}
                                </button>
                              )
                            }),
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
