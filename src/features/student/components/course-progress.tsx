import { motion, useReducedMotion } from 'motion/react'

import { getEnrollmentProgress } from '@/features/student/lib/student-progress'
import type {
  StudentEnrollment,
  TrainingSession,
} from '@/features/student/types/student'

export function CourseProgress({
  enrollment,
  sessions,
}: {
  enrollment: StudentEnrollment
  sessions: TrainingSession[]
}) {
  const reducedMotion = useReducedMotion()
  const { completedHours, completedSessions, totalSessions, percentage } =
    getEnrollmentProgress(enrollment, sessions)

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold">Progress pembelajaran</span>
        <span className="text-sm font-bold text-primary">{percentage}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Progress pembelajaran"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-secondary"
      >
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={reducedMotion ? false : { width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: reducedMotion ? 0 : 0.55, ease: 'easeOut' }}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {completedSessions} dari {totalSessions} sesi selesai
        </span>
        <span>
          {completedHours} dari {enrollment.total_hours} jam latihan
        </span>
      </div>
    </div>
  )
}
