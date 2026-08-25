import { useState } from 'react'
import { Outlet, useLocation } from 'react-router'

import { DesktopSidebar } from '@/components/layout/desktop-sidebar'
import { DesktopTopbar } from '@/components/layout/desktop-topbar'
import { MobileBottomNavigation } from '@/components/layout/mobile-bottom-navigation'
import { MobileHeader } from '@/components/layout/mobile-header'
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

  return (
    <div className="min-h-screen bg-background">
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

        <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:px-7 md:pt-8 lg:px-8 lg:pt-9 lg:pb-12 xl:px-10">
          <Outlet />
        </main>
      </div>

      <MobileBottomNavigation configuration={configuration} />
    </div>
  )
}
