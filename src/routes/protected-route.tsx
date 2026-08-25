import { Navigate, Outlet, useLocation } from 'react-router'

import { AppLoadingScreen } from '@/components/shared/app-loading-screen'
import { publicRoutes } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <AppLoadingScreen />
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={publicRoutes.login}
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    )
  }

  return <Outlet />
}
