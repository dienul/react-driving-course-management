import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

export function PageShell({ className, ...props }: ComponentProps<'main'>) {
  return (
    <main
      className={cn(
        'mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-10 lg:px-12',
        className,
      )}
      {...props}
    />
  )
}
