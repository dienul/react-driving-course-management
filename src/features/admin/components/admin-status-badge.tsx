import { Badge } from '@/components/ui/badge'
import { recordStatusLabels } from '@/constants/status'
import type { RecordStatus } from '@/types/common'

export function AdminStatusBadge({ status }: { status: RecordStatus }) {
  return (
    <Badge variant={status === 'ACTIVE' ? 'success' : 'secondary'}>
      {recordStatusLabels[status]}
    </Badge>
  )
}
