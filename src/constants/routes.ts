import type { UserRole } from '@/types/common'

export const publicRoutes = {
  home: '/',
  login: '/login',
  register: '/register',
  forbidden: '/403',
  notFound: '/404',
} as const

export const portalRoutes = {
  STUDENT: '/student/dashboard',
  TRAINER: '/trainer/dashboard',
  ADMIN: '/admin/dashboard',
} as const satisfies Record<UserRole, string>

export function getDashboardRoute(role: UserRole) {
  return portalRoutes[role]
}
