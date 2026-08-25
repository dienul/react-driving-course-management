import { Navigate, Outlet } from 'react-router'

import { AppLoadingScreen } from '@/components/shared/app-loading-screen'
import { getDashboardRoute } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'

export function GuestRoute() {
  const { isLoading, user } = useAuth()

  if (isLoading) {
    return <AppLoadingScreen />
  }

  if (user) {
    return <Navigate to={getDashboardRoute(user.role)} replace />
  }

  return <Outlet />
}
