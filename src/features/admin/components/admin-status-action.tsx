import { LoaderCircleIcon, PowerIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { getApiErrorMessage } from '@/lib/api-error'
import type { RecordStatus } from '@/types/common'

interface StatusMutation {
  isPending: boolean
  mutate: (
    status: RecordStatus,
    callbacks: {
      onSuccess: () => void
      onError: (error: Error) => void
    },
  ) => void
}

export function AdminStatusAction({
  status,
  label,
  mutation,
}: {
  status: RecordStatus
  label: string
  mutation: StatusMutation
}) {
  const nextStatus: RecordStatus = status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={mutation.isPending}
      aria-label={`${nextStatus === 'ACTIVE' ? 'Aktifkan' : 'Nonaktifkan'} ${label}`}
      onClick={() => {
        if (mutation.isPending) return
        mutation.mutate(nextStatus, {
          onSuccess: () => {
            toast.success(
              `${label} berhasil ${nextStatus === 'ACTIVE' ? 'diaktifkan' : 'dinonaktifkan'}.`,
            )
          },
          onError: (error) => {
            toast.error(
              getApiErrorMessage(error, `Status ${label} belum dapat diubah.`),
            )
          },
        })
      }}
    >
      {mutation.isPending ? (
        <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
      ) : (
        <PowerIcon aria-hidden="true" />
      )}
      {nextStatus === 'ACTIVE' ? 'Aktifkan' : 'Nonaktifkan'}
    </Button>
  )
}
