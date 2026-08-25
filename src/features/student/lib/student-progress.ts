import type {
  StudentEnrollment,
  TrainingSession,
} from '@/features/student/types/student'

export function getEnrollmentProgress(
  enrollment: StudentEnrollment,
  sessions: TrainingSession[],
) {
  const totalSessions = Math.ceil(enrollment.total_hours / 2)
  const completedSessions = Math.min(
    totalSessions,
    sessions.filter(
      (session) =>
        session.enrollment_id === enrollment.id && session.status === 'COMPLETED',
    ).length,
  )
  const completedHours = Math.min(enrollment.total_hours, completedSessions * 2)
  const percentage = totalSessions
    ? Math.round((completedSessions / totalSessions) * 100)
    : 0

  return { completedHours, completedSessions, totalSessions, percentage }
}
