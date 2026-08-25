import { Link } from 'react-router'

import { BrandLogo } from '@/components/shared/brand-logo'
import { getDashboardRoute } from '@/constants/routes'
import { LogoutButton } from '@/features/auth/components/logout-button'
import { useAuth } from '@/hooks/use-auth'
import { getUserInitials } from '@/lib/navigation'
import type { PortalNavigationConfig } from '@/types/navigation'

interface MobileHeaderProps {
  configuration: PortalNavigationConfig
  pageTitle: string
}

export function MobileHeader({ configuration, pageTitle }: MobileHeaderProps) {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return (
    <header
      aria-label={`Header mobile ${configuration.label}`}
      className="sticky top-0 z-30 border-b border-border/65 bg-background/95 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl md:px-7 lg:hidden"
    >
      <div className="flex min-h-12 items-center justify-between gap-3">
        <Link
          to={getDashboardRoute(user.role)}
          className="min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          aria-label="Kembali ke dashboard"
        >
          <BrandLogo />
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <Link
            to={configuration.profilePath}
            aria-label={`Buka profil ${user.name}`}
            className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-sm font-bold text-primary"
          >
            {getUserInitials(user.name)}
          </Link>
          <LogoutButton
            variant="ghost"
            showLabel={false}
            className="size-11 min-h-11 px-0"
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="truncate text-sm font-bold">{pageTitle}</p>
        <p className="shrink-0 text-xs text-muted-foreground">
          {configuration.label}
        </p>
      </div>
    </header>
  )
}
