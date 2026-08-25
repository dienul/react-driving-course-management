import type { LucideIcon } from 'lucide-react'

import type { UserRole } from '@/types/common'

export interface NavigationItem {
  description?: string
  icon: LucideIcon
  label: string
  matchPaths?: readonly string[]
  path: string
  shortLabel?: string
}

export interface NavigationGroup {
  id: string
  items: readonly NavigationItem[]
  label: string
}

export interface PortalNavigationConfig {
  desktopGroups: readonly NavigationGroup[]
  label: string
  mobileItems: readonly NavigationItem[]
  profilePath: string
  role: UserRole
}
