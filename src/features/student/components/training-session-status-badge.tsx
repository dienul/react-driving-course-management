import { Badge } from '@/components/ui/badge'
import { statusTones, trainingSessionStatusLabels } from '@/constants/status'
import type { TrainingSessionStatus } from '@/types/common'

const statusVariants = {
  primary: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  muted: 'secondary',
} as const

export function TrainingSessionStatusBadge({
  status,
}: {
  status: TrainingSessionStatus
}) {
  return (
    <Badge variant={statusVariants[statusTones[status] ?? 'muted']}>
      {trainingSessionStatusLabels[status]}
    </Badge>
  )
}
