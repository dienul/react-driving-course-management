import { CircleAlertIcon, InboxIcon, RefreshCwIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
  icon?: LucideIcon
}

export function StudentEmptyState({
  title,
  description,
  action,
  icon: Icon = InboxIcon,
}: EmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center px-5 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-lg font-bold">{title}</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {description}
        </p>
        {action ? <div className="mt-6">{action}</div> : null}
      </CardContent>
    </Card>
  )
}

export function StudentErrorState({
  message,
  retry,
}: {
  message: string
  retry: () => void
}) {
  return (
    <Card role="alert" className="border-destructive/20 bg-destructive/5">
      <CardContent className="flex flex-col items-center px-5 py-10 text-center">
        <CircleAlertIcon className="size-8 text-destructive" aria-hidden="true" />
        <h2 className="mt-4 font-bold">Data belum dapat dimuat</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {message}
        </p>
        <Button className="mt-5" variant="outline" onClick={retry}>
          <RefreshCwIcon aria-hidden="true" /> Coba lagi
        </Button>
      </CardContent>
    </Card>
  )
}

export function StudentPageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div aria-label="Memuat data siswa" aria-busy="true" aria-live="polite" role="status">
      <Skeleton className="h-7 w-44" />
      <Skeleton className="mt-3 h-4 w-full max-w-md" />
      <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <Skeleton key={index} className="h-52 rounded-2xl" />
        ))}
      </div>
      <span className="sr-only">Sedang memuat data.</span>
    </div>
  )
}
