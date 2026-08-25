import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'

import { DesktopSidebar } from '@/components/layout/desktop-sidebar'
import { DesktopTopbar } from '@/components/layout/desktop-topbar'
import { MobileBottomNavigation } from '@/components/layout/mobile-bottom-navigation'
import { MobileHeader } from '@/components/layout/mobile-header'
import { APP_NAME } from '@/constants/app'
import { portalNavigationByRole } from '@/constants/navigation'
import { getCurrentNavigationItem } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types/common'

interface PortalLayoutProps {
  role: UserRole
}

export function PortalLayout({ role }: PortalLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const location = useLocation()
  const configuration = portalNavigationByRole[role]
  const pageTitle =
    getCurrentNavigationItem(location.pathname, configuration)?.label ??
    configuration.label

  useEffect(() => {
    document.title = `${pageTitle} ú ${configuration.label} | ${APP_NAME}`
  }, [configuration.label, pageTitle])

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#konten-utama"
        className="sr-only fixed top-4 left-4 z-70 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-lg focus:not-sr-only focus:outline-2 focus:outline-offset-4 focus:outline-ring"
      >
        Langsung ke konten utama
      </a>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {pageTitle}. {configuration.label}.
      </p>

      <DesktopSidebar
        configuration={configuration}
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((value) => !value)}
      />

      <div
        className={cn(
          'min-h-screen transition-[padding] duration-200',
          isSidebarCollapsed ? 'lg:pl-24' : 'lg:pl-72',
        )}
      >
        <MobileHeader configuration={configuration} pageTitle={pageTitle} />
        <DesktopTopbar configuration={configuration} pageTitle={pageTitle} />

        <main
          id="konten-utama"
          tabIndex={-1}
          aria-label={`Konten ${pageTitle}`}
          className="mx-auto w-full max-w-7xl px-4 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] outline-none md:px-7 md:pt-8 lg:px-8 lg:pt-9 lg:pb-12 xl:px-10"
        >
          <Outlet />
        </main>
      </div>

      <MobileBottomNavigation configuration={configuration} />
    </div>
  )
}
