import { Navigate, Outlet, useLocation } from 'react-router'

import { AppLoadingScreen } from '@/components/shared/app-loading-screen'
import { publicRoutes } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'
import type { UserRole } from '@/types/common'

interface RoleRouteProps {
  allowedRoles: UserRole[]
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <AppLoadingScreen />
  }

  if (!user) {
    return (
      <Navigate
        to={publicRoutes.login}
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={publicRoutes.forbidden}
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  return <Outlet />
}
