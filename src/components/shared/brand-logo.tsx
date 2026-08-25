import { CarFrontIcon } from 'lucide-react'

import { APP_DESCRIPTION, APP_NAME } from '@/constants/app'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  className?: string
  showDescription?: boolean
}

export function BrandLogo({
  className,
  showDescription = false,
}: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
        <CarFrontIcon className="size-6" aria-hidden="true" />
      </div>

      <div className="min-w-0">
        <p className="text-base leading-none font-extrabold tracking-tight">
          {APP_NAME}
        </p>

        {showDescription ? (
          <p className="mt-1.5 text-xs text-muted-foreground">
            {APP_DESCRIPTION}
          </p>
        ) : null}
      </div>
    </div>
  )
}
