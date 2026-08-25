import { Badge } from '@/components/ui/badge'
import {
  availabilityStatusLabels,
  enrollmentStatusLabels,
  statusTones,
  trainingSessionStatusLabels,
} from '@/constants/status'
import type {
  AvailabilityStatus,
  EnrollmentStatus,
  TrainingSessionStatus,
} from '@/types/common'

type OperationStatus = AvailabilityStatus | EnrollmentStatus | TrainingSessionStatus

const toneVariants = {
  primary: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  muted: 'secondary',
} as const

const labels: Record<OperationStatus, string> = {
  ...availabilityStatusLabels,
  ...enrollmentStatusLabels,
  ...trainingSessionStatusLabels,
}

export function AdminOperationsStatusBadge({
  status,
}: {
  status: OperationStatus
}) {
  return (
    <Badge variant={toneVariants[statusTones[status] ?? 'muted']}>
      {labels[status]}
    </Badge>
  )
}
