import type { NavigationItem, PortalNavigationConfig } from '@/types/navigation'

export function isNavigationItemActive(
  pathname: string,
  item: Pick<NavigationItem, 'matchPaths' | 'path'>,
) {
  const matchedPaths = [item.path, ...(item.matchPaths ?? [])]

  return matchedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )
}

export function getCurrentNavigationItem(
  pathname: string,
  configuration: PortalNavigationConfig,
) {
  const desktopItems = configuration.desktopGroups.flatMap(
    (group) => group.items,
  )
  const allItems = [...desktopItems, ...configuration.mobileItems]

  return (
    allItems.find((item) => item.path === pathname) ??
    allItems.find((item) => isNavigationItemActive(pathname, item))
  )
}

export function getUserInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
