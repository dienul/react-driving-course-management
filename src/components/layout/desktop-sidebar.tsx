import {
  CarFrontIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'

import { BrandLogo } from '@/components/shared/brand-logo'
import { getDashboardRoute } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'
import { getUserInitials, isNavigationItemActive } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import type { PortalNavigationConfig } from '@/types/navigation'

interface DesktopSidebarProps {
  configuration: PortalNavigationConfig
  isCollapsed: boolean
  onToggle: () => void
}

export function DesktopSidebar({
  configuration,
  isCollapsed,
  onToggle,
}: DesktopSidebarProps) {
  const location = useLocation()
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return (
    <aside
      aria-label={`Sidebar ${configuration.label}`}
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border/70 bg-surface transition-[width] duration-200 lg:flex',
        isCollapsed ? 'w-24' : 'w-72',
      )}
    >
      <div
        className={cn(
          'flex h-20 shrink-0 items-center border-b border-border/70',
          isCollapsed ? 'justify-center px-3' : 'justify-between px-5',
        )}
      >
        <Link
          to={getDashboardRoute(user.role)}
          aria-label="Kembali ke dashboard"
          className="rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          {isCollapsed ? (
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <CarFrontIcon className="size-6" aria-hidden="true" />
            </div>
          ) : (
            <BrandLogo />
          )}
        </Link>

        {!isCollapsed ? (
          <button
            type="button"
            aria-label="Perkecil sidebar"
            title="Perkecil sidebar"
            className="flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            onClick={onToggle}
          >
            <PanelLeftCloseIcon className="size-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {isCollapsed ? (
        <button
          type="button"
          aria-label="Perluas sidebar"
          title="Perluas sidebar"
          className="mx-auto mt-4 flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={onToggle}
        >
          <PanelLeftOpenIcon className="size-5" aria-hidden="true" />
        </button>
      ) : null}

      <nav
        aria-label={`Navigasi desktop ${configuration.label}`}
        className={cn(
          'min-h-0 flex-1 space-y-7 overflow-y-auto py-6',
          isCollapsed ? 'px-3' : 'px-4',
        )}
      >
        {configuration.desktopGroups.map((group) => (
          <section key={group.id} aria-label={group.label}>
            {isCollapsed ? (
              <span className="sr-only">{group.label}</span>
            ) : (
              <h2 className="mb-2 px-3 text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
                {group.label}
              </h2>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = isNavigationItemActive(location.pathname, item)

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={isCollapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors',
                      isCollapsed && 'justify-center px-0',
                      isActive
                        ? 'bg-secondary text-primary'
                        : 'text-muted-foreground hover:bg-muted/75 hover:text-foreground',
                    )}
                  >
                    <Icon
                      className={cn(
                        'size-5 shrink-0',
                        isActive && 'text-primary',
                      )}
                      aria-hidden="true"
                    />
                    <span className={cn(isCollapsed && 'sr-only')}>
                      {item.label}
                    </span>
                  </NavLink>
                )
              })}
            </div>
          </section>
        ))}
      </nav>

      <Link
        to={configuration.profilePath}
        className={cn(
          'border-t border-border/70 transition-colors hover:bg-muted/60',
          isCollapsed ? 'p-4' : 'p-5',
        )}
      >
        <div className={cn('flex items-center gap-3', isCollapsed && 'justify-center')}>
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-sm font-bold text-primary">
            {getUserInitials(user.name)}
          </div>

          {!isCollapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {configuration.label}
              </p>
            </div>
          ) : (
            <span className="sr-only">Buka profil {user.name}</span>
          )}
        </div>
      </Link>
    </aside>
  )
}
