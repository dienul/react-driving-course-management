import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CirclePlayIcon,
  Clock3Icon,
  GraduationCapIcon,
  LoaderCircleIcon,
  LockKeyholeIcon,
  TargetIcon,
  TrophyIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  getTrainerStudentProgressRoute,
  trainerRoutes,
} from '@/constants/routes'
import { CompleteTrainingDialog } from '@/features/trainer/components/complete-training-dialog'
import { TrainerAssessmentForm } from '@/features/trainer/components/trainer-assessment-form'
import { TrainerEvaluationForm } from '@/features/trainer/components/trainer-evaluation-form'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import {
  TrainerErrorState,
  TrainerPageSkeleton,
} from '@/features/trainer/components/trainer-resource-state'
import { TrainerSessionStatusBadge } from '@/features/trainer/components/trainer-status-badge'
import {
  useStartTrainerSession,
  useTrainerAssessments,
  useTrainerEvaluation,
  useTrainerSession,
  useTrainerStudentProgress,
} from '@/features/trainer/hooks/use-trainer-training'
import { getTrainerCurriculum } from '@/features/trainer/lib/trainer-curriculum'
import type { TrainerTrainingSession } from '@/features/trainer/types/trainer'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate, formatDateTime, formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'

type TrainingTab = 'assessment' | 'evaluation'

function CompletionSuccess({ session }: { session: TrainerTrainingSession }) {
  const startHour = Number(session.start_time.slice(0, 2))
  const endHour = Number(session.end_time.slice(0, 2))
  const hours = Math.max(0, endHour - startHour)

  return (
    <PageTransition className="mx-auto max-w-2xl">
      <Card className="gap-0 overflow-hidden border-success/20">
        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex size-20 items-center justify-center rounded-3xl bg-success/12 text-success">
            <TrophyIcon className="size-10" aria-hidden="true" />
          </span>
          <Badge className="mt-6" variant="success">
            Latihan tersimpan
          </Badge>
          <h1 className="mt-4 text-3xl font-extrabold">Sesi latihan selesai</h1>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
            {hours} jam latihan berhasil dicatat. Penilaian kemampuan dan evaluasi
            siswa sudah tersimpan dengan aman.
          </p>
          <div className="mt-8 grid w-full gap-3 sm:w-auto sm:grid-cols-2">
            <Button asChild>
              <Link to={trainerRoutes.schedule}>
                Kembali ke jadwal <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={getTrainerStudentProgressRoute(session.id)}>
                Lihat progress siswa
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  )
}

function SessionOverview({ session }: { session: TrainerTrainingSession }) {
  return (
    <Card className="mt-7 gap-0">
      <CardContent>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Detail sesi latihan
            </p>
            <h2 className="mt-2 text-xl font-extrabold">
              Pertemuan ke-{session.session_number}
            </h2>
          </div>
          <TrainerSessionStatusBadge status={session.status} />
        </div>

        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: GraduationCapIcon,
              label: 'Pendaftaran siswa',
              value: `Course #${session.enrollment_id}`,
            },
            {
              icon: CalendarDaysIcon,
              label: 'Tanggal latihan',
              value: formatDate(session.scheduled_date),
            },
            {
              icon: Clock3Icon,
              label: 'Jam latihan',
              value: `${formatTime(session.start_time)}–${formatTime(session.end_time)} WIB`,
            },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-2xl bg-muted/50 p-4">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <dt className="mt-3 text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-sm leading-5 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {session.status === 'COMPLETED' && session.actual_completed_at ? (
          <p className="mt-5 flex items-center gap-2 rounded-2xl bg-success/8 p-4 text-sm font-semibold">
            <CircleCheckIcon className="size-5 text-success" aria-hidden="true" />
            Diselesaikan {formatDateTime(session.actual_completed_at)}
          </p>
        ) : null}

        {session.status === 'CANCELLED' && session.cancellation_reason ? (
          <p className="mt-5 rounded-2xl bg-destructive/5 p-4 text-sm text-destructive">
            Alasan pembatalan: {session.cancellation_reason}
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}

function TrainerSessionContent({
  session,
  onCompleted,
}: {
  session: TrainerTrainingSession
  onCompleted: () => void
}) {
  const [activeTab, setActiveTab] = useState<TrainingTab>('assessment')
  const [isCompletionOpen, setIsCompletionOpen] = useState(false)
  const [startError, setStartError] = useState<string>()
  const isTraining = session.status === 'IN_PROGRESS'
  const isCompleted = session.status === 'COMPLETED'
  const shouldLoadResults = isTraining || isCompleted
  const assessmentsQuery = useTrainerAssessments(session.id, shouldLoadResults)
  const evaluationQuery = useTrainerEvaluation(session.id, shouldLoadResults)
  const progressQuery = useTrainerStudentProgress(session.id)
  const startMutation = useStartTrainerSession(session.id)

  if (
    shouldLoadResults &&
    (assessmentsQuery.isPending || evaluationQuery.isPending)
  ) {
    return <TrainerPageSkeleton cards={2} />
  }

  if (
    shouldLoadResults &&
    (assessmentsQuery.isError || evaluationQuery.isError)
  ) {
    const failed = assessmentsQuery.isError ? assessmentsQuery : evaluationQuery
    return (
      <TrainerErrorState
        message={getApiErrorMessage(
          failed.error,
          'Data penilaian sesi latihan belum dapat dimuat.',
        )}
        retry={() => void failed.refetch()}
      />
    )
  }

  const assessments = assessmentsQuery.data ?? []
  const evaluation = evaluationQuery.data ?? null
  const curriculum = getTrainerCurriculum(progressQuery.data, assessments)
  const previousEvaluation = progressQuery.data?.previous_sessions.find(
    (previous) => previous.evaluation,
  )?.evaluation
  const canComplete = assessments.length > 0 && Boolean(evaluation)

  function start() {
    if (startMutation.isPending || session.status !== 'SCHEDULED') return
    setStartError(undefined)
    startMutation.mutate(undefined, {
      onSuccess: () => toast.success('Sesi latihan berhasil dimulai.'),
      onError: (error) => {
        setStartError(
          getApiErrorMessage(error, 'Sesi latihan belum dapat dimulai.'),
        )
      },
    })
  }

  return (
    <>
      <TrainerPageHeader
        eyebrow={isTraining ? 'Mode latihan aktif' : 'Informasi sesi mengajar'}
        title={`Sesi latihan ${session.session_number}`}
        description={
          isTraining
            ? 'Catat kemampuan yang dilatih, evaluasi perkembangan siswa, dan selesaikan sesi.'
            : 'Periksa jadwal latihan, progress siswa, dan rekomendasi trainer sebelumnya.'
        }
      />

      <SessionOverview session={session} />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-secondary/25 p-4">
        <div>
          <p className="text-sm font-bold">Progress latihan siswa</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {progressQuery.isPending
              ? 'Memuat riwayat latihan...'
              : `${progressQuery.data?.previous_sessions.length ?? 0} sesi sebelumnya tersedia`}
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link to={getTrainerStudentProgressRoute(session.id)}>
            Lihat progress <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {previousEvaluation ? (
        <Card className="mt-5 gap-0">
          <CardContent>
            <p className="flex items-center gap-2 text-sm font-bold">
              <TargetIcon className="size-5 text-primary" aria-hidden="true" />
              Rekomendasi latihan sebelumnya
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {previousEvaluation.recommendation}
            </p>
          </CardContent>
        </Card>
      ) : null}

      {isTraining || isCompleted ? (
        <section className="mt-8" aria-label="Penilaian dan evaluasi latihan">
          {isCompleted ? (
            <p className="mb-4 flex items-center gap-2 rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground">
              <LockKeyholeIcon className="size-4 shrink-0" aria-hidden="true" />
              Sesi sudah selesai. Penilaian dan evaluasi hanya dapat dilihat.
            </p>
          ) : null}

          <div
            className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border bg-surface p-1.5"
            role="tablist"
            aria-label="Mode penilaian latihan"
          >
            {[
              { value: 'assessment' as const, label: 'Penilaian' },
              { value: 'evaluation' as const, label: 'Evaluasi' },
            ].map(({ value, label }) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={activeTab === value}
                className={cn(
                  'min-h-11 rounded-xl px-3 text-sm font-bold transition-colors',
                  activeTab === value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted',
                )}
                onClick={() => setActiveTab(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'assessment' ? (
            <TrainerAssessmentForm
              key={`assessments-${session.id}-${isCompleted}`}
              sessionId={session.id}
              curriculum={curriculum}
              assessments={assessments}
              readOnly={isCompleted}
            />
          ) : (
            <TrainerEvaluationForm
              key={`evaluation-${session.id}-${isCompleted}`}
              sessionId={session.id}
              evaluation={evaluation}
              readOnly={isCompleted}
            />
          )}
        </section>
      ) : null}

      {startError ? (
        <p className="mt-5 flex items-center gap-2 text-sm text-destructive" role="alert">
          <CircleAlertIcon className="size-4 shrink-0" aria-hidden="true" />
          {startError}
        </p>
      ) : null}

      {session.status === 'SCHEDULED' ? (
        <div className="fixed inset-x-0 bottom-[calc(5.1rem+env(safe-area-inset-bottom))] z-30 border-t border-border/75 bg-surface/95 px-4 py-3 backdrop-blur-xl lg:static lg:mt-7 lg:border-0 lg:bg-transparent lg:p-0">
          <Button
            className="mx-auto flex w-full max-w-xl lg:mx-0 lg:w-auto"
            disabled={startMutation.isPending}
            onClick={start}
          >
            {startMutation.isPending ? (
              <>
                <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
                Memulai sesi...
              </>
            ) : (
              <>
                <CirclePlayIcon aria-hidden="true" /> Mulai sesi latihan
              </>
            )}
          </Button>
        </div>
      ) : null}

      {isTraining ? (
        <div className="mt-7 rounded-2xl border bg-surface p-4">
          <p className="text-sm font-bold">Selesaikan sesi latihan</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {canComplete
              ? 'Penilaian dan evaluasi sudah tersimpan. Sesi siap diselesaikan.'
              : 'Simpan minimal satu penilaian kemampuan dan evaluasi lengkap terlebih dahulu.'}
          </p>
          <Button
            className="mt-4 w-full sm:w-auto"
            disabled={!canComplete}
            onClick={() => setIsCompletionOpen(true)}
          >
            <CircleCheckIcon aria-hidden="true" /> Selesaikan sesi
          </Button>
        </div>
      ) : null}

      <CompleteTrainingDialog
        open={isCompletionOpen}
        onOpenChange={setIsCompletionOpen}
        onCompleted={onCompleted}
        session={session}
      />
    </>
  )
}

export function TrainerTrainingSessionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const sessionId = Number.isSafeInteger(Number(id)) && Number(id) > 0 ? Number(id) : undefined
  const sessionQuery = useTrainerSession(sessionId)

  if (!sessionId) {
    return (
      <TrainerErrorState
        message="Sesi latihan yang Anda buka tidak ditemukan."
        retry={() => void navigate(trainerRoutes.schedule)}
      />
    )
  }

  if (sessionQuery.isPending) return <TrainerPageSkeleton cards={2} />

  if (sessionQuery.isError) {
    return (
      <TrainerErrorState
        message={getApiErrorMessage(
          sessionQuery.error,
          'Detail sesi latihan belum dapat dimuat.',
        )}
        retry={() => void sessionQuery.refetch()}
      />
    )
  }

  if (showSuccess && sessionQuery.data.status === 'COMPLETED') {
    return <CompletionSuccess session={sessionQuery.data} />
  }

  return (
    <PageTransition className="mx-auto max-w-4xl pb-18 lg:pb-0">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={trainerRoutes.schedule}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke jadwal
        </Link>
      </Button>

      <TrainerSessionContent
        session={sessionQuery.data}
        onCompleted={() => setShowSuccess(true)}
      />
    </PageTransition>
  )
}
