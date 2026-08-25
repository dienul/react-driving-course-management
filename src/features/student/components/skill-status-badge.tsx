import { Badge } from '@/components/ui/badge'
import { skillStatusLabels, statusTones } from '@/constants/status'
import type { SkillStatus } from '@/types/common'

const toneVariants = {
  primary: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  muted: 'secondary',
} as const

export function SkillStatusBadge({ status }: { status: SkillStatus }) {
  return (
    <Badge variant={toneVariants[statusTones[status] ?? 'muted']}>
      {skillStatusLabels[status]}
    </Badge>
  )
}
