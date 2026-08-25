import { LoaderCircleIcon } from 'lucide-react'

import { BrandLogo } from '@/components/shared/brand-logo'
import { Skeleton } from '@/components/ui/skeleton'

export function AppLoadingScreen() {
  return (
    <main
      className="flex min-h-screen items-center justify-center px-5"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="w-full max-w-sm rounded-3xl border border-border/70 bg-surface p-7 shadow-lg shadow-foreground/5 sm:p-9">
        <BrandLogo showDescription />

        <div className="mt-9 space-y-3">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
        </div>

        <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircleIcon
            className="size-4 animate-spin text-primary"
            aria-hidden="true"
          />
          Menyiapkan akun Anda...
        </div>
      </div>
    </main>
  )
}
