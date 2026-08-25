import type { ColumnDef } from '@tanstack/react-table'
import { CalendarClockIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { PageTransition } from '@/components/shared/page-transition'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { trainingSessionStatusLabels } from '@/constants/status'
import { AdminOperationsStatusBadge } from '@/features/admin/components/admin-operations-status-badge'
import { AdminOperationsTable } from '@/features/admin/components/admin-operations-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { AdminSessionActions } from '@/features/admin/components/admin-session-actions'
import { useAdminStudents, useAdminTrainers } from '@/features/admin/hooks/use-admin'
import {
  useAdminEnrollments,
  useAdminTrainingSessions,
} from '@/features/admin/hooks/use-admin-operations'
import type { TrainingSession } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatTime } from '@/lib/format'

export function AdminTrainingSessionsPage() {
  const sessionsQuery = useAdminTrainingSessions()
  const trainersQuery = useAdminTrainers()
  const studentsQuery = useAdminStudents()
  const enrollmentsQuery = useAdminEnrollments()
  const [date, setDate] = useState('')
  const [trainerId, setTrainerId] = useState('ALL')
  const [studentId, setStudentId] = useState('ALL')
  const trainerNames = useMemo(
    () => new Map((trainersQuery.data ?? []).map((item) => [item.user.id, item.user.name])),
    [trainersQuery.data],
  )
  const studentNames = useMemo(
    () => new Map((studentsQuery.data ?? []).map((item) => [item.user.id, item.user.name])),
    [studentsQuery.data],
  )
  const enrollmentStudents = useMemo(
    () => new Map((enrollmentsQuery.data ?? []).map((item) => [item.id, item.student_id])),
    [enrollmentsQuery.data],
  )
  const studentName = (session: TrainingSession) => {
    const id = enrollmentStudents.get(session.enrollment_id)
    return id ? studentNames.get(id) ?? `Siswa #${id}` : `Enrollment #${session.enrollment_id}`
  }
  const columns = useMemo<ColumnDef<TrainingSession>[]>(
    () => [
      {
        id: 'student',
        accessorFn: (session) => {
          const id = enrollmentStudents.get(session.enrollment_id)
          return id ? studentNames.get(id) ?? `Siswa #${id}` : `Enrollment #${session.enrollment_id}`
        },
        header: 'Siswa',
      },
      {
        id: 'trainer',
        accessorFn: (session) =>
          trainerNames.get(session.trainer_id) ?? `Trainer #${session.trainer_id}`,
        header: 'Trainer',
      },
      {
        accessorKey: 'scheduled_date',
        header: 'Tanggal',
        cell: ({ row }) => formatDate(row.original.scheduled_date),
      },
      {
        accessorKey: 'start_time',
        header: 'Jam',
        cell: ({ row }) =>
          `${formatTime(row.original.start_time)}–${formatTime(row.original.end_time)}`,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <AdminOperationsStatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: 'Tindakan',
        enableSorting: false,
        cell: ({ row }) => <AdminSessionActions session={row.original} />,
      },
    ],
    [enrollmentStudents, studentNames, trainerNames],
  )
  const queries = [sessionsQuery, trainersQuery, studentsQuery, enrollmentsQuery]
  if (queries.some((query) => query.isPending)) return <AdminPageSkeleton />
  const failure = queries.find((query) => query.isError)
  if (failure) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Daftar sesi latihan belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const sessions = sessionsQuery.data!.filter((session) => {
    if (date && session.scheduled_date !== date) return false
    if (trainerId !== 'ALL' && session.trainer_id !== Number(trainerId)) return false
    if (
      studentId !== 'ALL' &&
      enrollmentStudents.get(session.enrollment_id) !== Number(studentId)
    ) {
      return false
    }
    return true
  })

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Monitoring operasional"
        title="Sesi latihan"
        description="Pantau jadwal siswa dan trainer, lakukan pembatalan, atau atur ulang sesi."
      />
      <AdminOperationsTable
        data={sessions}
        columns={columns}
        renderCard={(session) => (
          <Card className="gap-0">
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{studentName(session)}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {trainerNames.get(session.trainer_id) ?? `Trainer #${session.trainer_id}`}
                  </p>
                </div>
                <AdminOperationsStatusBadge status={session.status} />
              </div>
              <p className="mt-4 flex items-center gap-2 text-sm">
                <CalendarClockIcon className="size-4 text-primary" aria-hidden="true" />
                {formatDate(session.scheduled_date)} ·{' '}
                {formatTime(session.start_time)}–{formatTime(session.end_time)} WIB
              </p>
              <div className="mt-5 border-t pt-4">
                <AdminSessionActions session={session} />
              </div>
            </CardContent>
          </Card>
        )}
        getStatus={(session) => session.status}
        statusOptions={Object.entries(trainingSessionStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        searchPlaceholder="Cari siswa, trainer, atau tanggal sesi"
        emptyTitle="Belum ada sesi latihan"
        emptyDescription="Sesi yang dipesan siswa akan muncul pada halaman ini."
        filters={
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              type="date"
              value={date}
              aria-label="Filter tanggal sesi"
              onChange={(event) => setDate(event.target.value)}
            />
            <select
              value={trainerId}
              aria-label="Filter trainer sesi"
              className="min-h-12 rounded-xl border border-border bg-surface px-4 text-sm"
              onChange={(event) => setTrainerId(event.target.value)}
            >
              <option value="ALL">Semua trainer</option>
              {(trainersQuery.data ?? []).map((trainer) => (
                <option key={trainer.user.id} value={trainer.user.id}>
                  {trainer.user.name}
                </option>
              ))}
            </select>
            <select
              value={studentId}
              aria-label="Filter siswa sesi"
              className="min-h-12 rounded-xl border border-border bg-surface px-4 text-sm"
              onChange={(event) => setStudentId(event.target.value)}
            >
              <option value="ALL">Semua siswa</option>
              {(studentsQuery.data ?? []).map((student) => (
                <option key={student.user.id} value={student.user.id}>
                  {student.user.name}
                </option>
              ))}
            </select>
          </div>
        }
      />
    </PageTransition>
  )
}
