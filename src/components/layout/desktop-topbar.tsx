import { CalendarDaysIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { LogoutButton } from '@/features/auth/components/logout-button'
import { useAuth } from '@/hooks/use-auth'
import { formatDate } from '@/lib/format'
import { getUserInitials } from '@/lib/navigation'
import type { PortalNavigationConfig } from '@/types/navigation'

interface DesktopTopbarProps {
  configuration: PortalNavigationConfig
  pageTitle: string
}

export function DesktopTopbar({
  configuration,
  pageTitle,
}: DesktopTopbarProps) {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return (
    <header
      aria-label={`Topbar ${configuration.label}`}
      className="sticky top-0 z-20 hidden h-20 items-center justify-between gap-6 border-b border-border/70 bg-background/90 px-8 backdrop-blur-xl lg:flex xl:px-10"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{pageTitle}</p>
        <p className="mt-1 inline-flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
          {formatDate(new Date())}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Badge variant="outline" className="hidden xl:inline-flex">
          {configuration.label}
        </Badge>

        <div className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-sm font-bold text-primary">
          {getUserInitials(user.name)}
        </div>

        <LogoutButton />
      </div>
    </header>
  )
}
