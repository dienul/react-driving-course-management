import { Badge } from '@/components/ui/badge'
import {
  availabilityStatusLabels,
  statusTones,
  trainingSessionStatusLabels,
} from '@/constants/status'
import type { AvailabilityStatus, TrainingSessionStatus } from '@/types/common'

const toneVariants = {
  primary: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  muted: 'secondary',
} as const

export function TrainerAvailabilityStatusBadge({
  status,
}: {
  status: AvailabilityStatus
}) {
  return (
    <Badge variant={toneVariants[statusTones[status] ?? 'muted']}>
      {availabilityStatusLabels[status]}
    </Badge>
  )
}

export function TrainerSessionStatusBadge({
  status,
}: {
  status: TrainingSessionStatus
}) {
  return (
    <Badge variant={toneVariants[statusTones[status] ?? 'muted']}>
      {trainingSessionStatusLabels[status]}
    </Badge>
  )
}
