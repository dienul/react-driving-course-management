import { CalendarX2Icon, CircleAlertIcon, RefreshCwIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function TrainerPageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Memuat data trainer" aria-busy="true" aria-live="polite">
      <Skeleton className="h-7 w-44" />
      <Skeleton className="mt-3 h-4 w-full max-w-md" />
      <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <Skeleton key={index} className="h-48 rounded-2xl" />
        ))}
      </div>
      <span className="sr-only">Sedang memuat data trainer.</span>
    </div>
  )
}

export function TrainerErrorState({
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

export function TrainerEmptyState({
  title,
  description,
  action,
  icon: Icon = CalendarX2Icon,
}: {
  title: string
  description: string
  action?: ReactNode
  icon?: LucideIcon
}) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center px-5 py-11 text-center">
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
