import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeftIcon,
  CalendarClockIcon,
  CheckIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  UserRoundIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  adminRoutes,
  getAdminTrainingSessionRoute,
} from '@/constants/routes'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminEmptyState,
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminTrainers } from '@/features/admin/hooks/use-admin'
import {
  useAdminAvailabilities,
  useAdminTrainingSession,
  useAdminTrainingSessions,
  useRescheduleAdminTrainingSession,
} from '@/features/admin/hooks/use-admin-operations'
import {
  type AdminRescheduleFormValues,
  adminRescheduleSchema,
} from '@/features/admin/schemas/admin-operations-schemas'
import type { TrainingSession } from '@/features/student/types/student'
import type { TrainerAvailability } from '@/features/trainer/types/trainer'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { formatDate, formatTime } from '@/lib/format'

interface AvailableSlot {
  availability: TrainerAvailability
  startTime: string
  endTime: string
}

function buildSlots(
  availabilities: TrainerAvailability[],
  sessions: TrainingSession[],
) {
  const slots: AvailableSlot[] = []

  for (const availability of availabilities) {
    if (availability.status !== 'PUBLISHED') continue
    const start = Number(availability.start_time.slice(0, 2))
    const end = Number(availability.end_time.slice(0, 2))
    for (let hour = start; hour + 2 <= end; hour += 1) {
      const startTime = `${String(hour).padStart(2, '0')}:00`
      const endTime = `${String(hour + 2).padStart(2, '0')}:00`
      const occupied = sessions.some(
        (session) =>
          session.trainer_id === availability.trainer_id &&
          session.scheduled_date === availability.available_date &&
          ['SCHEDULED', 'IN_PROGRESS'].includes(session.status) &&
          session.start_time < endTime &&
          session.end_time > startTime,
      )
      if (!occupied) slots.push({ availability, startTime, endTime })
    }
  }

  return slots.sort((left, right) =>
    `${left.availability.available_date} ${left.startTime}`.localeCompare(
      `${right.availability.available_date} ${right.startTime}`,
    ),
  )
}

export function AdminRescheduleSessionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const sessionId =
    Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const sessionQuery = useAdminTrainingSession(sessionId)
  const availabilitiesQuery = useAdminAvailabilities()
  const sessionsQuery = useAdminTrainingSessions()
  const trainersQuery = useAdminTrainers()
  const mutation = useRescheduleAdminTrainingSession(sessionId ?? 0)
  const [date, setDate] = useState('')
  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    setError,
    setValue,
    watch,
  } = useForm<AdminRescheduleFormValues>({
    resolver: zodResolver(adminRescheduleSchema),
    defaultValues: { trainer_availability_id: 0, start_time: '' },
  })
  const selectedAvailability = watch('trainer_availability_id')
  const selectedStart = watch('start_time')
  const trainerNames = useMemo(
    () => new Map((trainersQuery.data ?? []).map((item) => [item.user.id, item.user.name])),
    [trainersQuery.data],
  )
  const slots = useMemo(
    () => buildSlots(availabilitiesQuery.data ?? [], sessionsQuery.data ?? []),
    [availabilitiesQuery.data, sessionsQuery.data],
  )

  if (!sessionId) {
    return (
      <AdminErrorState
        message="Sesi latihan yang akan dijadwalkan ulang tidak ditemukan."
        retry={() => void navigate(adminRoutes.trainingSessions)}
      />
    )
  }
  const queries = [sessionQuery, availabilitiesQuery, sessionsQuery, trainersQuery]
  if (queries.some((query) => query.isPending)) return <AdminPageSkeleton rows={4} />
  const failure = queries.find((query) => query.isError)
  if (failure) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Pilihan jadwal baru belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const session = sessionQuery.data!
  if (session.status !== 'SCHEDULED') {
    return (
      <AdminErrorState
        message="Hanya sesi berstatus terjadwal yang dapat dijadwalkan ulang."
        retry={() => void navigate(getAdminTrainingSessionRoute(session.id))}
      />
    )
  }

  const availableSlots = date
    ? slots.filter((slot) => slot.availability.available_date === date)
    : slots
  const submit = handleSubmit((values) => {
    if (mutation.isPending) return
    clearErrors('root')
    mutation.mutate(values, {
      onSuccess: (replacement) => {
        toast.success('Sesi latihan berhasil dijadwalkan ulang.')
        void navigate(getAdminTrainingSessionRoute(replacement.id))
      },
      onError: (error) => {
        setError('root', {
          message: getApiErrorMessage(error, 'Sesi belum dapat dijadwalkan ulang.'),
        })
      },
    })
  })

  return (
    <PageTransition className="mx-auto max-w-5xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={getAdminTrainingSessionRoute(session.id)}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke detail sesi
        </Link>
      </Button>
      <AdminPageHeader
        eyebrow="Perubahan jadwal operasional"
        title="Jadwalkan ulang sesi latihan"
        description="Pilih availability yang sudah dipublikasikan dan slot latihan dua jam yang belum terisi."
      />
      <Card className="mt-7 gap-0">
        <CardContent>
          <p className="text-xs font-semibold text-muted-foreground">Jadwal saat ini</p>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold">
            <CalendarClockIcon className="size-4 text-primary" aria-hidden="true" />
            {formatDate(session.scheduled_date)} · {formatTime(session.start_time)}–
            {formatTime(session.end_time)} WIB
          </p>
        </CardContent>
      </Card>

      <form className="mt-6 space-y-5" onSubmit={submit} noValidate>
        <div className="max-w-xs">
          <label htmlFor="admin-reschedule-date" className="text-sm font-semibold">
            Filter tanggal jadwal
          </label>
          <Input
            id="admin-reschedule-date"
            className="mt-2"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>

        {availableSlots.length ? (
          <div className="grid gap-3 sm:grid-cols-2" aria-label="Pilihan slot jadwal trainer">
            {availableSlots.map((slot) => {
              const active =
                selectedAvailability === slot.availability.id &&
                selectedStart === slot.startTime
              const name =
                trainerNames.get(slot.availability.trainer_id) ??
                `Trainer #${slot.availability.trainer_id}`

              return (
                <button
                  key={`${slot.availability.id}-${slot.startTime}`}
                  type="button"
                  aria-label={`Pilih jadwal ${name} ${slot.availability.available_date} ${slot.startTime}`}
                  aria-pressed={active}
                  className={cn(
                    'rounded-2xl border bg-surface p-4 text-left transition-colors',
                    active ? 'border-primary ring-2 ring-primary/15' : 'hover:border-primary/40',
                  )}
                  onClick={() => {
                    setValue('trainer_availability_id', slot.availability.id, {
                      shouldValidate: true,
                    })
                    setValue('start_time', slot.startTime, { shouldValidate: true })
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="flex items-center gap-2 text-sm font-bold">
                      <UserRoundIcon className="size-4 text-primary" aria-hidden="true" />
                      {name}
                    </p>
                    {active ? <CheckIcon className="size-4 text-primary" aria-hidden="true" /> : null}
                  </div>
                  <p className="mt-3 text-sm">{formatDate(slot.availability.available_date)}</p>
                  <p className="mt-1 text-sm font-semibold text-primary">
                    {formatTime(slot.startTime)}–{formatTime(slot.endTime)} WIB
                  </p>
                </button>
              )
            })}
          </div>
        ) : (
          <AdminEmptyState
            title="Belum ada slot trainer tersedia"
            description="Publikasikan jadwal trainer atau pilih tanggal lain yang masih memiliki slot kosong."
          />
        )}

        {errors.trainer_availability_id?.message || errors.start_time?.message ? (
          <p className="text-sm text-destructive" role="alert">
            {errors.trainer_availability_id?.message ?? errors.start_time?.message}
          </p>
        ) : null}
        {errors.root?.message ? (
          <div className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive" role="alert">
            <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        ) : null}

        <div className="grid gap-3 sm:flex sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={mutation.isPending}
            onClick={() => void navigate(getAdminTrainingSessionRoute(session.id))}
          >
            Batal
          </Button>
          <Button type="submit" disabled={mutation.isPending || !availableSlots.length}>
            {mutation.isPending ? (
              <><LoaderCircleIcon className="animate-spin" aria-hidden="true" /> Menyimpan...</>
            ) : (
              <><CalendarClockIcon aria-hidden="true" /> Simpan jadwal baru</>
            )}
          </Button>
        </div>
      </form>
    </PageTransition>
  )
}
