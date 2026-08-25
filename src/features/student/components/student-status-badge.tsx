import { Badge } from '@/components/ui/badge'
import {
  enrollmentStatusLabels,
  paymentStatusLabels,
  statusTones,
} from '@/constants/status'
import type { EnrollmentStatus, PaymentStatus } from '@/types/common'

const toneVariants = {
  primary: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  muted: 'secondary',
} as const

export function EnrollmentStatusBadge({ status }: { status: EnrollmentStatus }) {
  return (
    <Badge variant={toneVariants[statusTones[status] ?? 'muted']}>
      {enrollmentStatusLabels[status]}
    </Badge>
  )
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant={toneVariants[statusTones[status] ?? 'muted']}>
      {paymentStatusLabels[status]}
    </Badge>
  )
}
