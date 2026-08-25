import { motion, useReducedMotion } from 'motion/react'
import { Link, useLocation } from 'react-router'

import { isNavigationItemActive } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import type { PortalNavigationConfig } from '@/types/navigation'

interface MobileBottomNavigationProps {
  configuration: PortalNavigationConfig
}

export function MobileBottomNavigation({
  configuration,
}: MobileBottomNavigationProps) {
  const location = useLocation()
  const shouldReduceMotion = useReducedMotion()

  return (
    <nav
      aria-label={`Navigasi mobile ${configuration.label}`}
      className="mobile-navigation-safe-area fixed inset-x-0 bottom-0 z-40 border-t border-border/75 bg-surface/95 px-2 pt-2 backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-5 gap-1">
        {configuration.mobileItems.map((item) => {
          const Icon = item.icon
          const isActive = isNavigationItemActive(location.pathname, item)

          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-center transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {isActive ? (
                <motion.span
                  layoutId={
                    shouldReduceMotion
                      ? undefined
                      : `${configuration.role}-mobile-navigation-indicator`
                  }
                  className="absolute inset-x-1 top-0 h-8 rounded-xl bg-secondary"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.22, ease: 'easeOut' }
                  }
                  aria-hidden="true"
                />
              ) : null}

              <Icon className="relative size-5 shrink-0" aria-hidden="true" />

              <span className="relative w-full truncate text-[10px] leading-4 font-semibold">
                {item.shortLabel ?? item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
